// The rules of the Dominican Office as dominicanrite.com gives it for "1954": the classes of the 1960 rubrics (I–IV),
// with the Order's older feasts (Duplex, Semiduplex, Simplex) kept even on the ferias of Lent and the Ember days, as
// the site does. My own code, inferred from the site's 14 months (scripts/op1954check.ts), not from a printed book:
// every rule here is "check". The calendar is read from the same 14 months (sources/dominican-old/op1954/days.json.gz):
// a feast the site shows only as a commemoration gets the class the site's wording implies, or the 1909 calendar's.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolve } from 'node:path';
import { easter } from './fasting.ts';
import { addDays, level, type Office } from './op1909rules.ts';

export type Office1954 = Office & {
  /** how a day of the 14 months with the same Office is found: the first key that has one */
  keys: string[];
  /** for a weekday built from another week's: the key of the Sunday whose collect it says */
  collectFrom?: string;
};
type Feast = { title: string; rank: string; cls: number; old: boolean; home: string; lord: boolean };

const T = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const diff = (a: string, b: string) => Math.round((T(b) - T(a)) / 86_400_000);
const weekday = (d: string) => new Date(T(d)).getUTCDay();
export const plain1954 = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/[^a-z]/g, '');
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV'];
const FERIA = ['Dominica', 'Feria II', 'Feria III', 'Feria IV', 'Feria V', 'Feria VI', 'Sabbato'];
const CLS: Record<string, number> = { 'I. classis': 1, 'Dies Octavæ I. classis': 1, 'II. classis': 2, 'III. classis': 3, 'IV. classis': 4 };
const RANK = ['', 'I. classis', 'II. classis', 'III. classis', 'IV. classis'];

/** A day of the season, not a feast (the site's titles). */
export const TEMPORAL = /^(Feria|Dominica|Sabbato|Sanctæ Mariæ Sabbato|Hebdomada|Tempus|Die \w+ Januarii|Die (II|III|IV|V|VI) infra octavam (Paschæ|Pentecostes)|In Vigilia (Nativitatis Domini|Ascensionis|Pentecostes))/i;
/** Feasts that move with Easter or the weekday (their dates are computed below). */
const MOVABLE = /Nominis Jesu|Familiæ|Corporis Christi|Cordis Domini|Jesu Christi Regis|Ascensione|Trinitatis/i;
const FERIA_LONG = ['Dominica', 'Feria Secunda', 'Feria Tertia', 'Feria Quarta', 'Feria Quinta', 'Feria Sexta', 'Sabbato'];

type StoredDay = { t: string[][] };
let CAL: Map<string, Feast[]> | null = null;
/** The fixed calendar (MMDD → feasts), from the site's days. */
function calendar(): Map<string, Feast[]> {
  if (CAL) return CAL;
  CAL = new Map();
  const dir = resolve(import.meta.dirname, '../sources/dominican-old');
  const days = JSON.parse(gunzipSync(readFileSync(resolve(dir, 'op1954/days.json.gz'))).toString('utf8')) as Record<string, StoredDay>;
  const old = JSON.parse(readFileSync(resolve(dir, 'calendar-op1909.json'), 'utf8')).fixed as Record<string, [string, string, string][]>;
  const put = (md: string, f: Feast) => {
    const list = CAL!.get(md) ?? [];
    const same = list.find((x) => plain1954(x.title) === plain1954(f.title));
    if (same) { if (same.rank === '' && f.rank) Object.assign(same, f); return; }
    list.push(f); CAL!.set(md, list);
  };
  // a feast the site moved: its own day is the one whose "Transfer:" line names it
  const moved = new Map<string, string>();
  for (const d of Object.keys(days)) for (const [l] of days[d].t.slice(1)) { const m = l.match(/^Transfer:\s*(.+)$/); if (m) moved.set(plain1954(m[1]), d.slice(5, 7) + d.slice(8)); }
  for (const d of Object.keys(days).sort()) {
    const md = d.slice(5, 7) + d.slice(8), home = moved.get(plain1954(days[d].t[0][0])) ?? md;
    const [[title, rank = ''], ...rest] = days[d].t;
    const dayWeak = (TEMPORAL.test(title) && (CLS[rank] ?? 0) === 4);
    const isOld = /duplex|simplex/i.test(rank);
    if (!TEMPORAL.test(title) && !MOVABLE.test(title) && !/^Transfer/.test(title))
      put(home, { title, rank, cls: CLS[rank] ?? 3, old: isOld, home, lord: /Domini|Jesu|Christi/.test(title) });
    for (const [line] of rest) {
      const m = line.match(/^Commemoratio\s*(ad Laudes tantum)?\s*:\s*(.+)$/);
      if (!m || TEMPORAL.test(m[2]) || /^Feria|^Dominica/.test(m[2])) continue;
      // "Commemoratio:" (at Lauds and Vespers) on a Sunday or a feast: a feast of the II class at least;
      // "ad Laudes tantum": the 1909 calendar's rank tells a feast of the III class (Duplex or more) from a commemoration
      const o = (old[md] ?? []).find((x) => plain1954(x[0]).slice(0, 8) === plain1954(m[2]).slice(0, 8));
      const cls = m[1] ? (dayWeak ? 4 : o && level(o[1]) >= 40 ? 3 : 4) : 2;
      put(md, { title: m[2].trim(), rank: '', cls, old: false, home: md, lord: false });
    }
  }
  for (const list of CAL.values()) for (const f of list) if (!f.rank) f.rank = RANK[f.cls];
  return CAL;
}

type Temp = { title: string; rank: string; cls: number; key: string; season: string; sunday: boolean };
/** The Office of the season: its title (as near the site's as matters), class and key. */
function temporal(d: string): Temp {
  const y = +d.slice(0, 4), md = d.slice(5), wd = weekday(d);
  const e = easter(y), k = diff(e, d);
  const t = (title: string, cls: number, key: string, season: string): Temp => ({ title, rank: RANK[cls], cls, key, season, sunday: wd === 0 });
  const advent1 = (yy: number) => { const x = `${yy}-11-30`; const w = weekday(x); return addDays(x, w <= 3 ? -w : 7 - w); };
  const a1 = advent1(y);
  if (d >= a1 && md < '12-24') {
    const n = Math.floor(diff(a1, d) / 7) + 1;
    if (wd === 0) return t(`Dominica ${ROMAN[n]} Adventus`, 1, `adv|${n}|0`, 'advent');
    const ember = n === 3 && [3, 5, 6].includes(wd);
    const title = ember ? `${FERIA[wd]} Quattuor Temporum Adventus` : `${FERIA[wd]} infra Hebdomadam ${ROMAN[n]} Adventus`;
    return t(title, ember || md >= '12-17' ? 2 : 3, `adv|${n}|${wd}`, 'advent');
  }
  if (md === '12-24') return t('In Vigilia Nativitatis Domini', 1, 'date|1224', 'christmas');
  if (md >= '12-25' || md <= '01-13') {
    if (wd === 0 && md >= '12-26' && md <= '12-31') return t('Dominica Infra Octavam Nativitatis', 2, 'xsun', 'christmas');
    return t(`${FERIA[wd]} temporis Nativitatis`, 4, `date|${md.replace('-', '')}`, 'christmas');
  }
  const sept = addDays(e, -63);
  if (d < sept) {
    const s1 = addDays(`${y}-01-07`, (7 - weekday(`${y}-01-07`)) % 7); // the first Sunday after the Epiphany
    const n = Math.floor(diff(s1, d) / 7) + 1;
    return t(wd === 0 ? `Dominica ${ROMAN[n]} post Epiphaniam` : `${FERIA[wd]} infra Hebdomadam ${ROMAN[n]} post Epiphaniam`, wd === 0 ? 2 : 4, `epi|${n}|${wd}`, 'epiphany');
  }
  if (k < 63) {
    // Septuagesima to Corpus Christi and its week: keyed by the distance from Easter
    let cls = wd === 0 ? 2 : 4, season = 'septuagesima', title = `Dies ${k} a Pascha`;
    const F = FERIA_LONG[wd], wk = (from: number) => Math.floor((k - from) / 7) + 1;
    if (k < -46) { const nm = k < -56 ? 'Septuagesim' : k < -49 ? 'Sexagesim' : 'Quinquagesim'; title = wd === 0 ? `Dominica in ${nm}a` : `${FERIA[wd]} infra Hebdomadam ${nm}æ`; }
    else if (k === -46) title = 'Feria IV Cinerum';
    else if (k < -42) title = `${FERIA[wd]} post Cineres`;
    else if (k < -14) title = wd === 0 ? `Dominica ${ROMAN[wk(-42)]} in Quadragesima` : `${F} infra Hebdomadam ${ROMAN[wk(-42)]} in Quadragesima`;
    else if (k < -7) title = wd === 0 ? 'Dominica de Passione' : `${F} infra Hebdomadam Passionis`;
    else if (k > 7 && k < 39 && k !== 38) title = wd === 0 ? `Dominica ${ROMAN[wk(0) - 1]} Post Pascha` : `${F} infra Hebdomadam ${ROMAN[wk(0) - 1]} post Octavam Paschæ`;
    else if (k === 38) title = 'In Vigilia Ascensionis';
    else if (k === 56) title = 'Dominica Sanctissimæ Trinitatis';
    if (k >= -46) { season = 'lent'; cls = wd === 0 ? 1 : 3; }
    if (k === -46 || k >= -7) cls = 1;
    if ([-39, -37, -36].includes(k)) { cls = 2; title = `${FERIA[wd]} Quattuor Temporum Quadragesimæ`; }
    if (k >= 0) { season = 'easter'; cls = k <= 7 ? 1 : wd === 0 ? 2 : 4; }
    if (k === 36) cls = 3; // Rogation Monday
    if (k === 38) cls = 2; // the vigil of the Ascension
    if (k >= 48) { season = 'pentecost'; cls = k <= 56 ? 1 : 4; }
    return t(title, cls, `e|${k}`, season);
  }
  // after Pentecost: 24 Sundays; any more are the Sundays after the Epiphany left over, before the 24th
  const pent = addDays(e, 49), a1y = advent1(y);
  const total = diff(pent, a1y) / 7 - 1; // Sundays after Pentecost
  let n = Math.floor(diff(pent, d) / 7);
  let key = `pent|${n}|${wd}`, title = wd === 0 ? `Dominica ${ROMAN[n]} Post Pentecosten` : `${FERIA[wd]} infra Hebdomadam ${ROMAN[n]} post Octavam Pentecostes`;
  if (total > 24 && n > 23) {
    if (n === total) n = 24;
    else { const ep = 6 - (total - 24) + (n - 23); key = `epiN|${ep}|${wd}`; title = wd === 0 ? `Dominica ${ROMAN[ep]} Post Epiphaniam` : `${FERIA[wd]} infra Hebdomadam ${ROMAN[ep]} post Epiphaniam`; }
    if (n === 24) { key = `pent|24|${wd}`; title = wd === 0 ? 'Dominica XXIV et Ultima Post Pentecosten' : `${FERIA[wd]} infra Hebdomadam XXIV post Octavam Pentecostes`; }
  }
  // the Ember days of September: Wednesday, Friday and Saturday after the third Sunday of September (1960)
  const s3 = addDays(`${y}-09-01`, (7 - weekday(`${y}-09-01`)) % 7 + 14);
  const ember = [3, 5, 6].includes(diff(s3, d));
  if (ember) title = `${FERIA[wd]} Quattuor Temporum Septembris`;
  return t(title, wd === 0 || ember ? 2 : 4, ember ? `sep|${wd}` : key, 'pentecost');
}

/** Feasts kept on a day reckoned from Easter or from a weekday. */
function movable(y: number): [string, Feast][] {
  const e = easter(y);
  const f = (title: string, cls: number): Feast => ({ title, rank: RANK[cls], cls, old: false, home: '', lord: true });
  const sundayIn = (a: string, b: string) => { for (let d = a; d <= b; d = addDays(d, 1)) if (weekday(d) === 0) return d; return null; };
  const lastOct = (() => { let d = `${y}-10-31`; while (weekday(d) !== 0) d = addDays(d, -1); return d; })();
  return [
    [sundayIn(`${y}-01-02`, `${y}-01-05`) ?? `${y}-01-02`, f('Sanctissimi Nominis Jesu', 2)],
    [sundayIn(`${y}-01-07`, `${y}-01-13`)!, f('Sanctæ Familiæ Jesu Mariæ Joseph', 2)],
    [addDays(e, 39), f('In Ascensione Domini', 1)],
    [addDays(e, 60), f('Festum Sanctissimi Corporis Christi', 1)],
    [addDays(e, 68), f('Sacratissimi Cordis Domini Nostri Jesu Christi', 1)],
    [lastOct, f('Domini Nostri Jesu Christi Regis', 1)],
  ];
}

/** May the feast be said on this day of the season? */
function wins(f: Feast, tp: Temp): boolean {
  if (tp.cls === 1) return f.cls === 1 && /Conceptione Immaculata/.test(f.title) && tp.season === 'advent';
  if (tp.cls === 2 && tp.sunday) return f.cls === 1 || (f.cls === 2 && f.lord);
  if (tp.cls === 2) return f.cls <= 2 || f.old;
  if (tp.cls === 3) return tp.season === 'advent' ? f.cls <= 3 : f.cls <= 2 || f.old;
  return f.cls <= 3 || f.old;
}

const cache = new Map<number, Map<string, Office1954>>();
function year(y: number): Map<string, Office1954> {
  if (cache.has(y)) return cache.get(y)!;
  const out = new Map<string, Office1954>();
  const cal = calendar();
  const own = new Map<string, Feast[]>();
  const add = (d: string, f: Feast) => { own.set(d, [...(own.get(d) ?? []), { ...f, home: d }]); };
  for (const yy of [y - 1, y]) {
    for (const [md, list] of cal) {
      if (md === '0229' && !(yy % 4 === 0 && (yy % 100 !== 0 || yy % 400 === 0))) continue;
      for (const f of list) add(`${yy}-${md.slice(0, 2)}-${md.slice(2)}`, f);
    }
    for (const [d, f] of movable(yy)) add(d, f);
  }
  let queue: Feast[] = [];
  for (let d = `${y - 1}-11-01`; d <= `${y}-12-31`; d = addDays(d, 1)) {
    const tp = temporal(d);
    const list = (own.get(d) ?? []).sort((a, b) => a.cls - b.cls || Number(b.lord) - Number(a.lord) || Number(b.old) - Number(a.old));
    // a feast of the I class that could not be kept is said on the next day free of the I and II class (check)
    const q = queue.find(() => tp.cls > 2 && !list.some((f) => f.cls <= 2));
    let best = q ?? list.find((f) => wins(f, tp));
    if (q) queue = queue.filter((x) => x !== q);
    for (const f of list) if (f !== best && f.cls === 1) queue.push(f);
    const comm: string[] = [];
    const cls = best ? best.cls : tp.cls;
    // feasts not kept: commemorated, except on days of the I class; on days of the II class only feasts of the II class
    // feasts not kept are commemorated (not an octave day on a Sunday); on a day of the I class only on a transferred
    // feast's day; on a Sunday kept as such, only feasts of the II class
    for (const f of list) {
      if (f === best || f.cls === 1 || (tp.sunday && /^Diei/.test(f.title))) continue;
      if (cls === 1 ? q || (tp.sunday && !best && f.cls === 2) : !(tp.sunday && !best) || f.cls === 2) comm.push(f.title);
    }
    // the season is commemorated when a feast takes a Sunday, a day of Advent, Lent or the Ember days (not for the Order's older feasts)
    if (best && !best.old && ((tp.sunday && !best.lord && tp.season !== 'christmas') || (tp.cls <= 3 && ['advent', 'lent'].includes(tp.season)) || /Quattuor Temporum/.test(tp.title))) comm.unshift(tp.title);
    let o: Office1954;
    if (best) o = { date: d, title: best.title, rank: best.rank, commemorations: comm, kind: 'feast', from: q ? q.home : undefined, keys: [`f|${plain1954(best.title)}`] };
    else if (tp.cls === 4 && weekday(d) === 6 && !['advent', 'lent'].includes(tp.season))
      o = { date: d, title: 'Sanctæ Mariæ Sabbato', rank: 'IV. classis', commemorations: comm, kind: 'votive', keys: [`sab|${tp.key}`, `sab|${tp.season}`, 'sab'] };
    // the Sundays after the Epiphany are said in January or, left over, in November: the same prayers (the
    // readings of Matins differ: check)
    else {
      const keys = [tp.key, tp.key.startsWith('epi|') ? tp.key.replace('epi|', 'epiN|') : tp.key.startsWith('epiN|') ? tp.key.replace('epiN|', 'epi|') : ''].filter(Boolean);
      o = { date: d, title: tp.title, rank: tp.rank, commemorations: comm, kind: 'temporal', keys };
      // a weekday with no texts of its own (the week's Sunday collect, the psalter's antiphons): another week's
      // weekday of the same season, with this week's collect (the readings of Matins are another week's: check)
      const k = diff(easter(+d.slice(0, 4)), d), wd = weekday(d);
      const plainWeek = tp.cls === 4 && wd !== 0 && (['pentecost', 'epiphany'].includes(tp.season) || (tp.season === 'septuagesima') || (tp.season === 'easter' && k > 7 && k < 36));
      if (plainWeek) { keys.push(`fer|${tp.season === 'epiphany' ? 'pentecost' : tp.season}|${wd}`); o.collectFrom = tp.key.replace(/\|\d+$/, '|0').replace(/^e\|(-?\d+)$/, `e|${k - wd}`); }
    }
    if (d >= `${y}-01-01`) out.set(d, o);
  }
  cache.set(y, out);
  return out;
}

/** The Office of a date in the Dominican Office of "1954" (as dominicanrite.com gives it). */
export function office1954(date: string): Office1954 {
  return year(+date.slice(0, 4)).get(date)!;
}
/** The keys of a day of the season, whatever is said on it (for finding the day of the 14 months it is like). */
export const temporalKey = (date: string) => temporal(date).key;
