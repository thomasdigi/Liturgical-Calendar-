// Rules of the day (Sacristan page): which Masses may be said today (votive Masses, Masses for the
// dead, the nuptial Mass) and notices, each with its number in the 1960 rubrics, so it can be
// checked. For the 1962 version only.
//
// Checked against the official text: Rubricae generales Missalis Romani, AAS 52 (1960) 593–740
// (nn. 328, 341, 378–381, 384, 387, 393, 406–407, 411, 416, 422–423), the Table of liturgical days
// (Rubricae generales, n. 91) and nn. 72, 80, 87, 96 b; and the 1917 Code, can. 1108 (closed time).
// The general rules only: local feasts (titular, dedication, patrons), exposition of the Blessed
// Sacrament, the conventual Mass and the bishop's permissions are not taken into account.
import { adventStart, easter } from './easter.js';

const add = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const weekday = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();

/** All Souls: 2 November, or Monday 3 November when the 2nd is a Sunday (n. 96 b). */
function allSouls(y) {
  const d = `${y}-11-02`;
  return weekday(d) === 0 ? `${y}-11-03` : d;
}

/** Christ the King: the last Sunday of October. */
function christTheKing(y) {
  let d = `${y}-10-31`;
  while (weekday(d) !== 0) d = add(d, -1);
  return d;
}

/**
 * The days at the top of the Table of liturgical days (n. 91), nos. 1–8, or 0.
 * 1 Christmas, Easter, Pentecost · 2 the Sacred Triduum · 3 Epiphany, Ascension, Trinity, Corpus
 * Christi, Sacred Heart, Christ the King · 4 Immaculate Conception, Assumption · 5 Christmas Eve,
 * the Octave Day of Christmas · 6 Sundays of Advent, Lent and Passiontide, Low Sunday ·
 * 7 Ash Wednesday, Monday to Wednesday of Holy Week · 8 All Souls.
 */
function tableNo(d) {
  const y = +d.slice(0, 4);
  const md = d.slice(5);
  const e = easter(y);
  if (md === '12-25' || d === e || d === add(e, 49)) return 1;
  if (d >= add(e, -3) && d < e) return 2;
  if (md === '01-06' || [39, 56, 60, 68].some((n) => d === add(e, n)) || d === christTheKing(y)) return 3;
  if (md === '12-08' || md === '08-15') return 4;
  if (md === '12-24' || md === '01-01') return 5;
  if (weekday(d) === 0 && ((d >= adventStart(y) && md < '12-25') || (d >= add(e, -42) && d < e) || d === add(e, 7))) return 6;
  if (d === add(e, -46) || (d >= add(e, -6) && d <= add(e, -4))) return 7;
  if (d === allSouls(y)) return 8;
  return 0;
}

/** Holy days of obligation of the universal Church that are not among nos. 1–6 (n. 406 b). */
const otherHolyDay = (d) => ['03-19', '06-29', '11-01'].includes(d.slice(5));

/** Christmastide: 25 December to 13 January (n. 72). */
const christmastide = (d) => d.slice(5) >= '12-25' || d.slice(5) <= '01-13';

/** Closed time for the solemn nuptial blessing: Advent I to Christmas, Ash Wednesday to Easter (can. 1108). */
function closedTime(d) {
  const y = +d.slice(0, 4);
  const e = easter(y);
  return (d >= adventStart(y) && d <= `${y}-12-25`) || (d >= add(e, -46) && d <= e);
}

/** The Rogation days: 25 April (moved to Tuesday from Easter Sunday or Monday, n. 80), and Monday to Wednesday before the Ascension (n. 87). */
function rogation(d) {
  const y = +d.slice(0, 4);
  const e = easter(y);
  let major = `${y}-04-25`;
  if (major === e || major === add(e, 1)) major = add(e, 2);
  return d === major || (d >= add(e, 36) && d <= add(e, 38));
}

/** The class of the day, from DO's rank ("I. classis", "III. classis", "Feria"…). */
function dayClass(rank) {
  const r = (rank || '').toLowerCase();
  if (/\bi\. classis/.test(r)) return 1;
  if (/\bii\. classis/.test(r)) return 2;
  if (/\biii\. classis/.test(r)) return 3;
  return 4;
}

/**
 * The rules for `date` (rank and title: of the day's Mass). Returns null outside the 1962 version.
 *  masses: [{ name, ok: true | false | 'check', note (a text or a list of texts), n }] (n: the rubric's number)
 *  votive: { text, n }: which votive Masses the day allows
 *  notices: [{ text, n }]
 */
export function rulesOfDay(date, rank, version, title = '') {
  if (version !== '1962') return null;
  const cls = dayClass(rank);
  const top = tableNo(date);
  const sunday = weekday(date) === 0;
  // A feria: so named in the rank or in the title ("Feria V infra Hebdomadam…", "Die Duodecima Januarii").
  const feria = /feria/i.test(rank) || /^\s*(feria|die |sabbato infra|in feria)/i.test(title);
  const y = +date.slice(0, 4);

  const funeral = top >= 1 && top <= 6
    ? { ok: false, note: 'Not on this day (n. 406 a).' }
    : otherHolyDay(date)
      ? { ok: 'check', note: 'Not where today is a holy day of obligation (n. 406 b).' }
      : { ok: true, note: '' };
  const blessingNever = top === 2 || top === 8;
  const nuptial = blessingNever
    ? { ok: false, note: 'Neither the nuptial Mass nor the nuptial blessing today (n. 381 d).' }
    : cls === 1 || sunday
      ? { ok: false, note: ['The Mass of the day is said, with the collect of the nuptial Mass; the nuptial blessing is given in it (nn. 379–380).', closedTime(date) ? 'In the closed time, only with the bishop’s permission (can. 1108).' : ''] }
      : closedTime(date)
        ? { ok: 'check', note: 'Closed time: only if the bishop permits the solemn nuptial blessing (n. 378; 1917 Code, can. 1108).' }
        : { ok: true, note: '' };

  const masses = [
    { name: 'Funeral Mass', ...funeral, n: '406' },
    {
      name: 'Mass on the day of death or burial',
      ok: cls >= 2 && !sunday,
      note: cls >= 2 && !sunday ? '' : 'Not on Sundays or I class days (n. 411 b).',
      n: '411',
    },
    {
      name: 'Anniversary Mass for the dead; 3rd, 7th and 30th day',
      ok: cls >= 3,
      note: cls >= 3 ? '' : 'Not on I and II class days; it may be moved to the next free day (nn. 416, 417, 419).',
      n: '416',
    },
    {
      name: 'Daily Mass for the dead',
      ok: cls === 4 && feria && !christmastide(date),
      note: cls === 4 && feria && !christmastide(date) ? '' : 'Only on ferias of the IV class outside Christmastide (n. 423).',
      n: '423',
    },
    { name: 'Nuptial Mass', ...nuptial, n: '341, 378' },
  ];

  const votive = top
    ? { text: 'No votive Masses today, except the Mass at the consecration of a church.', n: '328, 332' }
    : cls === 1 ? { text: 'Only votive Masses of the I class: the consecration of a church, a Eucharistic congress, an extraordinary celebration.', n: '328–329' }
    : cls === 2 ? { text: 'Only votive Masses of the I and II class: special occasions, such as a nuptial Mass or a grave public need by the bishop’s order.', n: '341–342' }
    : cls === 3 ? { text: 'Votive Masses of the I, II and III class, such as the Sacred Heart on the first Friday where there are devotions; not votive Masses of devotion.', n: '384–385' }
    : { text: 'Any votive Mass, also of devotion, for a just cause.', n: '387–388' };

  const notices = [];
  const tomorrow = add(date, 1);
  const e = easter(y);
  if (tomorrow === adventStart(y)) notices.push({ text: 'Tomorrow the closed time begins: until Christmas Day, the solemn nuptial blessing only with the bishop’s permission.', n: 'can. 1108' });
  if (tomorrow === add(e, -46)) notices.push({ text: 'Tomorrow, Ash Wednesday, the closed time begins: until Easter Sunday, the solemn nuptial blessing only with the bishop’s permission.', n: 'can. 1108' });
  if (date === `${y}-12-26` || date === add(e, 1)) notices.push({ text: 'The closed time for the nuptial blessing ended yesterday.', n: 'can. 1108' });
  if (tableNo(tomorrow) >= 1 && tableNo(tomorrow) <= 6 && funeral.ok === true) notices.push({ text: 'Tomorrow, no funeral Mass.', n: '406' });
  if (rogation(date)) notices.push({ text: 'Rogation day: where there is a procession or supplications, the Rogation Mass is said after them; elsewhere, the Mass of the day.', n: '346; 80–89', appendix: 'litaniae', link: 'The Litany of the Saints' });
  const souls = allSouls(y);
  if (date > souls && date <= add(souls, 7) && cls >= 3) notices.push({ text: 'Within eight days of All Souls: any Mass applied for the dead may be a Requiem (the daily Mass).', n: '422' });
  return { masses, votive, notices };
}
