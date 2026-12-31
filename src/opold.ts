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
import { office1909, addDays, vespers1909, suffragia1909, preces1909, type Office } from './op1909rules.ts';
import { office1954, type Office1954 } from './op1954rules.ts';
/** The versions whose days of other years are built from the 14 months, and their rules. */
const RULES: Record<string, (d: string) => Office | Office1954> = { op1909: office1909, op1954: office1954 };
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
const models = new Map<string, Map<string, string>>();
function modelOf(date: string, v: string): { o: Office; from: string; sunday?: string; own?: boolean; alike?: boolean } | null {
  const days = load<Record<string, StoredDay>>(v, 'days');
  if (!days) return null;
  const rules = RULES[v];
  const keysOf = (o: Office, d: string) => ('keys' in o ? (o as Office1954).keys : [modelKey(o, d)]);
  if (!models.has(v)) {
    const m = new Map<string, string>();
    for (const d of Object.keys(days).sort()) {
      const prep = /pr(ae|æ)paratione/.test(days[d].t[0]?.[1] ?? '');
      const o = rules(d);
      // a day the site gives only "in præparatione" holds the Office of the season, not the feast the rules name
      if (prep && o.kind === 'feast' && !FILLED.has(d)) continue;
      for (const k of keysOf(o, d)) if (!m.has(k)) m.set(k, d);
    }
    models.set(v, m);
  }
  const o = rules(date), m = models.get(v)!;
  let from = keysOf(o, date).map((k) => m.get(k)).find(Boolean);
  // Christmas to the Octave of the Epiphany: the days are named alike by date, so the same date of the 14 months
  if (!from && (date.slice(5) >= '12-24' || date.slice(5) <= '01-13')) from = ['2026', '2027'].map((y) => `${y}${date.slice(4)}`).find((d) => days[d]);
  // 1909, a day of the season no day of the 14 months matches: the nearest day of the same kind (weekday and season);
  // its own prayer and canticle antiphons are put in afterwards (alike)
  if (!from && v === 'op1909' && o.kind !== 'feast') {
    // the season by date (a day "in præparatione" holds the season's weekday Office, whatever the rules name)
    const season = (d: string) => {
      const e = easter(+d.slice(0, 4)), y = +d.slice(0, 4), adv = addDays(`${y}-12-03`, -new Date(`${y}-12-03`).getUTCDay());
      return d >= adv || d <= `${y}-01-13` ? (d >= adv ? 'A' : 'N') : d >= addDays(e, -46) && d < addDays(e, -7) ? 'Q' : d >= addDays(e, -7) && d <= addDays(e, 7) ? 'H'
        : d > addDays(e, 7) && d <= addDays(e, 56) ? 'P' : d < addDays(e, -46) ? 'E' : 'T';
    };
    const kind = (d: string) => `${new Date(d).getUTCDay()}|${season(d)}`;
    const want = kind(date), doy = (d: string) => (Date.parse(`2000${d.slice(4)}`) / 864e5);
    const plain = (d: string) => /pr(ae|æ)paratione/.test(days[d].t[0]?.[1] ?? '') || rules(d).kind !== 'feast';
    const near = Object.keys(days).filter((d) => plain(d) && kind(d) === want)
      .sort((a, b) => Math.abs(doy(a) - doy(date)) - Math.abs(doy(b) - doy(date)))[0];
    if (near) return { o, from: near, alike: true };
  }
  return from ? { o, from, sunday: 'collectFrom' in o && o.collectFrom ? m.get(o.collectFrom) ?? m.get(o.collectFrom.replace('epi|', 'epiN|')) : undefined, own: !!m.get(keysOf(o, date)[0]) } : null;
}
const FILLED = new Set<string>();

/** A day of another year (1909): the model's Hours, under the day's own title and commemorations. Where the
 *  commemorations differ from the model's, the model's are left out and the day's are named in a rubric (their
 *  texts are not all in yet); a Sunday after the Octave of the Epiphany is commemorated from extra.json. */
function builtDay(date: string, v: string): StoredDay | null {
  const m = modelOf(date, v);
  const feast = m ? null : load<{ feasts: Record<string, { h: StoredDay['h'] }> }>(v, 'fill')?.feasts[RULES[v](date).title];
  if (!m && !feast) return null;
  const days = load<Record<string, StoredDay>>(v, 'days')!;
  if (!m) { const o = RULES[v](date); const t = [[o.title, o.rank], ...o.commemorations.map((c) => [`Commemoratio: ${c}`])]; return { t, tv: t, h: v === 'op1909' ? rules1909(date, { ...feast!.h }, null) : feast!.h }; }
  const model = days[m.from];
  // the title: for 1954, a day of the season keeps the site's own wording (the rules' titles are only near it)
  const head = v === 'op1954' && m.o.kind !== 'feast' && m.own ? model.t[0] : [m.o.title, m.o.rank];
  const t = [head, ...m.o.commemorations.map((c) => [`Commemoratio: ${c}`])];
  const same = JSON.stringify(RULES[v](m.from).commemorations) === JSON.stringify(m.o.commemorations);
  const h: StoredDay['h'] = {};
  for (const [hour, ids] of Object.entries(model.h) as [HourId, string[]][]) {
    if (same || (hour !== 'lauds' && hour !== 'vespers')) { h[hour] = ids; continue; }
    const la = load<Store>(v, 'la')!;
    const keep = ids.filter((id) => !/^Commemorati/.test(la[id]?.[0]?.[0] ?? ''));
    const at = keep.findIndex((id) => /^Conclusio/.test(la[id]?.[0]?.[0] ?? ''));
    const add = m.o.commemorations.map((c) => commemoration(c, hour, v)).filter(Boolean) as string[];
    keep.splice(at < 0 ? keep.length : at, 0, ...add);
    h[hour] = keep;
  }
  // a weekday built from another week's: this week's collect, from its Sunday (1954)
  if (m.sunday && !m.own) {
    const la = load<Store>(v, 'la')!, sun = days[m.sunday];
    for (const hour of Object.keys(h) as HourId[]) {
      const sOr = (sun.h[hour] ?? []).find((id) => /^Oratio/.test(la[id]?.[0]?.[0] ?? ''));
      if (sOr && hour !== 'prime' && hour !== 'compline') h[hour] = h[hour]!.map((id) => (/^Oratio/.test(la[id]?.[0]?.[0] ?? '') ? sOr : id));
    }
  }
  // a day built from another of the same kind (1909): this day's prayer and canticle antiphons (extra.json, from
  // Divinum Officium), and a line saying so; the lessons of Matins stay the model's (check)
  if (m.alike) {
    const la = load<Store>(v, 'la')!, en = load<Store>(v, 'en')!;
    type Own = { oratio: string; benedictus: string; magnificat: string };
    const own = load<{ days?: Record<string, { la: Own; en: Own }> }>(v, 'extra')?.days?.[m.o.title];
    t.push([`(${own ? 'Built from' : 'Taken from'} ${RULES[v](m.from).title}${own ? ', with this day\'s prayer and antiphons from Divinum Officium' : ''}: check)`]);
    if (own) for (const hour of Object.keys(h) as HourId[]) {
      if (hour === 'prime' || hour === 'compline') continue;
      h[hour] = h[hour]!.map((id) => {
        const head = la[id]?.[0]?.[0] ?? '';
        const ant = hour === 'lauds' ? own.la.benedictus : hour === 'vespers' ? own.la.magnificat : '';
        const isOr = /^Oratio/.test(head), isCant = /Benedictus|Magnificat/.test(head) && ant;
        if (!isOr && !isCant) return id;
        const nid = `${id}-${plainKey(m.o.title)}`;
        if (!la[nid]) {
          const fix = (st: Store, o: Own) => (st[id] ?? la[id]).map(([hd, lines]) => [hd, lines.map((l, i) => {
            if (isCant && l.startsWith('<span class="rubric">Ant.</span>')) return `<span class="rubric">Ant.</span> ${(hour === 'lauds' ? o.benedictus : o.magnificat).replace(/ \* /, ' ')}`;
            if (isOr && i > 0 && /initial">[OL]<\/span>(rémus|et us pray)/.test(lines[i - 1])) return `<span class="initial">${o.oratio[0]}</span>${o.oratio.slice(1)} ${st === la ? 'Per Dóminum.' : 'Through our Lord.'}`;
            return l;
          })]) as Segs;
          la[nid] = fix(la, own.la); en[nid] = fix(en, own.en);
        }
        return nid;
      });
    }
  }
  // a model from another season brings that season's end of the Incipit: Allelúia, or (Septuagesima to Holy Saturday) Laus tibi Dómine
  const e = easter(+date.slice(0, 4)), sept = addDays(e, -63), lent = date >= sept && date < e;
  if (lent !== (m.from >= addDays(easter(+m.from.slice(0, 4)), -63) && m.from < easter(+m.from.slice(0, 4)))) {
    const la = load<Store>(v, 'la')!, en = load<Store>(v, 'en')!;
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
  return { t, tv: t, h: v === 'op1909' ? rules1909(date, h, m.from) : h };
}

/** Whose Vespers a stored day of 1909 has: the day's own (its prayer is that of its Lauds) or the morrow's. */
function storedVespers(d: string): 'today' | 'tomorrow' | null {
  const days = load<Record<string, StoredDay>>('op1909', 'days')!, la = load<Store>('op1909', 'la')!;
  const or = (x: string, hr: HourId) => (days[x]?.h[hr] ?? []).find((id) => la[id]?.[0]?.[0] === 'Oratio');
  const ve = or(d, 'vespers');
  if (!ve) return null;
  return ve === or(d, 'lauds') ? 'today' : ve === or(addDays(d, 1), 'lauds') ? 'tomorrow' : null;
}
const isComm = (la: Store, id: string) => /^Commemorati/.test(la[id]?.[0]?.[0] ?? '');
const SUFFRAGE = /Sub tuum præsídium|Regáli ex progénie|Crucem sanctam súbiit/;
/** A block of the 14 months whose text matches (the first found), for an Hour. */
function blockLike(hour: HourId, test: (id: string) => boolean): string | undefined {
  const days = load<Record<string, StoredDay>>('op1909', 'days')!;
  for (const d of Object.keys(days).sort()) { const id = (days[d].h[hour] ?? []).find(test); if (id) return id; }
  return undefined;
}
/**
 * A built day of 1909 put right by the rules (src/op1909rules.ts): whose Vespers (and Compline) are said, the
 * commemorations then due, the common memories at Lauds and Vespers, and the Preces at Prime and Compline.
 */
function rules1909(date: string, h: StoredDay['h'], from: string | null): StoredDay['h'] {
  const v = 'op1909', days = load<Record<string, StoredDay>>(v, 'days')!, la = load<Store>(v, 'la')!;
  const want = vespers1909(date) === 'today' ? 'today' : 'tomorrow';
  const o = office1909(date), next = office1909(addDays(date, 1));
  let comms: string[] | null = null;
  const key = (x: Office, d: string) => plainKey(x.title) + '|' + (x.kind === 'feast' ? '' : new Date(d).getUTCDay());
  const fits = (d: string) => storedVespers(d) === want && (want === 'today' ? key(office1909(d), d) === key(o, date) : key(office1909(addDays(d, 1)), addDays(d, 1)) === key(next, addDays(date, 1)));
  if (from && storedVespers(from) && !fits(from)) {
    // the model's evening belongs to another Office: take an evening of the 14 months that has the one wanted
    const src = Object.keys(days).sort().find(fits);
    if (src) {
      h.vespers = days[src].h.vespers;
      if (days[src].h.compline) h.compline = days[src].h.compline;
      if (want === 'today') comms = [...o.commemorations, ...(next.kind === 'feast' ? [next.title] : [])];
    }
  }
  if (want === 'tomorrow' && from) comms = [...(o.kind === 'feast' ? [o.title] : []), ...next.commemorations];
  for (const hour of ['lauds', 'vespers'] as const) {
    if (!h[hour]) continue;
    let ids = h[hour]!.filter((id) => !(isComm(la, id) && (comms && hour === 'vespers' ? true : SUFFRAGE.test(JSON.stringify(la[id])))));
    const add = [
      ...(comms && hour === 'vespers' ? comms.map((c) => commemoration(c, hour, v)) : []),
      ...suffragia1909(date, hour).map((s) => {
        if (s === 'Memoria de B. Maria Virgine') return blockLike(hour, (id) => isComm(la, id) && /Sub tuum præsídium|Regáli ex progénie/.test(JSON.stringify(la[id])));
        if (s === 'Memoria de Cruce') return blockLike('vespers', (id) => isComm(la, id) && /Crucem sanctam súbiit/.test(JSON.stringify(la[id])));
        return commemoration(s, hour, v);
      }),
    ].filter(Boolean) as string[];
    const at = ids.findIndex((id) => /^Conclusio/.test(la[id]?.[0]?.[0] ?? ''));
    ids = [...ids];
    ids.splice(at < 0 ? ids.length : at, 0, ...add);
    h[hour] = ids;
  }
  for (const hour of ['prime', 'compline'] as const) {
    if (!h[hour]) continue;
    const isPreces = (id: string) => la[id]?.some(([hd]) => hd === 'Preces');
    const has = h[hour]!.some(isPreces), want = preces1909(date, hour);
    if (has && !want) h[hour] = h[hour]!.filter((id) => !isPreces(id));
    if (!has && want) {
      const p = blockLike(hour, isPreces), at = h[hour]!.findIndex((id) => /^Oratio/.test(la[id]?.[0]?.[0] ?? ''));
      if (p && at >= 0) h[hour] = [...h[hour]!.slice(0, at), p, ...h[hour]!.slice(at)];
    }
  }
  return h;
}

/** A commemoration block (made into the stores): the Sunday's texts from extra.json, else the 14 months' texts, else
 *  those extra.json takes from Divinum Officium, else a rubric naming it. */
function commemoration(title: string, hour: HourId, v: string): string {
  const la = load<Store>(v, 'la')!, en = load<Store>(v, 'en')!;
  const id = `x-${plainKey(title)}-${hour}`; // one store per version: no clash
  if (la[id]) return id;
  type Part = { ant: string; v: string[]; oratio: string };
  const ex = load<{ sundaysAfterEpiphany: Record<string, { la: Record<string, string>; en: Record<string, string> }>; saints?: Record<string, { la: Record<string, Part>; en: Record<string, Part> }> }>(v, 'extra');
  const extra = ex?.sundaysAfterEpiphany?.[title], saint = ex?.saints?.[title];
  const rub = (s: string) => `<span class="rubric">${s}</span>`;
  if (extra) {
    const part = (x: Record<string, string>, head: string, pray: string) => [[head, ['', `${rub('Ant.')} ${hour === 'lauds' ? x.benedictus : x.magnificat}`, `${rub('℣.')} ${hour === 'lauds' ? 'Dominus regnavit.' : 'Dirigatur Domine oratio mea.'}`, pray, x.oratio, `${rub('℟.')} Amen.`]]] as Segs;
    la[id] = part(extra.la, 'Commemoratio', 'Orémus.');
    en[id] = part(extra.en, 'Commemoration', 'Let us pray.');
  } else if (commemFound(title, hour, v)) {
    const [a, b] = commemFound(title, hour, v)!;
    la[id] = a; en[id] = b;
  } else if (saint && (hour === 'lauds' || hour === 'vespers')) {
    // from Divinum Officium (scripts/op1909extra.ts): where the 14 months give no text for this commemoration
    const part = (x: Record<string, Part>, head: string, pray: string) => {
      const p = x[hour];
      return [[head, ['', `${rub('Ant.')} ${p.ant}`, ...p.v.map((l) => l.replace(/^(℣\.|℟\.)/, (m) => rub(m))), pray, p.oratio, `${rub('℟.')} Amen.`]]] as Segs;
    };
    la[id] = part(saint.la, 'Commemoratio', 'Orémus.');
    en[id] = part(saint.en, 'Commemoration', 'Let us pray.');
  } else {
    la[id] = [['Commemoratio', [rub(`Commemoratio: ${title}`)]]];
    en[id] = [['Commemoration', [rub(`Commemoration: ${title} (its antiphon and prayer are not in this app yet)`)]]];
  }
  return id;
}

/** The weekly memories (title, words of their block, the feast whose own texts serve if no block is found). */
const MEMORIA: [RegExp, RegExp, string?][] = [
  [/^Memoria de B\. Maria/, /subtuumpraesid/],
  [/^Memoria de S\. P\. N\. Dominico/, /magnepatersanctedominice|patersanctedominice/],
  [/^Memoria de S\. Thoma/, /othomalaus|collaudeturchristusrex/],
  [/^Memoria de SS\. Sacramento/, /osacrumconviv|panemdecael/, 'Festum Corporis Christi'],
];
const COMMON_WORDS = new Set(['sancti', 'sanct', 'beati', 'virgi', 'martyr', 'confe', 'episc', 'eccle', 'docto', 'papae', 'apost', 'evang', 'abbat', 'vidua', 'matro', 'socio', 'ordin', 'praed', 'transl', 'octav', 'infra', 'comme']);
/** The distinctive names in a title (first 5 letters of each long word): "SS. Quirici et Julittæ MM." → quiri, julit. */
const names = (title: string) => (title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/æ/g, 'ae').match(/[a-z]{5,}/g) ?? [])
  .map((w) => w.slice(0, 5)).filter((w) => !COMMON_WORDS.has(w));
const commIndexes = new Map<string, { hour: string; id: string; text: string }[]>();
/** A saint's commemoration at Lauds or Vespers, from the 14 months: a "Commemoratio" block whose prayer names the
 *  saint; else the antiphon of the Benedictus or Magnificat and the prayer of the saint's own feast day. */
function commemFound(title: string, hour: HourId, v: string): [Segs, Segs] | null {
  const days = load<Record<string, StoredDay>>(v, 'days')!, la = load<Store>(v, 'la')!, en = load<Store>(v, 'en')!;
  // the weekly memories of the 1909 rules (suffragia1909): the block the 14 months give them, known by its words
  const mem = MEMORIA.find(([t]) => t.test(title));
  if (mem) {
    for (const hr of [hour, hour === 'lauds' ? 'vespers' : 'lauds'] as const) for (const d of Object.keys(days)) {
      const id = (days[d].h[hr] ?? []).find((x) => /^(Commemorati|Memoria)/.test(la[x]?.[0]?.[0] ?? '') && mem[1].test(plainKey(la[x][0][1].join(' '))));
      if (id) return [la[id], en[id] ?? la[id]];
    }
    return mem[2] ? ownDay(mem[2], hour, v) : null;
  }
  if (/^(Dominica|Feria|Sabbato|In Vigilia)/.test(title)) {
    // a day of the season: the commemoration on a day of the 14 months that commemorates the same day
    for (const d of Object.keys(days)) {
      if (RULES[v](d).commemorations[0] !== title) continue;
      const id = (days[d].h[hour] ?? []).find((x) => /^Commemorati/.test(la[x]?.[0]?.[0] ?? ''));
      if (id) return [la[id], en[id] ?? la[id]];
    }
    return ownDay(title, hour, v);
  }
  const ns = names(title);
  if (!ns.length) return null;
  let commIndex = commIndexes.get(v)!;
  if (!commIndex) {
    commIndex = []; commIndexes.set(v, commIndex);
    for (const d of Object.keys(days)) for (const hr of ['lauds', 'vespers'] as const) for (const id of days[d].h[hr] ?? [])
      if (/^Commemorati/.test(la[id]?.[0]?.[0] ?? '')) commIndex.push({ hour: hr, id, text: plainKey(la[id][0][1].join(' ')).replace(/ae/g, 'e') });
  }
  const hit = (text: string) => ns.every((n) => text.includes(n.replace(/ae/g, 'e')));
  const c = commIndex.find((x) => x.hour === hour && hit(x.text)) ?? commIndex.find((x) => hit(x.text));
  if (c) return [la[c.id], en[c.id] ?? la[c.id]];
  return sameComm(ns, hour, v) ?? ownDay(title, hour, v);
}

/** The commemoration on a day of the 14 months whose own title list commemorates the same saint (all the names of
 *  the title found there): the block whose prayer names the saint (the first name is enough), at this hour if it can. */
function sameComm(ns: string[], hour: HourId, v: string): [Segs, Segs] | null {
  const days = load<Record<string, StoredDay>>(v, 'days')!, la = load<Store>(v, 'la')!, en = load<Store>(v, 'en')!;
  const key = (x: string) => plainKey(x).replace(/ae/g, 'e');
  const first = ns[0].replace(/ae/g, 'e');
  for (const hr of [hour, hour === 'lauds' ? 'vespers' : 'lauds'] as const) for (const d of Object.keys(days)) {
    if (!days[d].t.slice(1).some((x) => ns.every((n) => key(x.join(' ')).includes(n.replace(/ae/g, 'e'))))) continue;
    const id = (days[d].h[hr] ?? []).find((x) => /^Commemorati/.test(la[x]?.[0]?.[0] ?? '') && key(la[x][0][1].join(' ')).includes(first));
    if (id) return [la[id], en[id] ?? la[id]];
  }
  return null;
}

/** A commemoration made from the day's own Office in the 14 months: the antiphon of the Benedictus (Lauds) or of
 *  the Magnificat (Vespers), and the prayer. */
function ownDay(title: string, hour: HourId, v: string): [Segs, Segs] | null {
  const days = load<Record<string, StoredDay>>(v, 'days')!, la = load<Store>(v, 'la')!, en = load<Store>(v, 'en')!;
  const own = Object.keys(days).find((d) => !FILLED.has(d) && plainKey(RULES[v](d).title) === plainKey(title));
  if (!own) return null;
  // 1909: the day's evening may hold the morrow's first Vespers; then its own first Vespers (the evening before), or its Lauds
  let ids = days[own].h[hour] ?? [];
  if (v === 'op1909' && hour === 'vespers' && storedVespers(own) !== 'today')
    ids = storedVespers(addDays(own, -1)) === 'tomorrow' ? days[addDays(own, -1)].h.vespers ?? [] : days[own].h.lauds ?? [];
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

const storedOrBuilt = (date: string, version: string) =>
  load<Record<string, StoredDay>>(version, 'days')?.[date] ?? (RULES[version] ? builtDay(date, version) : null);

/** Whether the Office of the day can be shown (stored, or built from a stored day of another year). */
export const oldOPHasOffice = (date: string, version: string) => !!storedOrBuilt(date, version);

/** The day's header for the month view. A day whose Office cannot be shown yet still has its feast, from the
 *  calendar's rules; a version without rules gives an empty title. */
export function oldOPHeader(date: string, version: string): DayHeader {
  const day = storedOrBuilt(date, version);
  if (day) return header(day.t);
  if (!RULES[version]) return { title: '', rank: '', color: 'white', commemorations: [] };
  const o = RULES[version](date);
  return header([[o.title, o.rank], ...o.commemorations.map((c) => [`Commemoratio: ${c}`])]);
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
  const day = days?.[date] ?? (RULES[version] ? builtDay(date, version) : undefined);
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
