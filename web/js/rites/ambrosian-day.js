// The Ambrosian Mass of a date: the seasons of the Ambrosian year (six weeks of Advent from the Sunday
// after St Martin, Lent from the Sunday six weeks before Easter, the Sundays after Pentecost, after the
// Beheading of St John and after the Dedication of the Cathedral) and the saints of the calendar
// (ambrosian-kal.js, ambrosian-days.js), ranked by the general rubrics of the Missal of 1954 (§§ 2–4, 6).
// The rules here are a summary: where the book's own rule is more detailed, the result says "check".
import { KALENDAR_AMB_1954 as KAL } from './ambrosian-kal.js';
import { AMB_DAYS } from './ambrosian-days.js';

const DAY = 864e5;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(y, month, day);
}
/** The first Sunday on or after a day. */
const sundayFrom = (t) => t + ((7 - new Date(t).getUTCDay()) % 7) * DAY;
const mmdd = (t) => { const d = new Date(t); return String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };

// The vigils in the calendar ("Vigilia seq.") that have a Mass of their own in the Missal.
const VIGIL_MASS = { '0618': 'amb-193', '0623': 'amb-197', '0628': 'amb-200', '0724': 'amb-218-1', '0727': 'amb-221', '0809': 'amb-233-1',
  '0814': 'amb-237-1', '0823': 'amb-243-1', '0907': 'amb-253', '0920': 'amb-264-2', '1027': 'amb-285', '1031': 'amb-289', '1110': 'amb-296' };
const SUN_EPI = ['amb-145', 'epiphania-2', 'epiphania-3', 'amb-25', 'amb-26', 'amb-27'];
const SUN_PENT = [null, 'amb-85', 'amb-86', 'amb-88', 'amb-89', 'amb-90', 'amb-91', 'amb-92', 'amb-93', 'amb-94', 'amb-95', 'amb-95-1', 'amb-96', 'amb-97', 'amb-98', 'amb-98-1'];
const LENT = [ // weeks 1–6 of Lent, Sunday to Saturday (Friday: no Mass in Ambrosian Lent)
  ['amb-30-1', 'amb-31', 'amb-32', 'amb-33', 'amb-34', 'FRI', 'amb-35'],
  ['amb-35-1', 'amb-35-2', 'amb-36', 'amb-37', 'amb-38', 'FRI', 'amb-39'],
  ['amb-40', 'amb-41', 'amb-42', 'amb-43', 'amb-44', 'FRI', 'amb-44-1'],
  ['amb-45', 'amb-46', 'amb-47', 'amb-48', 'amb-49', 'FRI', 'amb-50'],
  ['amb-51', 'amb-52', 'amb-53', 'amb-54', 'amb-55', 'FRI', 'amb-56'],
  ['amb-56-1', 'amb-57', 'amb-58', 'amb-59', 'amb-60', 'amb-393', 'amb-394'],
];
const LENT_NAMES = ['Dominica I in Quadragesima', 'Dominica II in Quadragesima, de Samaritana', '', '', '', 'Dominica in Ramis Palmarum'];
const LENT_WEEK = ['I', 'II', 'III', 'IV', 'V'];
const EASTER_WEEK = ['amb-63', 'amb-64', 'amb-66', 'amb-68', 'amb-69', 'amb-71', 'amb-71-2'];

/** Rank of a calendar entry: 3 = first class or Solemnity of the Lord, 2 = second class, 1 = Solemn, 0 = Simple, -1 = commemoration. */
function rankOf(r = '') {
  if (/Commem/.test(r)) return -1;
  if (/I cl/.test(r) && !/II cl/.test(r)) return 3;
  if (/Dom/.test(r)) return 3;
  if (/II cl/.test(r)) return 2;
  if (/Sol|Priv/.test(r)) return 1;
  return 0;
}

/** The saint of a date, if the calendar has one with a Mass here: { id, from, name, rank, rest }. */
function saintOf(t) {
  const y = new Date(t).getUTCFullYear();
  let d = mmdd(t), moved = null;
  // St Joseph and the Annunciation, moved from a Sunday or from Holy Week and Easter week (Missal 1954, pp. 591, 595).
  for (const [md, day] of [['0319', josephDay(y)], ['0325', annunciationDay(y)]]) {
    if (d === md && t !== day) moved = `${new Date(day).getUTCDate()} ${['March', 'April'][new Date(day).getUTCMonth() - 2]}`;
    else if (t === day && d !== md) d = md;
  }
  const f = (KAL[d] ?? []).filter(([n]) => !(moved && /JOSEPH|ANNUNCIATIO/.test(n)));
  const main = f.find(([n, r]) => rankOf(r) >= 0 && !/^(Vigilia seq|De Octava|Octava)/.test(n));
  const rest = f.filter((x) => x !== main && rankOf(x[1]) < 0).map(([n]) => n);
  if (!main) return { rest, moved };
  const m = AMB_DAYS[d];
  return { id: Array.isArray(m) ? m[0] : m ?? null, from: Array.isArray(m) ? m[1] : 0, name: main[0], rank: rankOf(main[1]), rest, moved };
}

/** The day the Annunciation is kept: 25 March; the Monday after when that is a Sunday of Lent; the Monday after
 *  Low Sunday when it falls from Palm Sunday to Low Sunday (Missal 1954, p. 595; Liber Vesperalis, p. 259). */
export function annunciationDay(y) {
  const E = easter(y), t = utc(y, 3, 25);
  if (t >= E - 7 * DAY && t <= E + 7 * DAY) return E + 8 * DAY;
  return new Date(t).getUTCDay() === 0 ? t + DAY : t;
}

/** The day St Joseph is kept: 19 March, or the Monday after when it is a Sunday from Septuagesima on, or the
 *  Monday after Low Sunday (the Tuesday, if the Annunciation is moved there too) when it falls in Holy Week
 *  (Missal 1954, p. 591). */
export function josephDay(y) {
  const E = easter(y), t = utc(y, 3, 19), wd = new Date(t).getUTCDay();
  if (t >= E - 7 * DAY && t <= E + 7 * DAY) {
    const ann = utc(y, 3, 25);
    return E + (ann >= E - 7 * DAY && ann <= E + 7 * DAY ? 9 : 8) * DAY;
  }
  return wd === 0 && t >= E - 63 * DAY ? t + DAY : t;
}

/** The season's Mass of a date: { id, name?, priv (no saints except the first class), sunday }. */
function seasonOf(t) {
  const y = new Date(t).getUTCFullYear(), wd = new Date(t).getUTCDay(), E = easter(y), d = mmdd(t);
  const sunday = wd === 0, prevSun = t - wd * DAY;
  const adv1 = sundayFrom(utc(y, 11, 12));
  // Christmas to the octave of the Epiphany: the calendar has the days.
  if (d >= '1224' || d <= '0113') {
    // The Sunday after Christmas is kept after the octave, on 3 or 4 January (Liber Vesperalis 1939, p. 128; Ordo 1864, 3 Jan.).
    if (sunday && (d === '0103' || d === '0104')) return { id: 'amb-18', sunday, priv: false, check: true, xmasSun: true };
    if (sunday && d >= '0107' && d <= '0113') return { id: 'amb-145', sunday, priv: false, check: true };
    return { id: null, fixed: true, sunday, priv: d === '1224' || d === '1225' || d === '0101' || d === '0106' };
  }
  if (t >= adv1) {
    const wk = Math.floor((prevSun - adv1) / (7 * DAY)) + 1; // 1–6
    // The ferias de Exceptato: week VI, or week V when Christmas is on a Tuesday or Wednesday (Diurnal 1882, p. 85;
    // Ordo 1864: from Monday 19 December, the Ember days before it having the Sunday's Mass).
    const xmas = new Date(utc(y, 12, 25)).getUTCDay();
    if (!sunday && (wk === 6 || wk === (xmas === 2 || xmas === 3 ? 5 : 6))) return { id: 'amb-7', priv: true, note: 'de Exceptato' };
    if (sunday) return { id: wk === 6 ? 'adventus-6' : `adventus-${wk}`, sunday, alt: wk === 6 ? 'adventus-6-maria' : null };
    return { id: `adventus-${wk}`, feria: true, priv: (wk === 4 || wk === 5) && wd >= 5 };
  }
  const days = Math.round((t - E) / DAY);
  if (days >= -63 && days < -42) { // Septuagesima to Quinquagesima
    const id = ['amb-28', 'amb-29', 'amb-30'][Math.floor((days + 63) / 7)];
    return { id, sunday, feria: !sunday, saturdayBVM: wd === 6 };
  }
  if (days >= -42 && days < 0) {
    const w = Math.floor((days + 42) / 7), id = LENT[w][wd];
    if (id === 'FRI') return { id: null, lentFriday: true, priv: true };
    return { id, name: id ? null : sunday ? LENT_NAMES[w] : w < 5 ? `${['Feria II', 'Feria III', 'Feria IV', 'Feria V', '', 'Sabbato'][wd - 1]} hebd. ${LENT_WEEK[w]} in Quadragesima` : null, sunday, priv: true, lent: true, holyWeek: w === 5 };
  }
  if (days >= 0 && days < 7) return { id: EASTER_WEEK[wd], priv: true, sunday, alt: { 1: 'amb-65', 2: 'amb-67', 3: 'amb-68-1', 4: 'amb-70', 5: 'amb-71-1', 6: 'amb-72' }[wd] };
  if (days >= 7 && days < 38) {
    const id = ['amb-73', 'amb-74', 'amb-75', 'amb-76', 'amb-77'][Math.floor((days - 7) / 7)];
    return { id, sunday, feria: !sunday };
  }
  if (days === 38) return { id: 'amb-78', priv: true };
  if (days === 39) return { id: 'amb-79', priv: true };
  if (days >= 43 && days <= 45) return { id: ['amb-80', 'amb-81', 'amb-82'][days - 43], priv: true };
  if (days >= 40 && days < 48) return sunday ? { id: 'amb-79-1', sunday } : { id: 'amb-79', feria: true };
  if (days === 48) return { id: 'amb-83', priv: true };
  if (days >= 49 && days < 56) return { id: 'amb-84', priv: true, sunday, feria: !sunday };
  if (days === 56) return { id: 'amb-84-1', sunday, priv: true, alt: 'amb-85' };
  if (days === 60) return { id: 'amb-85-1', priv: true };
  if (days === 68) return { id: 'amb-87', priv: false, lordFeast: true };
  // After Pentecost: until the Beheading of St John (29 Aug), then after it until October, the Sundays of October, after the Dedication.
  const decoll1 = sundayFrom(utc(y, 8, 30)), oct1 = sundayFrom(utc(y, 10, 1)), ded = oct1 + 14 * DAY;
  let id = null, name = null;
  if (prevSun < decoll1) {
    const n = Math.round((prevSun - (E + 49 * DAY)) / (7 * DAY));
    id = SUN_PENT[n] ?? null; name = `Dominica ${roman(n)} post Pentecosten`;
  } else if (prevSun < oct1) {
    const n = Math.round((prevSun - decoll1) / (7 * DAY)) + 1;
    id = ['amb-99', 'amb-100', 'amb-101', 'amb-102', 'amb-103'][n - 1] ?? null; name = `Dominica ${roman(n)} post Decollationem`;
  } else if (prevSun <= ded) {
    const n = Math.round((prevSun - oct1) / (7 * DAY));
    id = ['amb-104', 'amb-105', 'amb-106'][n];
  } else {
    const n = Math.round((prevSun - ded) / (7 * DAY));
    const lastOct = sundayFrom(utc(y, 10, 25));
    id = sunday && t === lastOct ? 'amb-108' : ['amb-107', 'amb-109', 'amb-110'][n - 1] ?? null;
    name = `Dominica ${roman(n)} post Dedicationem`;
  }
  // Epiphany to Septuagesima
  if (days < -63) {
    const n = Math.round((prevSun - sundayFrom(utc(y, 1, 7))) / (7 * DAY));
    id = SUN_EPI[n] ?? null; name = `Dominica ${roman(n + 1)} post Epiphaniam`;
  }
  const commonFeria = !sunday;
  return { id, name: id ? null : name, sunday, feria: commonFeria, saturdayBVM: wd === 6 };
}
/** The season's own parts of Terce, Sext and None (web/ambrosian/hor-temp.json) for an ISO date, from the Diurnal (1882):
 *  Advent (the Sunday's set, kept on the ferias after it), the Vigil of Christmas, Christmas to the Vigil of the
 *  Epiphany, the Epiphany and the weekdays of its octave, the Christophoria (7 January), the Holy Name (2nd Sunday
 *  after the Epiphany), the Fridays of Lent, Holy Week, Easter to Pentecost (not on the
 *  Ascension or the Rogation days), the Ascension, Pentecost and its week, Corpus Christi, the Sacred Heart, the
 *  Dedication; the Monday to Wednesday "de Exceptato" and the three days of the Litanies (their Litanies after Terce). */
export function ambrosianHoursSet(iso) {
  const [y, m, dd] = iso.split('-').map(Number), t = utc(y, m, dd), d = mmdd(t), wd = new Date(t).getUTCDay();
  if (d >= '1225' || d <= '0105') return 'nat';
  if (d === '0106') return 'epi';
  if (d === '0107') return 'christoph';
  if (d >= '0108' && d <= '0113' && wd !== 0) return 'epi'; // within the octave, as on the day (p. 152)
  if (d === '1224') return 'natv';
  const adv1 = sundayFrom(utc(y, 11, 12));
  if (t >= adv1) {
    const wk = Math.floor((t - wd * DAY - adv1) / (7 * DAY)) + 1, xmas = new Date(utc(y, 12, 25)).getUTCDay();
    // The Monday, Tuesday and Wednesday "de Exceptato" (week VI, or V when Christmas is on a Tuesday or Wednesday).
    if (wk === (xmas === 2 || xmas === 3 ? 5 : 6) && wd >= 1 && wd <= 3) return `exc${wd + 1}${wk === 5 ? 'v' : ''}`;
    return `adv${wk}`;
  }
  const E = easter(y), days = Math.round((t - E) / DAY);
  if (days < -63 && wd === 0 && Math.round((t - sundayFrom(utc(y, 1, 7))) / (7 * DAY)) === 1) return 'jesu';
  const fri = [-37, -30, -23, -16, -9].indexOf(days); // the Litanies after Terce differ: week IV repeats week I's
  if (fri >= 0) return ['lentfri', 'lentfri2', 'lentfri3', 'lentfri', 'lentfri5'][fri];
  if (days >= -6 && days <= -3) return `hebd${days + 8}`;
  if (days === -2) return 'parasc';
  if (days === -1) return 'sabb';
  if (days === 39) return 'asc';
  if (days >= 43 && days <= 45) return `rog${days - 42}`; // the Litanies after the Ascension: only the Litanies after Terce
  if (days >= 0 && days < 49 && !(days >= 43 && days <= 45)) return 'pasch';
  if (days >= 49 && days <= 55) return 'pent'; // and through its octave: "ut in die Pentec." (p. 293)
  if (days === 60) return 'corp';
  if (days === 68) return 'cor';
  if (t === sundayFrom(utc(y, 10, 1)) + 14 * DAY) return 'ded';
  return null;
}
const roman = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII'][n] ?? String(n);

/**
 * The Mass of an ISO date (YYYY-MM-DD): { id, from, note: [English lines], missing: Latin name of a Mass not on this site }.
 * id is null when the day's Mass is not on this site, or when no Mass is said (Fridays of Lent).
 */
export function ambrosianMass(iso) {
  const [y, m, d] = iso.split('-').map(Number), t = utc(y, m, d);
  const s = seasonOf(t), sa = saintOf(t), note = [];
  const commem = (names) => names.length && note.push(`Commemoration: ${names.join('; ').replace(/\.$/, '')}.`);
  if (sa.moved) note.push(`${mmdd(t) === '0319' ? 'St Joseph' : 'The Annunciation'} is moved this year to ${sa.moved} (Missal 1954).`);
  if (s.lentFriday) {
    if (sa.id && sa.rank >= 3 && !s.holyWeek) { commem(sa.rest); return { id: sa.id, from: sa.from, note }; }
    const lost = sa.name && sa.rank >= 0 && !s.holyWeek ? [`${sa.name} falls on this Friday and is not kept today (check: moved to another day?).`] : [];
    return { id: null, note: ['On the Fridays of Lent no Mass is said in the Ambrosian rite.', ...lost] };
  }
  // The calendar decides from Christmas Eve to the octave of the Epiphany; the days of the octaves take the octave's Mass.
  if (s.fixed) {
    commem(sa.rest);
    const md = mmdd(t), x = AMB_DAYS[md];
    if (x) return { id: Array.isArray(x) ? x[0] : x, from: Array.isArray(x) ? x[1] : 0, note };
    if (md === '1230') return { id: 'amb-16', from: 0, note };
    if (md >= '0108' && md <= '0113') return { id: 'amb-21-1', from: 0, note: [...note, 'A day in the octave of the Epiphany (check).'] };
    return { id: null, missing: sa.name, note };
  }
  let useSaint = false;
  if (sa.name) {
    if (s.holyWeek || (s.priv && s.id && /amb-(6[3-9]|7[0-2]|8[0-2]|83|84)$/.test(s.id))) useSaint = false;
    else if (s.priv) useSaint = sa.rank >= 3;
    else if (s.sunday) useSaint = sa.rank >= 3;
    else useSaint = true;
    if (!useSaint && sa.rank >= 0 && s.xmasSun) note.push(`Commemoration: ${sa.name} (check: or moved to another day).`);
    else if (!useSaint && sa.rank >= 0) note.push(s.sunday && !s.priv
      ? `${sa.name} falls on this Sunday: the feast is moved to Monday (check).`
      : `${sa.name} is not kept today because of the day's privilege (check).`);
  }
  // A feast moved from Sunday to Monday (§ 2), if the Monday is free.
  if (!useSaint && !s.priv && !s.sunday && new Date(t).getUTCDay() === 1 && (!sa.name || sa.rank <= 0)) {
    const prev = saintOf(t - DAY), ps = seasonOf(t - DAY);
    if (prev.id && prev.rank >= 0 && prev.rank < 3 && !ps.priv) {
      note.push(`${prev.name}, moved from Sunday (check).`);
      if (sa.name) note.push(`Commemoration: ${sa.name}.`);
      commem(sa.rest);
      return { id: prev.id, from: prev.from, note };
    }
  }
  if (useSaint) {
    if (s.sunday) note.push('Commemoration of the Sunday.');
    commem(sa.rest);
    return sa.id ? { id: sa.id, from: sa.from, note } : { id: null, missing: sa.name, note };
  }
  commem(sa.rest);
  // A free weekday that is the vigil of a feast has the vigil's Mass (check: the order against a feast moved from Sunday).
  const vig = VIGIL_MASS[mmdd(t)];
  if (vig && s.feria && !sa.name) {
    note.push('The vigil of the next day’s feast (check).');
    return { id: vig, from: 0, note };
  }
  if (s.saturdayBVM && s.feria && !sa.name) {
    note.push('On Saturdays of a common feria the Mass is of Our Lady (§ 4).');
    return { id: 'amb-342', from: 0, note };
  }
  if (s.feria && s.id) note.push('A feria: the Mass of the Sunday before is said (check the ferial lessons of the season).');
  if (s.alt) note.push('The book gives a second Mass for this day: choose it in the Part menu.');
  if (s.check) note.push('Check.');
  return s.id ? { id: s.id, from: 0, note } : { id: null, missing: s.name ?? null, note };
}
