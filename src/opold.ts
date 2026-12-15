/**
 * The Dominican Office of 1954 and of 1909 (versions op1954 and op1909), Office only.
 *
 * The Latin of each day is that of dominicanrite.com (its day-by-day Office, 1 Nov 2026 to 31 Dec 2027), stored in
 * sources/dominican-old/<version>/ by scripts/py/opold.py. The second language is not the site's: each Latin line
 * was matched to Divinum Officium's Latin (any version) and given DO's translation (MIT licence), or, for verses of
 * Scripture, the Bible of that language. A line with no match keeps its Latin and is marked as not translated.
 * Days outside the stored range have no text (the viewer says so). Days the site gives only "in præparatione"
 * take the feast's Office from fill.json.gz (scripts/op1909fill.ts) where the 1909 rules call for it.
 */
import { readFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { HOURS, type CalendarId, type HourId, type LanguageId, type VersionId } from './config.ts';
import type { DayHeader, LiturgicalColor, Section } from './parse.ts';
import type { DayData, PartData } from './day.ts';

export const OLD_OP = ['op1954', 'op1909'] as const;
export const isOldOP = (v: string): v is (typeof OLD_OP)[number] => (OLD_OP as readonly string[]).includes(v);

const DIR = resolve(import.meta.dirname, '../sources/dominican-old');
type Segs = [string, string[]][]; // [heading or '', lines]
type Store = Record<string, Segs>;
interface StoredDay { t: string[][]; tv: string[][]; h: Partial<Record<HourId, string[]>> }

const cache = new Map<string, unknown>();
function load<T>(version: string, name: string): T | null {
  const key = `${version}/${name}`;
  if (!cache.has(key)) {
    const p = resolve(DIR, version, `${name}.json.gz`);
    let v = existsSync(p) ? JSON.parse(gunzipSync(readFileSync(p)).toString('utf8')) : null;
    // Offices the site lacks, built by scripts/op1909fill.ts, are laid over its days (and their texts added).
    const fill = resolve(DIR, version, 'fill.json.gz');
    if (v && existsSync(fill) && ['days', 'la', 'en'].includes(name)) v = { ...v, ...JSON.parse(gunzipSync(readFileSync(fill)).toString('utf8'))[name] };
    cache.set(key, v);
  }
  return cache.get(key) as T | null;
}

/** The colour, from the title (the stored days do not give it). Rough: see ROADMAP "To check". */
export function colourOf(title: string, rank: string): LiturgicalColor {
  const t = title.toLowerCase();
  if (/defunct/.test(t)) return 'black';
  if (/pentecost(?!en)|pentecostes|martyr|apostol|evangelist|innocent|cruc|sanguin|spiritu|petri|pauli/.test(t) &&
    !/post pentecosten|post octavam pentecostes|joannis apost|confessor/.test(t)) return 'red';
  if (/advent|quadrages|passion|septuages|sexages|quinquages|quatuor|vigilia|rogation|cinerum|hebdomada sancta|majoris hebdomadæ/.test(t)) return 'violet';
  if (/post pentecosten|post octavam pentecostes|post epiphaniam|post octavam epiphani/.test(t) && !/festum|in festo/.test(t)) return 'green';
  void rank;
  return 'white';
}

function header(t: string[][]): DayHeader {
  const [title = '', rank = ''] = t[0] ?? [];
  return { title, rank, color: colourOf(title, rank), commemorations: t.slice(1).map((x) => x.join(' ')) };
}

/** Blocks -> sections: a block's segment with a heading starts a section, one without goes on with the last. */
function sections(ids: string[], la: Store, ve: Store): Section[] {
  const out: Section[] = [];
  for (const id of ids) {
    const a = la[id] ?? [], b = ve[id] ?? a;
    a.forEach(([head, lines], i) => {
      const [vhead, vlines] = b[i] ?? [head, lines];
      const fallback: number[] = [];
      const v = (vlines ?? lines).map((l, n) => (l.startsWith('\u0001') ? (fallback.push(n), l.slice(1)) : l));
      if (head || !out.length) out.push({ heading: { latin: head, vernacular: vhead || head }, latin: '', vernacular: '' });
      const s = out[out.length - 1];
      const base = s.latin ? s.latin.split('<br>\n').length : 0;
      if (fallback.length) s.fallback = [...(s.fallback ?? []), ...fallback.map((n) => n + base)];
      s.latin = [s.latin, lines.join('<br>\n')].filter(Boolean).join('<br>\n');
      s.vernacular = [s.vernacular, v.join('<br>\n')].filter(Boolean).join('<br>\n');
    });
  }
  return out;
}

/** The day's header for the month view; a day outside the stored range has an empty title. */
export function oldOPHeader(date: string, version: string): DayHeader {
  const day = load<Record<string, StoredDay>>(version, 'days')?.[date];
  return day ? header(day.t) : { title: '', rank: '', color: 'white', commemorations: [] };
}

/** The first and last day stored for a version. */
export function oldOPRange(version: string): { first: string; last: string } | null {
  const days = load<Record<string, StoredDay>>(version, 'days');
  if (!days) return null;
  const k = Object.keys(days).sort();
  return { first: k[0], last: k[k.length - 1] };
}

export function buildOldOPDay(date: string, calendar: CalendarId, version: VersionId, lang: LanguageId, office: string): DayData {
  const days = load<Record<string, StoredDay>>(version, 'days');
  const day = days?.[date];
  if (!day) throw Object.assign(new Error(`No ${version} Office for ${date}`), { code: 'ENOENT' });
  const la = load<Store>(version, 'la')!;
  const ve = (lang === 'en' ? load<Store>(version, 'en') : load<Store>(version, lang)) ?? load<Store>(version, 'en')!;
  const head = header(day.t), evening = day.tv?.length ? header(day.tv) : head;
  const parts: PartData[] = HOURS.filter((h) => day.h[h.id]?.length).map((h) => ({
    id: h.id,
    title: { latin: h.latin, label: h.label },
    header: h.id === 'vespers' || h.id === 'compline' ? evening : head,
    sections: sections(day.h[h.id]!, la, ve),
  }));
  return {
    date,
    calendar,
    version,
    versionName: { office, mass: null },
    lang,
    header: head,
    masses: [],
    votives: [],
    parts,
    source: 'Latin: dominicanrite.com · translations: Divinum Officium (MIT License) and public-domain Bibles',
  };
}
