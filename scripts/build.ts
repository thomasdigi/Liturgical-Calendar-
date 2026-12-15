/**
 * Pre-builds days into data/<calendar>/<version>/<lang>/YYYY/MM-DD.json, plus data/config.json.
 *   npm run build -- 2026                                   whole year, everything
 *   npm run build -- 2026-12-01 2026-12-31
 *   npm run build -- 2026 --calendar general,usa --version 1962 --lang en,fr
 *   npm run build -- 2026 --combos "1962:en,es,de;1906:en,es"   a language list for each version
 *   add --tolerate 2 to carry on when up to 2% of the days fail (Divinum Officium itself stops on a few
 *   days in some languages): those days are listed, left out, and the build still succeeds
 *   add --refresh to rebuild days that are already cached
 * Calendar/version pairs that don't exist (e.g. USA 1906) are skipped.
 * Days already in data/ are kept, not built again (unless --refresh).
 *   add --prune to delete everything else from data/ afterwards: days outside the dates, and
 *   calendars, versions and languages not asked for (the publishing workflow keeps data/
 *   between runs, so only new days are built; --prune stops it from growing).
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { resolve } from 'node:path';
import {
  CALENDARS,
  doSettings,
  FALLBACK_LANGUAGE,
  getCalendar,
  getLanguage,
  getVersion,
  isChant,
  LANGUAGES,
  publicConfig,
  VERSIONS,
  type CalendarId,
  type LanguageId,
  type VersionId,
} from '../src/config.ts';
import { DATA_DIR, getDay, indexPath } from '../src/day.ts';
import { getMonth, getYear } from '../src/summary.ts';
import { buildSearchMonth } from '../src/search.ts';
import { buildIcs } from '../src/ical.ts';
import { buildVotiveMass, VOTIVE_MASSES } from '../src/votivemass.ts';
import { languageOffers } from '../src/config.ts';
import { refreshForLocalTexts, useLocalTexts } from './localtexts.ts';
import { isOldOP, oldOPHeader } from '../src/opold.ts';

const args = process.argv.slice(2);
const FLAGS = ['--calendar', '--version', '--lang', '--votive', '--combos', '--tolerate'];
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const refresh = args.includes('--refresh');
const prune = args.includes('--prune');
// Votive offices to build with each day (default all): --votive dead,parvum,sabbato | none
if (flag('votive')) process.env.VOTIVES = flag('votive');
const pos = args.filter((a, i) => !a.startsWith('--') && !FLAGS.includes(args[i - 1]));

let [from, to] = pos;
if (!from) {
  console.error(
    'Usage: npm run build -- <year> | <from YYYY-MM-DD> <to YYYY-MM-DD> [--calendar general,usa,brazil] [--version 1962,1954,1906] [--lang en,fr,...] [--votive dead,parvum,sabbato|none] [--refresh]',
  );
  process.exit(1);
}
if (/^\d{4}$/.test(from)) [from, to] = [`${from}-01-01`, `${from}-12-31`];
to ??= from;

const list = <T extends { id: string }>(name: string, all: readonly T[], get: (id: string) => T) =>
  (flag(name)?.split(',') ?? all.map((x) => x.id)).map((id) => get(id).id);
const calendars = list('calendar', CALENDARS, getCalendar) as CalendarId[];
let versions = list('version', VERSIONS, getVersion) as VersionId[];
let langs = list('lang', LANGUAGES, getLanguage) as LanguageId[];
// --combos "1962:en,es;1906:en": each version with its own languages (instead of every version in every language).
const comboFlag = flag('combos');
const langsByVersion = new Map<VersionId, LanguageId[]>();
if (comboFlag) {
  for (const part of comboFlag.split(';').map((x) => x.trim()).filter(Boolean)) {
    const [v, l] = part.split(':');
    langsByVersion.set(getVersion(v).id as VersionId, l.split(',').map((id) => getLanguage(id).id as LanguageId));
  }
  versions = [...langsByVersion.keys()];
  langs = [...new Set([...langsByVersion.values()].flat())];
}
/** The languages built for a version. */
const langsOf = (v: VersionId): LanguageId[] => langsByVersion.get(v) ?? langs;

await mkdir(DATA_DIR, { recursive: true });
// Our own texts (texts/): Divinum Officium reads them too; days a new or changed one affects are made again.
useLocalTexts();
const localTexts = refreshForLocalTexts();
if (localTexts.changed.length) console.log(`Own texts changed: ${localTexts.changed.join(', ')}; ${localTexts.removed} built day(s) to make again.`);
await writeFile(resolve(DATA_DIR, 'config.json'), JSON.stringify(publicConfig()));

type Job = { date: string; calendar: CalendarId; version: VersionId; lang: LanguageId };
// English first for each day: the other languages are compared against it.
const first: Job[] = [];
const rest: Job[] = [];
for (let d = new Date(`${from}T12:00:00Z`); d <= new Date(`${to}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
  const date = d.toISOString().slice(0, 10);
  for (const calendar of calendars)
    for (const version of versions) {
      if (!doSettings(calendar, version)) continue;
      for (const lang of langsOf(version)) (lang === FALLBACK_LANGUAGE ? first : rest).push({ date, calendar, version, lang });
    }
}

let done = 0;
let reused = 0; // days already in data/ (kept from an earlier build)
let failed = 0;
const failedDays: string[] = []; // the days Divinum Officium could not build (listed at the end)
const total = first.length + rest.length;
const started = Date.now();
// Each job runs ~10 pages in parallel, so keep the job count modest.
const workers = Math.max(1, Math.min(4, Math.ceil(availableParallelism() / 2)));
async function runAll(jobs: Job[]) {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: workers }, async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        // The Dominican Office of 1954 and 1909 exists only for the days stored (src/opold.ts): others are skipped.
        if (isOldOP(job.version) && !oldOPHeader(job.date, job.version).title) { done++; continue; }
        try {
          if (!refresh && existsSync(indexPath(job.date, job.calendar, job.version, job.lang))) reused++;
          const day = await getDay(job.date, job.calendar, job.version, job.lang, { refresh });
          done++;
          if (done % 25 === 0 || total <= 30) {
            console.log(`[${done}/${total}] ${job.date} ${job.calendar} ${job.version} ${job.lang}  ${day.header.title}`);
          }
        } catch (e) {
          failed++;
          failedDays.push(`${job.date} ${job.calendar} ${job.version} ${job.lang}`);
          console.error(`FAILED ${job.date} ${job.calendar} ${job.version} ${job.lang}: ${(e as Error).message}`);
        }
      }
    }),
  );
}
await runAll(first);
await runAll(rest);

// Month summaries (for the month view and week strip), one per calendar/version/month.
// The week strip can reach into the next or previous month, so include those too.
const months = new Set<string>();
for (let d = new Date(`${from}T12:00:00Z`); d <= new Date(`${to}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
  for (const k of [-6, 0, 6]) {
    const x = new Date(d);
    x.setUTCDate(x.getUTCDate() + k);
    months.add(x.toISOString().slice(0, 7));
  }
}
for (const calendar of calendars)
  for (const version of versions) {
    if (!doSettings(calendar, version)) continue;
    for (const month of [...months].sort()) {
      try {
        await getMonth(calendar, version, month, { refresh });
      } catch (e) {
        failed++;
        console.error(`FAILED summary ${calendar} ${version} ${month}: ${(e as Error).message}`);
      }
    }
  }
console.log(`Month summaries: ${months.size} month(s) per calendar/version.`);

// Year indexes for the feast pages: this year and next, in every version (not only those built),
// so a feast page can show its dates across years and its rank in each version.
const indexYears = [+from.slice(0, 4), +from.slice(0, 4) + 1];
for (const calendar of calendars)
  for (const v of VERSIONS) {
    if (!doSettings(calendar, v.id)) continue;
    for (const year of indexYears) {
      try {
        await getYear(calendar, v.id as VersionId, year, { refresh });
      } catch (e) {
        failed++;
        console.error(`FAILED year index ${calendar} ${v.id} ${year}: ${(e as Error).message}`);
      }
    }
  }
console.log(`Year indexes: ${indexYears.join(' and ')}, every version, for the feast pages.`);

// Search index: for each month in the range, from the days just built (English first: it writes the Latin).
const rangeMonths = new Set<string>();
for (let d = new Date(`${from}T12:00:00Z`); d <= new Date(`${to}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
  rangeMonths.add(d.toISOString().slice(0, 7));
}
// (Not the chant edition: its text is musical notation.)
const searchLangsOf = (v: VersionId) => [...new Set([FALLBACK_LANGUAGE as LanguageId, ...langsOf(v)])].filter((l) => !isChant(l));
for (const calendar of calendars)
  for (const version of versions) {
    if (!doSettings(calendar, version)) continue;
    for (const month of rangeMonths)
      for (const lang of searchLangsOf(version)) {
        try {
          await buildSearchMonth(calendar, version, lang, month, { onlyBuilt: true });
        } catch (e) {
          failed++;
          console.error(`FAILED search ${calendar} ${version} ${lang} ${month}: ${(e as Error).message}`);
        }
      }
  }
console.log(`Search index: ${rangeMonths.size} month(s) per calendar/version/language.`);

// Calendar files for phone/computer calendars (all days, and fast days only), for the built months.
// SITE_URL (set by the publishing workflow) lets each event link back to its day.
for (const calendar of calendars)
  for (const version of versions) {
    if (!doSettings(calendar, version)) continue;
    const days = [];
    for (const month of [...rangeMonths].sort()) {
      try {
        days.push(...(await getMonth(calendar, version, month)).days);
      } catch (e) {
        failed++;
        console.error(`FAILED calendar file ${calendar} ${version} ${month}: ${(e as Error).message}`);
      }
    }
    for (const kind of ['calendar', 'fasting'] as const) {
      await writeFile(resolve(DATA_DIR, calendar, version, `${kind}.ics`), buildIcs(days, { calendar, version, kind, siteUrl: process.env.SITE_URL }));
    }
  }
console.log('Calendar files: calendar.ics and fasting.ics per calendar/version.');
// Votive Masses and Masses for the Dead (menu → Votive Masses): once per version and language.
let votiveBuilt = 0;
for (const version of versions) {
  if (!getVersion(version).mass) continue;
  const vlangs = langsOf(version).filter((l) => !isChant(l) && languageOffers(l).mass);
  const jobs = vlangs.flatMap((lang) => VOTIVE_MASSES.map((m) => ({ lang, id: m.id })));
  await Promise.all(Array.from({ length: workers * 2 }, async () => {
    for (let j = jobs.shift(); j; j = jobs.shift()) {
      try {
        if (await buildVotiveMass(j.id, version, j.lang, { refresh })) votiveBuilt++;
      } catch (e) {
        failed++;
        console.error(`FAILED votive Mass ${version} ${j.lang} ${j.id}: ${(e as Error).message}`);
      }
    }
  }));
}
console.log(`Votive Masses: ${votiveBuilt} new.`);
// --prune: keep only what this build asked for (see the top of this file).
if (prune) {
  const dirs = async (p: string) => (existsSync(p) ? (await readdir(p, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name) : []);
  const keepMonths = new Set([...months, ...rangeMonths]);
  for (const y of indexYears) for (let m = 1; m <= 12; m++) keepMonths.add(`${y}-${String(m).padStart(2, '0')}`);
  let removed = 0;
  const remove = async (p: string) => { await rm(p, { recursive: true, force: true }); removed++; };
  for (const cal of await dirs(DATA_DIR)) {
    if (cal === 'votive') {
      for (const ver of await dirs(resolve(DATA_DIR, cal))) {
        if (!versions.includes(ver as VersionId)) { await remove(resolve(DATA_DIR, cal, ver)); continue; }
        for (const l of await dirs(resolve(DATA_DIR, cal, ver))) if (!langsOf(ver as VersionId).includes(l as LanguageId)) await remove(resolve(DATA_DIR, cal, ver, l));
      }
      continue;
    }
    if (cal === 'bibles') continue; // the devotions' Bibles (scripts/scripture.ts), never published
    for (const ver of await dirs(resolve(DATA_DIR, cal))) {
      const base = resolve(DATA_DIR, cal, ver);
      if (!calendars.includes(cal as CalendarId)) { await remove(base); continue; }
      const builtVersion = versions.includes(ver as VersionId);
      for (const folder of await dirs(base)) {
        const dir = resolve(base, folder);
        if (folder === 'summary' || folder === 'year') continue; // every version keeps these (feast pages)
        if (!builtVersion) { await remove(dir); continue; }
        if (folder !== 'latin' && !langsOf(ver as VersionId).includes(folder as LanguageId)) { await remove(dir); continue; }
        for (const year of (await dirs(dir)).filter((y) => /^\d{4}$/.test(y)))
          for (const md of await dirs(resolve(dir, year))) {
            const date = `${year}-${md}`;
            if (date < from || date > to) await remove(resolve(dir, year, md));
          }
        for (const f of existsSync(resolve(dir, 'search')) ? await readdir(resolve(dir, 'search')) : [])
          if (!keepMonths.has(f.replace(/\.json$/, ''))) await remove(resolve(dir, 'search', f));
      }
      for (const f of existsSync(resolve(base, 'summary')) ? await readdir(resolve(base, 'summary')) : [])
        if (!keepMonths.has(f.replace(/\.json$/, ''))) await remove(resolve(base, 'summary', f));
      for (const f of existsSync(resolve(base, 'year')) ? await readdir(resolve(base, 'year')) : [])
        if (!indexYears.includes(+f.replace(/\.json$/, ''))) await remove(resolve(base, 'year', f));
    }
  }
  console.log(`Pruned: ${removed} old day folder(s) or file(s) removed from data/.`);
}

const secs = Math.round((Date.now() - started) / 1000);
console.log(`Built ${done}/${total} day files in ${secs}s (${reused} kept from before, ${done - reused} new)${failed ? `, ${failed} failed` : ''}.`);
if (!failed || failedDays.length === failed) localTexts.done(); // (recorded once the days are made)
if (failedDays.length) console.log(`Days left out (Divinum Officium failed on them):\n  ${failedDays.join('\n  ')}`);
// --tolerate N: up to N% of the days may fail (they are left out; the viewer says "not available" for them).
const tolerated = Number(flag('tolerate') ?? 0) / 100;
const otherFailures = failed - failedDays.length; // summaries, indexes, search… are never tolerated
process.exit(otherFailures > 0 || failedDays.length > Math.floor(total * tolerated) ? 1 : 0);
