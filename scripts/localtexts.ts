/**
 * Our own texts, for what Divinum Officium lacks (a translation it doesn't have, a feast, or a
 * whole office): kept in texts/, in Divinum Officium's own file format and folder layout, e.g.
 *   texts/horas/Espanol/Commune/C4b.txt     a section missing from DO's Spanish file
 *   texts/missa/English/Tempora/Quad6-4r.txt
 * Divinum Officium is not changed: scripts/perl/LocalTexts.pm merges these files into what it
 * reads, section by section (see there), when the build or the local server runs it.
 *
 * When a file in texts/ is added or changed, the days already built that use it are made again:
 * found by its Latin (the same sections of DO's Latin file) in the built days, and by its date for
 * a saint's file (Sancti/MM-DD). The other days are kept. data/local-texts.json remembers what
 * was applied.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { LANGUAGES } from '../src/config.ts';
import { DATA_DIR } from '../src/day.ts';

const ROOT = resolve(import.meta.dirname, '..');
export const TEXTS_DIR = resolve(ROOT, 'texts');
const DO_WWW = resolve(ROOT, 'vendor/divinum-officium/web/www');
const STAMP = resolve(DATA_DIR, 'local-texts.json');

/** Have Divinum Officium read our texts too (for every run of it from this process). */
export function useLocalTexts() {
  process.env.PERL5OPT = `-I${resolve(ROOT, 'scripts/perl')} -MLocalTexts`;
  process.env.LOCAL_TEXTS = TEXTS_DIR;
  process.env.DO_CGI = resolve(ROOT, 'vendor/divinum-officium/web/cgi-bin');
}

/** Every text file in texts/ (its path from texts/, e.g. "horas/Espanol/Commune/C4b.txt") with a hash of it. */
function textFiles(): Map<string, string> {
  const out = new Map<string, string>();
  const walk = (dir: string) => {
    if (!existsSync(dir)) return;
    for (const name of readdirSync(dir)) {
      const p = resolve(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith('.txt')) out.set(relative(TEXTS_DIR, p), createHash('sha1').update(readFileSync(p)).digest('hex'));
    }
  };
  walk(TEXTS_DIR);
  return out;
}

/** The sections of a file in DO's format, by header line. */
function sections(text: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  let cur = '';
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*\[[^\]]+\]/.test(line)) { cur = line.trim(); out.set(cur, []); continue; }
    if (cur) out.get(cur)!.push(line);
  }
  return out;
}

/**
 * The sections of one of Divinum Officium's Latin files, with its references followed, as DO
 * does: a file that starts with "@Tempora/Quad6-4" takes the sections it lacks from that file,
 * and a line "@Sancti/10-DU" or "@Sancti/10-DU:Lectio8:…" stands for that file's section.
 */
function latinSections(kind: string, rel: string, depth = 0): Map<string, string[]> {
  const file = resolve(DO_WWW, kind, 'Latin', rel.endsWith('.txt') ? rel : `${rel}.txt`);
  if (!existsSync(file) || depth > 4) return new Map();
  const text = readFileSync(file, 'utf8');
  const secs = sections(text);
  const ref = /^@([\w/-]+)(?::([^:\n]*))?/;
  const base = text.split(/\r?\n/).find((l) => l.trim())?.trim();
  if (base && ref.test(base) && !/^\s*\[/.test(base)) {
    const from = latinSections(kind, ref.exec(base)![1], depth + 1);
    for (const [h, lines] of from) if (!secs.has(h)) secs.set(h, lines);
  }
  for (const [h, lines] of secs) {
    secs.set(h, lines.flatMap((l) => {
      const m = ref.exec(l.trim());
      if (!m) return [l];
      return latinSections(kind, m[1], depth + 1).get(m[2] ? `[${m[2]}]` : h) ?? [];
    }));
  }
  return secs;
}

/** Text compared the same way on both sides: no marks (* † ‡), no tags, single spaces. */
// (j as i: the 1960 texts print "Allelúia", "Iesus" where Divinum Officium's files have "Allelúja", "Jesus".)
const norm = (s: string) => s.replace(/[*†‡]/g, ' ').replace(/j/g, 'i').replace(/J/g, 'I').replace(/\s+/g, ' ').trim();
// Tags removed without a space (a drop cap is a tag inside a word), line breaks as spaces.
const plain = (s: string) => norm(s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&'));
/** The words of a DO line, without its marks ("v.", "R.", "!", "Ant.", ";;50", "[e]"…), for finding it in a built page. */
const words = (line: string) =>
  norm(line.replace(/^\s*(?:[!&$@#]|[vVrR]\.|R\.br\.|Ant\.)\s*/, '').replace(/;;.*$/, '').replace(/\[(\w)\]/g, '$1'));

/**
 * Remove the built days a changed text affects, so the build makes them again. Returns what it
 * did, and `done()` to call once the build has succeeded (it records the texts applied).
 */
export function refreshForLocalTexts({ dryRun = false } = {}): { changed: string[]; removed: number; byLang: Record<string, number>; done: () => void } {
  const now = textFiles();
  const before: Record<string, string> = existsSync(STAMP) ? JSON.parse(readFileSync(STAMP, 'utf8')) : {};
  const changed = [...new Set([...now.keys(), ...Object.keys(before)])].filter((f) => now.get(f) !== before[f]);
  const done = () => writeFileSync(STAMP, JSON.stringify(Object.fromEntries(now), null, 1));
  const byLang: Record<string, number> = {};
  if (!changed.length) return { changed, removed: 0, byLang, done };

  // For each changed file: the languages it is for, its Latin lines, and its date if it has one.
  const wanted: { langs: Set<string>; secs: string[][]; latin: string[]; date?: string; all: boolean; versions?: string[] }[] = [];
  for (const f of changed) {
    const [kind, folder, ...rest] = f.split('/');
    // The Dominican Order of Mass (see LocalTexts.pm) is read for that Mass only, in every language
    // (the English one where there is none in the language): all its days are made again, no others.
    if (kind === 'missa' && rest.join('/') === 'Ordo/OrdoOP.txt') {
      wanted.push({ langs: new Set(LANGUAGES.map((l) => l.id)), secs: [], latin: [], all: true, versions: ['op1962'] });
      continue;
    }
    // The Cistercian Missal's texts (see LocalTexts.pm) are read for the Cistercian Mass only:
    // all its days are made again, in every language, no others.
    if (kind === 'cistercian-missal') {
      wanted.push({ langs: new Set(LANGUAGES.map((l) => l.id)), secs: [], latin: [], all: true, versions: ['c1951', 'cav'] });
      continue;
    }
    const langs = new Set(folder === 'Latin' ? LANGUAGES.map((l) => l.id) : LANGUAGES.filter((l) => l.do === folder).map((l) => l.id));
    const ours = existsSync(resolve(TEXTS_DIR, f)) ? sections(readFileSync(resolve(TEXTS_DIR, f), 'utf8')) : new Map<string, string[]>();
    const latinSecs = latinSections(kind, rest.join('/'));
    const heads = ours.size ? [...ours.keys()] : [...latinSecs.keys()];
    const secs = heads.map((h) => (latinSecs.get(h) ?? (folder === 'Latin' ? ours.get(h) ?? [] : [])).map(words).filter((l) => l.length >= 20)).filter((x) => x.length);
    const latin = secs.flat();
    const date = /^Sancti\/(\d\d-\d\d)/.exec(rest.join('/'))?.[1];
    // Neither its Latin nor its date to go by: every day in its languages is made again.
    // A Cistercian file (…Cist/) is read by the Cistercian versions only.
    const versions = /Cist$/.test(rest[0] ?? '') ? ['c1951', 'cav'] : undefined;
    wanted.push({ langs, secs, latin, date, all: !latin.length && !date, versions });
  }

  // The built Latin days, and the text of each (read once per pass, not kept: there are many).
  const dirs = (p: string) => (existsSync(p) ? readdirSync(p).filter((d) => statSync(resolve(p, d)).isDirectory()) : []);
  const days: { cal: string; ver: string; year: string; md: string; dir: string }[] = [];
  for (const cal of dirs(DATA_DIR)) for (const ver of dirs(resolve(DATA_DIR, cal))) {
    const latinDir = resolve(DATA_DIR, cal, ver, 'latin');
    for (const year of dirs(latinDir).filter((y) => /^\d{4}$/.test(y))) for (const md of dirs(resolve(latinDir, year))) days.push({ cal, ver, year, md, dir: resolve(latinDir, year, md) });
  }
  const dayText = (dir: string) => readdirSync(dir).filter((n) => n.endsWith('.json'))
    .flatMap((n) => (JSON.parse(readFileSync(resolve(dir, n), 'utf8')).sections ?? []).map((x: { latin?: string }) => plain(x.latin ?? '')))
    .join(' ');

  // A section's Latin can hold lines found on many days (the Canon around a Communicantes, a
  // psalm antiphon used all year): looking for those would make many days again for nothing.
  // The days that use a section have all its lines, so each section is looked for by its rarest
  // line(s) in the built days.
  const lines = [...new Set(wanted.flatMap((w) => w.latin))];
  if (lines.length) {
    const seen = new Map(lines.map((l) => [l, 0]));
    for (const d of days) { const text = dayText(d.dir); for (const l of lines) if (text.includes(l)) seen.set(l, seen.get(l)! + 1); }
    for (const w of wanted) {
      w.latin = w.secs.flatMap((sec) => {
        const found = sec.filter((l) => seen.get(l)! > 0);
        const fewest = Math.min(...found.map((l) => seen.get(l)!));
        return found.filter((l) => seen.get(l) === fewest);
      });
    }
  }

  let removed = 0;
  for (const { cal, ver, year, md, dir } of days) {
    let text = '';
    const hit = new Set<string>();
    for (const w of wanted) {
      if (w.versions && !w.versions.includes(ver)) continue;
      let match = w.all || w.date === md;
      if (!match && w.latin.length) {
        text ||= dayText(dir);
        match = w.latin.some((l) => text.includes(l));
      }
      if (match) for (const l of w.langs) hit.add(l);
    }
    for (const l of hit) {
      const p = resolve(DATA_DIR, cal, ver, l, year, md);
      if (!existsSync(p)) continue;
      if (!dryRun) rmSync(p, { recursive: true, force: true });
      removed++;
      byLang[l] = (byLang[l] ?? 0) + 1;
    }
  }
  return { changed, removed, byLang, done };
}

// npx tsx scripts/localtexts.ts   lists the built days a change in texts/ would make again (removes nothing)
if (import.meta.url === `file://${process.argv[1]}`) {
  const r = refreshForLocalTexts({ dryRun: true });
  console.log(r.changed.length ? `Changed: ${r.changed.join(', ')}\nDays to make again: ${r.removed} ${JSON.stringify(r.byLang)}` : 'No change in texts/ since the last build.');
}
