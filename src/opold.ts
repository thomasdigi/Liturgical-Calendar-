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
import { office1909, addDays, type Office } from './op1909rules.ts';
import { easter } from './fasting.ts';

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
    const add = v && existsSync(fill) && name !== 'feasts' ? JSON.parse(gunzipSync(readFileSync(fill)).toString('utf8'))[name] : undefined;
    if (add) {
      if (name === 'days') for (const d of Object.keys(add)) FILLED.add(d);
      v = { ...v, ...add };
    }
    // extra.json is plain JSON
    if (!v && name === 'extra' && existsSync(resolve(DIR, version, 'extra.json'))) v = JSON.parse(readFileSync(resolve(DIR, version, 'extra.json'), 'utf8'));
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
    const a = la[id] ?? [];
    // a block made here (1909) that this language lacks: the Incipit of the other season from its own block, with the
    // last line in Latin; else the Latin, marked as not translated
    const own = !ve[id] && /-[la]$/.test(id) ? ve[id.slice(0, -2)] : undefined;
    const b = ve[id] ?? (own ? own.map(([h, ls], i) => [h, i === 0 ? [...ls.slice(0, -1), '\u0001' + a[0][1].at(-1)] : ls]) as Segs
      : a.map(([h, ls]) => [h, ls.map((l) => '\u0001' + l)]) as Segs);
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

const plainKey = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/æ|ǽ/g, 'ae').replace(/œ/g, 'oe').replace(/[^a-z]/g, '');
/** The model a day of another year is built from (1909 only): the Office as the rules name it, and, for a day of
 *  the season, its weekday (the psalter follows the weekday). */
const modelKey = (o: Office, date: string) => plainKey(o.title) + '|' + (o.kind === 'feast' ? '' : new Date(date).getUTCDay());
let models: Map<string, string> | null = null;
function modelOf(date: string): { o: Office; from: string } | null {
  const days = load<Record<string, StoredDay>>('op1909', 'days');
  if (!days) return null;
  if (!models) {
    models = new Map();
    for (const d of Object.keys(days).sort()) {
      const prep = /pr(ae|æ)paratione/.test(days[d].t[0]?.[1] ?? '');
      const o = office1909(d);
      // a day the site gives only "in præparatione" holds the Office of the season, not the feast the rules name
      if (prep && o.kind === 'feast' && !FILLED.has(d)) continue;
      const k = modelKey(o, d);
      if (!models.has(k)) models.set(k, d);
    }
  }
  const o = office1909(date);
  let from = models.get(modelKey(o, date));
  // Christmas to the Octave of the Epiphany: the days are named alike by date, so the same date of the 14 months
  if (!from && (date.slice(5) >= '12-24' || date.slice(5) <= '01-13')) from = ['2026', '2027'].map((y) => `${y}${date.slice(4)}`).find((d) => days[d]);
  return from ? { o, from } : null;
}
const FILLED = new Set<string>();

/** A day of another year (1909): the model's Hours, under the day's own title and commemorations. Where the
 *  commemorations differ from the model's, the model's are left out and the day's are named in a rubric (their
 *  texts are not all in yet); a Sunday after the Octave of the Epiphany is commemorated from extra.json. */
function builtDay(date: string): StoredDay | null {
  const m = modelOf(date);
  const feast = m ? null : load<{ feasts: Record<string, { h: StoredDay['h'] }> }>('op1909', 'fill')?.feasts[office1909(date).title];
  if (!m && !feast) return null;
  const days = load<Record<string, StoredDay>>('op1909', 'days')!;
  if (!m) { const o = office1909(date); const t = [[o.title, o.rank], ...o.commemorations.map((c) => [`Commemoratio: ${c}`])]; return { t, tv: t, h: feast!.h }; }
  const model = days[m.from];
  const t = [[m.o.title, m.o.rank], ...m.o.commemorations.map((c) => [`Commemoratio: ${c}`])];
  const same = JSON.stringify(office1909(m.from).commemorations) === JSON.stringify(m.o.commemorations);
  const h: StoredDay['h'] = {};
  for (const [hour, ids] of Object.entries(model.h) as [HourId, string[]][]) {
    if (same || (hour !== 'lauds' && hour !== 'vespers')) { h[hour] = ids; continue; }
    const la = load<Store>('op1909', 'la')!;
    const keep = ids.filter((id) => !/^Commemorati/.test(la[id]?.[0]?.[0] ?? ''));
    const at = keep.findIndex((id) => /^Conclusio/.test(la[id]?.[0]?.[0] ?? ''));
    const add = m.o.commemorations.map((c) => commemoration(c, hour)).filter(Boolean) as string[];
    keep.splice(at < 0 ? keep.length : at, 0, ...add);
    h[hour] = keep;
  }
  // a model from another season brings that season's end of the Incipit: Allelúia, or (Septuagesima to Holy Saturday) Laus tibi Dómine
  const e = easter(+date.slice(0, 4)), sept = addDays(e, -63), lent = date >= sept && date < e;
  if (lent !== (m.from >= addDays(easter(+m.from.slice(0, 4)), -63) && m.from < easter(+m.from.slice(0, 4)))) {
    const la = load<Store>('op1909', 'la')!, en = load<Store>('op1909', 'en')!;
    const ends: [string, string][] = lent
      ? [['<span class="initial">L</span>aus tibi Dómine, Rex ætérnæ glóriæ.', '<span class="initial">P</span>raise be to thee, O Lord, King of eternal glory.']]
      : [['<span class="initial">A</span>llelúia.', '<span class="initial">A</span>lleluia.']];
    const swap = (id: string) => {
      if (la[id]?.[0]?.[0] !== 'Incipit' || !/llelúia\.$|aus tibi Dómine/.test(la[id][0][1].at(-1) ?? '')) return id;
      const nid = `${id}-${lent ? 'l' : 'a'}`;
      if (!la[nid]) {
        const fix = (st: Segs, x: string) => st.map(([hd, ls], i) => [hd, i === 0 && ls.length ? [...ls.slice(0, -1), x] : ls]) as Segs;
        la[nid] = fix(la[id], ends[0][0]); en[nid] = fix(en[id] ?? la[id], ends[0][1]);
      }
      return nid;
    };
    for (const hour of Object.keys(h) as HourId[]) h[hour] = h[hour]!.map(swap);
  }
  return { t, tv: t, h };
}

/** A commemoration block (made into the stores): the Sunday's texts from extra.json, else a rubric naming it. */
function commemoration(title: string, hour: HourId): string {
  const la = load<Store>('op1909', 'la')!, en = load<Store>('op1909', 'en')!;
  const id = `x-${plainKey(title)}-${hour}`;
  if (la[id]) return id;
  const extra = (load<{ sundaysAfterEpiphany: Record<string, { la: Record<string, string>; en: Record<string, string> }> }>('op1909', 'extra'))?.sundaysAfterEpiphany?.[title];
  const rub = (s: string) => `<span class="rubric">${s}</span>`;
  if (extra) {
    const part = (x: Record<string, string>, head: string, pray: string) => [[head, ['', `${rub('Ant.')} ${hour === 'lauds' ? x.benedictus : x.magnificat}`, `${rub('℣.')} ${hour === 'lauds' ? 'Dominus regnavit.' : 'Dirigatur Domine oratio mea.'}`, pray, x.oratio, `${rub('℟.')} Amen.`]]] as Segs;
    la[id] = part(extra.la, 'Commemoratio', 'Orémus.');
    en[id] = part(extra.en, 'Commemoration', 'Let us pray.');
  } else if (commemFound(title, hour)) {
    const [a, b] = commemFound(title, hour)!;
    la[id] = a; en[id] = b;
  } else {
    la[id] = [['Commemoratio', [rub(`Commemoratio: ${title}`)]]];
    en[id] = [['Commemoration', [rub(`Commemoration: ${title} (its antiphon and prayer are not in this app yet)`)]]];
  }
  return id;
}

const COMMON_WORDS = new Set(['sancti', 'sanct', 'beati', 'virgi', 'martyr', 'confe', 'episc', 'eccle', 'docto', 'papae', 'apost', 'evang', 'abbat', 'vidua', 'matro', 'socio', 'ordin', 'praed', 'transl', 'octav', 'infra', 'comme']);
/** The distinctive names in a title (first 5 letters of each long word): "SS. Quirici et Julittæ MM." → quiri, julit. */
const names = (title: string) => (title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/æ/g, 'ae').match(/[a-z]{5,}/g) ?? [])
  .map((w) => w.slice(0, 5)).filter((w) => !COMMON_WORDS.has(w));
let commIndex: { hour: string; id: string; text: string }[] | null = null;
/** A saint's commemoration at Lauds or Vespers, from the 14 months: a "Commemoratio" block whose prayer names the
 *  saint; else the antiphon of the Benedictus or Magnificat and the prayer of the saint's own feast day. */
function commemFound(title: string, hour: HourId): [Segs, Segs] | null {
  const days = load<Record<string, StoredDay>>('op1909', 'days')!, la = load<Store>('op1909', 'la')!, en = load<Store>('op1909', 'en')!;
  if (/^Dominica/.test(title)) {
    // a Sunday: the first commemoration on a day of the 14 months that commemorates the same Sunday
    for (const d of Object.keys(days)) {
      if (office1909(d).commemorations[0] !== title) continue;
      const id = (days[d].h[hour] ?? []).find((x) => /^Commemorati/.test(la[x]?.[0]?.[0] ?? ''));
      if (id) return [la[id], en[id] ?? la[id]];
    }
    return ownDay(title, hour);
  }
  const ns = names(title);
  if (!ns.length) return null;
  if (!commIndex) {
    commIndex = [];
    for (const d of Object.keys(days)) for (const hr of ['lauds', 'vespers'] as const) for (const id of days[d].h[hr] ?? [])
      if (/^Commemorati/.test(la[id]?.[0]?.[0] ?? '')) commIndex.push({ hour: hr, id, text: plainKey(la[id][0][1].join(' ')).replace(/ae/g, 'e') });
  }
  const hit = (text: string) => ns.every((n) => text.includes(n.replace(/ae/g, 'e')));
  const c = commIndex.find((x) => x.hour === hour && hit(x.text)) ?? commIndex.find((x) => hit(x.text));
  if (c) return [la[c.id], en[c.id] ?? la[c.id]];
  return ownDay(title, hour);
}

/** A commemoration made from the day's own Office in the 14 months: the antiphon of the Benedictus (Lauds) or of
 *  the Magnificat (Vespers), and the prayer. */
function ownDay(title: string, hour: HourId): [Segs, Segs] | null {
  const days = load<Record<string, StoredDay>>('op1909', 'days')!, la = load<Store>('op1909', 'la')!, en = load<Store>('op1909', 'en')!;
  const own = Object.keys(days).find((d) => !FILLED.has(d) && plainKey(office1909(d).title) === plainKey(title));
  if (!own) return null;
  const ids = days[own].h[hour] ?? [];
  const canticle = ids.find((id) => /Benedictus|Magnificat/.test(la[id]?.[0]?.[0] ?? ''));
  const oratio = ids.find((id) => /^Oratio/.test(la[id]?.[0]?.[0] ?? ''));
  if (!canticle || !oratio) return null;
  const make = (st: Store, head: string) => {
    const ant = st[canticle]?.[0]?.[1]?.[0] ?? la[canticle][0][1][0];
    const lines = st[oratio]?.[0]?.[1] ?? la[oratio][0][1];
    const from = lines.findIndex((l) => /initial">[OL]<\/span>(rémus|et us pray)/.test(l));
    return [[head, ['', ant.replace(/^\u0001/, ''), ...lines.slice(from < 0 ? 0 : from).map((l) => l.replace(/^\u0001/, ''))]]] as Segs;
  };
  return [make(la, 'Commemoratio'), make(en, 'Commemoration')];
}

/** The day's header for the month view; a day outside the stored range has an empty title. */
export function oldOPHeader(date: string, version: string): DayHeader {
  const day = load<Record<string, StoredDay>>(version, 'days')?.[date] ?? (version === 'op1909' ? builtDay(date) : null);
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
  const day = days?.[date] ?? (version === 'op1909' ? builtDay(date) : undefined);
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
