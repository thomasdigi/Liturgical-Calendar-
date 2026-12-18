// The rules of the Dominican Office of 1909 (Breviarium S. Ordinis Prædicatorum, Cormier, 1909, Rubricæ generales):
// which Office is said on any date, and which feasts are moved. My own code, written from the Rubricæ (as far as
// the scan can be read) and checked against dominicanrite.com's 14 months (scripts/op1909check.ts).
// The calendar is sources/dominican-old/calendar-op1909.json (scripts/py/opcal.py). "check" marks a rule
// inferred from the 14 months, not read in the Rubricæ.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { easter } from './fasting.ts';

export type Office = {
  date: string;
  title: string;
  rank: string;
  /** feasts of the day kept only as a commemoration (or not at all) */
  commemorations: string[];
  /** the date the feast was moved from, if moved */
  from?: string;
  kind: 'temporal' | 'feast' | 'octave' | 'votive';
};

type Feast = { title: string; rank: string; level: number; home: string; kind: Office['kind']; octaveDay?: boolean; unsure?: boolean };

const CAL = JSON.parse(readFileSync(resolve(import.meta.dirname, '../sources/dominican-old/calendar-op1909.json'), 'utf8')) as {
  fixed: Record<string, [string, string, string][]>;
};

/** The weight of a rank: what wins (Rubricæ, § on occurrence). Ranks of 1939 (Semiduplex, I/II classis) as in 1909. */
export function level(rank: string): number {
  const r = rank.toLowerCase();
  if (r.startsWith('totum duplex')) return 50;
  if (r === 'solemnis' || r === 'octava solemnissima') return 45;
  if (r === 'duplex' || r === 'semiduplex' || r.includes('ad modum festi duplicis')) return 40;
  if (r === 'simplex' || r === 'novem lectiones') return 30;
  if (r === 'infra octavam solemnem') return 25;
  if (r === 'tres lectiones') return 20;
  if (r === 'vigilia') return 18;
  if (r === 'infra octavam simplicem') return 15;
  return 10; // Memoria
}

const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const T = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
export const addDays = (d: string, n: number) => iso(T(d) + n * 86_400_000);
const diff = (a: string, b: string) => Math.round((T(b) - T(a)) / 86_400_000);
const weekday = (d: string) => new Date(T(d)).getUTCDay();
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i');
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII'];
const FERIA = ['Dominica', 'Feria Secunda', 'Feria Tertia', 'Feria Quarta', 'Feria Quinta', 'Feria Sexta', 'Sabbato'];

/** Feasts said even on the Sundays of Advent and of Septuagesima to Lent (Rubricæ § III n. 4–5), except on the first
 *  Sunday of Advent and of Lent and from Passion Sunday to Low Sunday. Patron, dedication and titular: local. */
// St Thomas (7 March) is in the list too, but dominicanrite.com moves him from a Sunday of Lent: as they do (check).
const EVEN_ON_SUNDAY = /^(?!translatio).*(purificatio|conceptio immaculata|ioseph sponsi|^s\. ioseph|annuntiatio)/;

/** Feasts kept on a day reckoned from Easter or from a weekday (check: the Lent Fridays from the 14 months). */
function movable(y: number): [string, string, string][] {
  const e = easter(y);
  const sundayIn = (from: string, to: string) => { for (let d = from; d <= to; d = addDays(d, 1)) if (weekday(d) === 0) return d; return null; };
  const out: [string, string, string][] = [
    [addDays(e, -61), 'Oratio D. N. J. C. in Monte Oliveti', 'Totum Duplex'],
    [addDays(e, -54), 'Commemoratio Passionis D. N. J. C.', 'Totum Duplex'],
    [addDays(e, -37), 'SS. Lanceae et Clavorum D. N. J. C.', 'Totum Duplex'],
    [addDays(e, -30), 'SS. Sindonis D. N. J. C.', 'Totum Duplex'],
    [addDays(e, -23), 'SS. Quinque Vulnerum D. N. J. C.', 'Totum Duplex'],
    [addDays(e, -16), 'Pretiosissimi Sanguinis D. N. J. C.', 'Totum Duplex'],
    // on St Joseph's day it is said the next day (14 months: check)
    [addDays(e, addDays(e, -9).endsWith('03-19') ? -8 : -9), 'Compassio B. Mariae', 'Totum Duplex'],
    [addDays(e, 21), 'Patrocinium S. Joseph Confessoris Sponsi B. Mariae Virginis', 'Totum Duplex'],
    [addDays(e, 68), 'Festum SS. Cordis Jesu', 'Totum Duplex'],
    [addDays(e, 70), 'Purissimi Cordis B. Mariae V.', 'Totum Duplex'],
    [sundayIn(`${y}-10-01`, `${y}-10-07`)!, 'Festivitas SS. Rosarii B. Mariae Virg.', 'Totum Duplex'],
  ];
  const s = sundayIn(`${y}-01-07`, `${y}-01-12`);
  if (s) out.push([s, 'Dominica infra Octavam Epiphaniae. In Inventione D. N. Jesu Christi in medio Doctorum', 'Totum Duplex']);
  return out;
}
const MOVABLE_WORDS = /Monte Oliveti|Commemoratio Passionis|Lanceae|Sindonis|Quinque Vulnerum|Pretiosissimi Sanguinis|Compassio|Patrocinium S\. Joseph|SS\. Cordis Jesu|Purissimi Cordis|SS\. Rosarii|in medio Doctorum/i;

/** Octaves: the feast's date (MMDD), solemn or simple (check: the list is from the 14 months). */
const OCTAVES: [string, 'solemn' | 'simple', string][] = [
  ['1101', 'solemn', 'Omnium Sanctorum'], ['1208', 'solemn', 'Conceptionis immaculatae B. Mariae Virg.'],
  ['0430', 'solemn', 'S. Catharinae Senensis'], ['0629', 'solemn', 'SS. Petri et Pauli Apostolorum'],
  ['0804', 'solemn', 'S. P. N. Dominici'], ['0815', 'solemn', 'Assumptionis B. Mariae Virg.'],
  ['0828', 'solemn', 'S. Augustini'], ['1004', 'solemn', 'S. P. N. Francisci'],
  ['1125', 'simple', 'S. Catharinae Virg. et Mart.'], ['0405', 'simple', 'S. Vincentii'],
  ['0420', 'simple', 'S. Agnetis Virg.'], ['0624', 'simple', 'S. Joannis Baptistae'],
];

/** The Office of the season for a date, and how strongly it holds against feasts. */
/** Feasts of the 1939 list whose full Office was found in the 1909 Breviary (vol. 1, pp. 749–783). */
const SCAN = new Set(['S. Stephani Protomartyris', 'S. Joannis Ap. et Evang.', 'SS. Innocentium MM.', 'S. Thomæ Ep. et Mart.', 'S. Silvestri I Papæ et Conf.']);
type Temp = { title: string; rank: string; cls: 'excl' | 'strong' | 'sunday' | 'major' | 'feria'; season: string; noTransfer?: boolean };
function temporal(d: string): Temp {
  const y = +d.slice(0, 4), md = d.slice(5);
  const e = easter(y), k = diff(e, d), wd = weekday(d);
  const advent1 = (yy: number) => { const x = `${yy}-11-30`; const w = weekday(x); return addDays(x, w <= 3 ? -w : 7 - w); };
  const a1 = advent1(y);
  const t = (title: string, cls: Temp['cls'], season: string, rank = 'Proprium de Tempore'): Temp => ({ title, rank, cls, season });
  if (d >= a1 && md < '12-24') {
    const n = Math.floor(diff(a1, d) / 7) + 1;
    if (wd === 0) return t(`Dominica ${ROMAN[n]} Adventus`, n === 1 ? 'excl' : 'strong', 'advent');
    const ember = n === 3 && [3, 5, 6].includes(wd);
    return t(`${FERIA[wd]} infra Hebdomadam ${ROMAN[n]} Adventus`, ember ? 'major' : 'feria', 'advent');
  }
  if (md === '12-24') return t('In Vigilia Nativitatis Domini', 'excl', 'christmas');
  if (md === '12-25') return t('In Nativitate Domini', 'excl', 'christmas', 'Totum Duplex');
  if (md >= '12-26') return t(wd === 0 ? 'Dominica infra Octavam Nativitatis' : 'Dies infra Octavam Nativitatis Domini', wd === 0 ? 'sunday' : 'feria', 'christmas', 'Infra Octavam Solemnem');
  if (md === '01-01') return t('In Circumcisione Domini', 'excl', 'christmas', 'Totum Duplex');
  if (md <= '01-04') return t(wd === 0 ? 'Dominica post Circumcisionem' : 'Tempus Nativitatis', wd === 0 ? 'sunday' : 'feria', 'christmas');
  if (md === '01-05') return { ...t('In Vigilia Epiphaniae', 'major', 'christmas'), noTransfer: true };
  if (md === '01-06') return t('In Epiphania Domini', 'excl', 'christmas', 'Totum Duplex');
  if (md <= '01-12') return { ...t(`Dies infra Octavam Epiphaniae`, 'major', 'epiphany', 'Infra Octavam Solemnem'), noTransfer: true };
  const sept = addDays(e, -63);
  if (d < sept) {
    if (md === '01-13') return t('In Octava Epiphaniae', 'feria', 'epiphany', 'Simplex');
    const s1 = addDays(`${y}-01-13`, 7 - weekday(`${y}-01-13`) || 7);
    const n = Math.floor(diff(s1, d) / 7) + 1;
    if (wd === 0) return t(`Dominica ${ROMAN[n]} post Octavam Epiphaniae`, 'sunday', 'epiphany');
    return t(`${FERIA[wd]} infra Hebdomadam ${ROMAN[Math.max(n, 1) - (d < s1 ? 1 : 0)] || 'I'} post Octavam Epiphaniae`, 'feria', 'epiphany');
  }
  if (k < -46) {
    const name = k < -56 ? 'Septuagesima' : k < -49 ? 'Sexagesima' : 'Quinquagesima';
    return wd === 0 ? t(`Dominica in ${name}`, 'strong', 'septuagesima') : t(`${FERIA[wd]} infra Hebdomadam ${name}e`, 'feria', 'septuagesima');
  }
  if (k === -46) return t('Feria Quarta post Cineres', 'excl', 'lent');
  if (k < -42) return t(`${FERIA[wd]} post Cineres`, 'major', 'lent');
  if (k < -14) {
    const n = Math.floor((k + 42) / 7) + 1;
    if (wd === 0) return t(`Dominica ${ROMAN[n]} in Quadragesima`, n === 1 ? 'excl' : 'strong', 'lent');
    return t(`${FERIA[wd]} infra Hebdomadam ${ROMAN[n]} in Quadragesima`, 'major', 'lent');
  }
  if (k < -7) return wd === 0 ? t('Dominica in Passione', 'excl', 'passion') : t(`${FERIA[wd]} infra Hebdomadam Passionis`, 'major', 'passion');
  if (k < 0) {
    if (k === -7) return t('Dominica in Ramis Palmarum', 'excl', 'passion');
    return t(['', 'Feria Secunda infra Hebdomadam Majorem', 'Feria Tertia infra Hebdomadam Majorem', 'Feria Quarta infra Hebdomadam Majorem', 'Feria V. in Cena Domini', 'Feria VI. in Parasceve', 'Sabbato Sancto'][wd], 'excl', 'passion');
  }
  if (k === 0) return t('In die sancto Paschae', 'excl', 'easter', 'Totum Duplex');
  if (k < 7) return t(`${FERIA[wd]} infra Hebdomadam Paschae`, 'excl', 'easter');
  if (k < 39) {
    const n = Math.floor(k / 7) + 1;
    if (wd === 0) return t(n === 2 ? 'Dominica in Albis' : `Dominica ${ROMAN[n - 1]} post Pascha`, 'sunday', 'easter');
    return t(`${FERIA[wd]} infra Hebdomadam ${ROMAN[n - 1]} post Pascha`, k >= 36 ? 'major' : 'feria', 'easter');
  }
  if (k === 39) return t('In Ascensione Domini', 'excl', 'easter', 'Totum Duplex');
  if (k < 48) return t(wd === 0 ? 'Dominica infra Octavam Ascensionis' : 'Dies infra Octavam Ascensionis', wd === 0 ? 'sunday' : 'feria', 'easter', 'Infra Octavam Solemnem');
  if (k === 48) return t('Sabbato in Vigilia Pentecostes', 'major', 'easter'); // a Duplex is kept (14 months: check)
  if (k === 54) return t('Feria Sexta Quatuor Temporum', 'excl', 'easter');
  if (k === 55) return t('Sabbato Quatuor Temporum', 'excl', 'easter');
  if (k === 49) return t('Dominica Pentecostes', 'excl', 'easter', 'Totum Duplex');
  if (k < 56) return t(`${FERIA[wd]} infra Hebdomadam Pentecostes`, 'excl', 'easter');
  if (k === 56) return t('In Festo SS. Trinitatis', 'excl', 'pentecost', 'Totum Duplex');
  if (k === 60) return t('In Festo Corporis Christi', 'excl', 'pentecost', 'Totum Duplex');
  if (k > 60 && k < 67) return t(wd === 0 ? 'Dominica infra Octavam Corporis Christi' : 'Dies infra Octavam Corporis Christi', wd === 0 ? 'sunday' : 'feria', 'pentecost', 'Infra Octavam Solemnem');
  if (k === 67) return t('Octava Corporis Christi', 'feria', 'pentecost', 'Solemnis');
  const n = Math.floor((k - 56) / 7) - 1;
  if (wd === 0) return t(n < 1 ? 'Dominica infra Octavam SS. Trinitatis' : `Dominica ${ROMAN[n]} post Octavam Trinitatis`, 'sunday', 'pentecost');
  const ember = md >= '09-15' && md <= '09-23' && [3, 5, 6].includes(wd) && diff(`${y}-09-14`, d) > 0 && diff(`${y}-09-14`, d) < 8;
  return t(`${FERIA[wd]} infra Hebdomadam ${ROMAN[Math.max(n, 1)]} post Octavam Trinitatis`, ember ? 'major' : 'feria', 'pentecost');
}

/** May this feast be said on a day of the season of this strength? (Rubricæ § III; check where marked) */
function allowed(f: Feast, tp: Temp, inSolemnOctave: boolean): boolean {
  // A solemn octave day of the season (Corpus Christi) yields only to a Totum Duplex; a Duplex is moved (as on the site, 2027-06-03).
  if (tp.rank === 'Solemnis') return f.level > 45;
  switch (tp.cls) {
    case 'excl': return false;
    case 'strong': return f.level >= 40 && EVEN_ON_SUNDAY.test(plain(f.title));
    // A Sunday through the year gives way to a Duplex, to a day within a solemn octave, to the octave days of
    // St Stephen, St John, the Innocents and the Epiphany, and (within solemn octaves) to a Simplex.
    case 'sunday': return (f.level >= 25 && !f.unsure) || (f.level >= 30 && inSolemnOctave) || /Octava SS?\. (Stephani|Joannis|Innocentium)|Octava Epiph/i.test(plain(f.title));
    case 'major': return f.level >= 30;
    default: return f.level >= 15;
  }
}

/** Among feasts of one rank: the great feasts of Our Lady, those of Our Lord, then of Our Lady, then of the Angels first (check). */
const dignity = (f: Feast) => {
  const p = plain(f.title);
  if (/purificatio|annuntiatio|assumptio|nativitas b|conceptio immaculata/.test(p)) return 4; // the great feasts of Our Lady
  // Of Our Lady: not a saint named Maria (B. Ludovicus Maria Grignon, B. Maria Mancini) nor St Joseph, St Anne, St Joachim.
  const lady = /b\. m\. v|b\. (m\.|mariae) (virg|v\.|v$)|ad nives/.test(p) && !/sponsi|matris|patris|servorum/.test(p);
  return /d\. n\. i\. c|domini|christi|cordis iesu|nominis iesu/.test(p) ? 3 : lady ? 2 : /archangel/.test(p) ? 1 : 0;
};

const cache = new Map<number, Map<string, Office>>();

/** Every Office of a year (from 1 November of the year before, so that moved feasts arrive). */
function year(y: number): Map<string, Office> {
  if (cache.has(y)) return cache.get(y)!;
  const out = new Map<string, Office>();
  const own = new Map<string, Feast[]>();
  const add = (d: string, f: Feast) => { if (!own.has(d)) own.set(d, []); own.get(d)!.push(f); };
  for (const yy of [y - 1, y]) {
    for (const [md, list] of Object.entries(CAL.fixed)) {
      if (md === '0229' && !(yy % 4 === 0 && (yy % 100 !== 0 || yy % 400 === 0))) continue;
      const d = `${yy}-${md.slice(0, 2)}-${md.slice(2)}`;
      const site = list.some(([, , src]) => src === 'site');
      for (const [title, rank, src] of list) {
        if (MOVABLE_WORDS.test(plain(title)) || /^Vigilia/.test(title)) continue;
        // A feast taken from the 1939 calendar is not sure for 1909: beside the site's feast only a commemoration,
        // alone at most a Simplex if a Totum Duplex, else of three lessons (it neither moves nor blocks a moved feast). All Souls holds its day.
        let lv = level(rank);
        const sure = SCAN.has(title); // its full Office is in the 1909 Breviary (vol. 1 scan): keep its rank
        if (src === '1939, check' && !sure) lv = site ? 10 : Math.min(lv, lv >= 50 ? 30 : 20);
        if (/Defunctorum/.test(plain(title))) lv = 55;
        add(d, { title, rank, level: lv, home: d, kind: 'feast', octaveDay: /^Octava|^In Octava/.test(title) || lv === 55, unsure: src === '1939, check' && !sure });
      }
    }
    for (const [d, title, rank] of movable(yy)) add(d, { title, rank, level: level(rank), home: d, kind: 'feast' });
    for (const [md, kind, name] of OCTAVES) {
      const d0 = `${yy}-${md.slice(0, 2)}-${md.slice(2)}`;
      for (let i = 1; i < 7; i++) add(addDays(d0, i), { title: `Dies infra Octavam ${name}`, rank: kind === 'solemn' ? 'Infra Octavam Solemnem' : 'Infra Octavam Simplicem', level: kind === 'solemn' ? 25 : 15, home: addDays(d0, i), kind: 'octave' });
    }
  }
  const solemnOct = (d: string) => (own.get(d) ?? []).some((f) => f.kind === 'octave' && f.level === 25);
  let queue: Feast[] = [];
  for (let d = `${y - 1}-11-01`; d <= `${y}-12-31`; d = addDays(d, 1)) {
    const tp = temporal(d);
    const list = (own.get(d) ?? []).sort((a, b) => b.level - a.level || dignity(b) - dignity(a));
    const ok = list.filter((f) => allowed(f, tp, solemnOct(d)));
    let best = ok[0];
    // A moved feast takes the first day not held by a Duplex or more (Rubricæ § III; the order: higher rank first,
    // then the earlier date: check).
    // A day is taken by a feast of nine lessons (Simplex or more) or by an octave day.
    const free = tp.cls !== 'excl' && !tp.noTransfer && weekday(d) !== 0 && !(best && (best.level >= 30 || best.octaveDay)); // never a Sunday (check)
    queue.sort((a, b) => b.level - a.level || dignity(b) - dignity(a) || (a.home < b.home ? -1 : 1));
    const q = free ? queue.find((f) => allowed(f, tp, solemnOct(d))) : undefined;
    let from: string | undefined;
    if (q) { best = q; from = q.home; queue = queue.filter((x) => x !== q); }
    // Feasts of a Duplex or more that could not be kept are moved; others are commemorated.
    for (const f of list) if (f !== best && f.level >= 40 && f.kind === 'feast' && !f.octaveDay) queue.push(f);
    const comm = list.filter((f) => f !== best && f.level < 40).map((f) => f.title);
    // A Sunday that yields to a feast is commemorated at Lauds and Vespers (as on the site, 2027-01-17).
    if (best && tp.cls === 'sunday') comm.unshift(tp.title);
    let o: Office;
    if (best) o = { date: d, title: best.title, rank: best.rank, commemorations: comm, from, kind: best.kind };
    else if (tp.cls === 'feria' && ['advent', 'epiphany', 'pentecost', 'easter'].includes(tp.season) && (wdOf(d) === 6 || wdOf(d) === 4) && !tp.rank.startsWith('Infra'))
      o = { date: d, title: wdOf(d) === 6 ? 'Officium B. Mariae Virginis in Sabbato' : 'Officium de Corpore Christi (in Feriis quintis)', rank: 'Tres Lectiones', commemorations: comm, kind: 'votive' };
    else o = { date: d, title: tp.title, rank: tp.rank, commemorations: comm, kind: 'temporal' };
    if (d >= `${y}-01-01`) out.set(d, o);
  }
  cache.set(y, out);
  return out;
}
const wdOf = weekday;

/** The Office of a date in the Dominican rite of 1909. */
export function office1909(date: string): Office {
  return year(+date.slice(0, 4)).get(date)!;
}

/**
 * Whose Vespers are said on the evening of a date (Rubricæ generales § XXV, De concurrentia): 'today' (the day's
 * second Vespers, with a commemoration of the morrow), 'tomorrow' (the morrow's first Vespers, with a commemoration
 * of the day) or 'split' (the psalms of the day, from the Chapter of the morrow: "a Capitulo", n. 10).
 *  - The higher rank has the whole Vespers; a feast of three lessons, an octave or a feria has no first Vespers.
 *  - A Duplex or more on a Saturday has whole Vespers with a commemoration of the Sunday; one after a Sunday begins
 *    from the Chapter (n. 12).
 *  - Two Duplex feasts alike (n. 10): if the first had whole first Vespers, Vespers are split, unless the second will
 *    lose its own second Vespers (then the second has them whole); if the first lost its first Vespers, it keeps its
 *    second whole, unless the second will lose its own second Vespers too (then split).
 *  - Feasts of Our Lady of Totum Duplex keep both Vespers (n. 8); so do feasts of the Apostles before or after a feast of
 *    the Order (n. 6).
 */
export function vespers1909(date: string): 'today' | 'tomorrow' | 'split' {
  return concur(date, 0);
}
/** A feast (or a day of the season ranked as one, as Christmas): Simplex or more. */
const feastLike = (o: Office) => o.kind !== 'octave' && o.kind !== 'votive' && o.rank !== 'Proprium de Tempore' && level(o.rank) >= 30;
const isSunday = (o: Office) => o.kind === 'temporal' && o.rank === 'Proprium de Tempore' && /^Dominica/.test(o.title);
const firstVespers = (o: Office) => feastLike(o) || isSunday(o);
/** The chief feasts of the Lord, which keep both Vespers whole (as the site has them: check). */
const CHIEF = /Nativitate Domini|Epiphania Domini|Paschae|Ascensione Domini|Pentecostes|SS\. Trinitatis|Corporis Christi|Omnium Sanctorum|Ómnium Sanctórum/;
const lev = (o: Office) => (isSunday(o) ? 40 : !feastLike(o) ? 0 : CHIEF.test(o.title) ? 60 : Math.min(level(o.rank), 50));
const lady = (o: Office) => (/B\. (M|Mar)|Mariæ|Mariae|Deiparæ|Laureta/.test(o.title) && /^Totum Duplex/.test(o.rank) && !/Matris|Sponsi|Patris/.test(o.title));
const apostle = (o: Office) => /Apóst|Apost/.test(o.title) && !/Convérsio|Conversio|Cáthedra|Cathedra|Víncula|Vincula|Dedicátio|Dedicatio/.test(o.title);
const order = (o: Office) => /O\. ?P\.|S\. P\. N\.|Domínic|Petri Mart/.test(o.title);
/** n. 8: the feasts of the Pure Heart of Mary, Our Lady of Mount Carmel and of Ransom give way to Apostles and the Order. */
const ladyYields = (o: Office) => /Purissimi Cordis|Monte Carmelo|Mercede/.test(o.title);
function concur(d: string, depth: number): 'today' | 'tomorrow' | 'split' {
  const a = office1909(d), b = office1909(addDays(d, 1));
  if (/^In Vigilia/.test(a.title)) return 'tomorrow';
  if (!firstVespers(b)) return 'today';
  if (!feastLike(a) && !isSunday(a)) return 'tomorrow';
  if (isSunday(a)) return lev(b) > 50 ? 'tomorrow' : lev(b) >= 40 ? 'split' : 'today';
  if (isSunday(b)) return lev(a) >= 30 ? 'today' : 'tomorrow'; // n. 12 (a Simplex too, as the site has it: check)
  if (lev(a) !== lev(b)) return lev(a) > lev(b) ? 'today' : 'tomorrow';
  if (lady(a) && !(ladyYields(a) && (apostle(b) || order(b)))) return 'today';
  if (lady(b) && !(ladyYields(b) && (apostle(a) || order(a)))) return 'tomorrow';
  if (apostle(a)) return 'today';
  if (apostle(b)) return 'tomorrow';
  const c = office1909(addDays(d, 2));
  const prev = office1909(addDays(d, -1));
  const firstLost = /Defunct/.test(prev.title) || (depth > 20 ? false : concur(addDays(d, -1), depth + 1) !== 'tomorrow');
  const secondLost = firstVespers(c) && lev(c) > lev(b);
  if (firstLost) return secondLost ? 'split' : 'today';
  return secondLost ? 'tomorrow' : 'split';
}

/** Doubles and above, and the days in and of solemn octaves: no weekly memories and no daily Preces (§§ XXXII, XXXVIII). */
function high(o: Office) {
  return (feastLike(o) && level(o.rank) >= 40) || /Infra Octavam Solemnem|Octava solemnissima|^Solemnis/.test(o.rank) || isSunday(o);
}
/**
 * The common memories ("suffragia") at Lauds and Vespers, in the order said, after the day's own commemorations
 * (Rubricæ generales § XXXII nn. 7–9 and § XXXIII n. 3): of Our Lady on Saturdays (when her Office is not said), of St
 * Dominic on Tuesdays, of St Thomas (or a saint of the Order) on Wednesdays, of the Blessed Sacrament on Thursdays —
 * not on Doubles and above, in solemn octaves, from 2 January to the Octave of the Epiphany, or on All Souls; of the
 * Cross daily from Low Sunday to the Vigil of the Ascension (and at Vespers in Easter week), not on Doubles and above;
 * of Our Lady on Sundays when the Office is of the Sunday, last of all, and daily from the Octave of St Stephen to the
 * Octave of the Epiphany. Vespers take the memories of the morrow's weekday (check).
 */
export function suffragia1909(date: string, hour: 'lauds' | 'vespers'): string[] {
  const d = hour === 'vespers' && vespers1909(date) !== 'today' ? addDays(date, 1) : date;
  const o = office1909(d), wd = weekday(d), md = d.slice(5), out: string[] = [];
  const e = easter(+d.slice(0, 4)), off = diff(e, d);
  const christmas = md >= '01-02' && md <= '01-13';
  if (!high(o) && !christmas && !/Defunct/.test(o.title)) {
    if (wd === 6 && !/Mariae Virginis in Sabbato/.test(o.title)) out.push('Memoria de B. Maria Virgine (in Sabbato)');
    if (wd === 2) out.push('Memoria de S. P. N. Dominico (Feria tertia)');
    if (wd === 3) out.push('Memoria de S. Thoma Aquinate (Feria quarta)');
    if (wd === 4 && !/Corpore Christi/.test(o.title)) out.push('Memoria de SS. Sacramento (Feria quinta)');
  }
  if (off >= 7 && off < 38 && !(feastLike(o) && level(o.rank) >= 40)) out.push('Memoria de Cruce');
  // The Sunday memory of Our Lady: not within her simple octave (the Immaculate Conception), nor at first Vespers in
  // Advent (as the site has it: check). Her daily memory from the Octave of St Stephen is not given here (check).
  const advent = /Adventus/.test(o.title);
  if (isSunday(o) && !(md >= '12-09' && md <= '12-15') && !(advent && hour === 'vespers' && d !== date)) out.push('Memoria de B. Maria Virgine');
  return out;
}

/** Are the Preces said at this Hour (§ XXXVIII)? At every Hour of a feria; in Paschaltide only at Prime and Compline;
 *  not at None on a Saturday or the Vigil of a feast of nine lessons (except in Lent); at Prime and Compline daily,
 *  but not on Sundays, Doubles and above, or in solemn octaves. */
export function preces1909(date: string, hour: string): boolean {
  // Compline follows the Vespers: after the first Vespers of the morrow, the morrow's Office decides.
  const o = office1909(hour === 'compline' && vespers1909(date) !== 'today' ? addDays(date, 1) : date);
  const e = easter(+date.slice(0, 4)), off = diff(e, date);
  const paschal = off >= 0 && off < 56, lent = off >= -46 && off < 0;
  // not in the Triduum, the octaves of Easter and Pentecost, on the Vigils of Christmas and the Epiphany, or on All Souls
  if ((off >= -3 && off <= 6) || (off >= 49 && off <= 55) || /^In Vigilia (Nativitatis|Epiphani)|Defunct/.test(o.title)) return false;
  const feria = o.kind === 'temporal' && !isSunday(o) && !feastLike(o);
  if (hour === 'prime' || hour === 'compline') return !high(o);
  if (!feria || paschal) return false;
  if (hour === 'none' && !lent && (weekday(date) === 6 || feastLike(office1909(addDays(date, 1))))) return false;
  return ['lauds', 'terce', 'sext', 'none', 'vespers'].includes(hour);
}
