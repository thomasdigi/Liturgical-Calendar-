// The Ambrosian Office of a date (for now Vespers): Christmas Eve and Christmas Day, the Saturday before the
// first Sunday of Advent, and the Sundays and weekdays of Advent have their own Vespers (Liber Vesperalis,
// 1939), with the ferias "de Exceptato" before Christmas; other days the weekday Vespers of the psalter.
// Advent begins on the Sunday after St Martin and has six Sundays.
// From Christmas to the Purification the season's own Vespers (pp. 99–180): the saints of the octave, the
// Circumcision, the Holy Name, the Epiphany and its octave, the Sundays after the Epiphany, the Holy Family and
// the Purification. A feast's First Vespers are said on the evening before it.
// The Office of the other saints is not here yet: on a saint's day the note says so.
import { easter } from './ambrosian-day.js';

const DAY = 864e5;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
const sundayFrom = (t) => t + ((7 - new Date(t).getUTCDay()) % 7) * DAY;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

/** Vespers of an ISO date: { id, note: [English lines] }. has(id) says whether a part is on the site. */
export function ambrosianVespers(iso, has = () => true) {
  const [y, m, d] = iso.split('-').map(Number), t = utc(y, m, d), wd = new Date(t).getUTCDay();
  const md = iso.slice(5), weekday = `vesp-${wd}`;
  const feast = { '12-24': 'vesp-nat1', '12-25': 'vesp-nat2' }[md];
  if (feast && has(feast)) return { id: feast, note: NOTES[feast] ?? [] };
  const adv1 = sundayFrom(utc(y, 11, 12)), s6 = adv1 + 35 * DAY; // Sunday VI is 17-23 December
  // The ferias "de Exceptato" are said in week VI, or in week V when Christmas falls on a Tuesday or Wednesday (p. 85).
  const xmas = new Date(utc(y, 12, 25)).getUTCDay(), excWeek = xmas === 2 || xmas === 3 ? 5 : 6;
  const exc = (w) => (w === 6 ? 'vesp-exc-sab' : `vesp-exc-f${w}`);
  let id = null, name = '';
  if (t === adv1 - DAY) { id = 'vesp-adv1-sab'; name = 'Sabbato I Adventus'; }
  else if (t >= adv1 && md < '12-24') {
    const wk = Math.floor((t - wd * DAY - adv1) / (7 * DAY)) + 1;
    if (wd === 0) { id = `vesp-adv${wk}-dom`; name = `Dominica ${ROMAN[wk]} Adventus`; }
    else if (wk === excWeek) { id = exc(wd); name = 'the ferias de Exceptato'; }
    else if (wk === 6) { id = 'vesp-exc-f1b'; name = 'Feria II post Dominicam VI'; } // Christmas on the Wednesday
    else { id = `vesp-adv${wk}-f${wd}`; name = `week ${ROMAN[wk]} of Advent`; }
  }
  if (!id) [id, name] = christmasTide(t, md, wd, y);
  if (id && has(id)) return { id, note: NOTES[id] ?? [] };
  return { id: weekday, note: name ? [`The proper Vespers of ${name} are not here yet: these are the weekday Vespers of the psalter.`] : [] };
}

// Notes shown above some Offices when the date chooses them.
const NOTES = {
  'vesp-nat2': ['After these Vespers the Vespers of St Stephen follow (in the Part menu).'],
  'vesp-natfer': ['Only the proper parts are given; the rest is from the weekday Vespers of the psalter.'],
};

/** The Vespers of an evening from St Stephen's eve (25 Dec) to the Purification (2 Feb): [id, Latin name] or [null, ''].
 *  Sundays keep their own Vespers on the Sunday evening; a feast's First Vespers are said on the evening before. */
function christmasTide(t, md, wd, y) {
  const SAINTS = { '12-26': 'vesp-s1227', '12-27': 'vesp-s1228', '12-28': 'vesp-s1229', '12-29': 'vesp-s1230',
    '12-30': 'vesp-s1231', '12-31': 'vesp-s0101', '01-01': 'vesp-s0102a', '01-02': 'vesp-s0102',
    '01-05': 'vesp-s0106a', '01-06': 'vesp-s0106', '01-07': 'vesp-s0107' };
  if (md === '12-25') return ['vesp-nat2', ''];
  if (SAINTS[md]) return [SAINTS[md], ''];
  if (md >= '12-24' || md > '02-22') return [null, '']; // Septuagesima is at the latest on 22 February
  const sept = easter(y) - 63 * DAY; // Septuagesima Sunday
  // The Purification: First Vespers on 1 February; moved to the Monday when 2 February is the Sunday of
  // Septuagesima, Sexagesima or Quinquagesima (p. 177).
  const purif = utc(y, 2, 2), moved = new Date(purif).getUTCDay() === 0 && purif >= sept ? purif + DAY : purif;
  if (t === moved - DAY) return ['vesp-s0202a', ''];
  if (t === moved) return ['vesp-s0202', ''];
  if (t >= sept) return [null, ''];
  if (md === '01-03' || md === '01-04') return [wd === 0 ? 'vesp-natdom' : 'vesp-natfer', ''];
  if (md <= '01-13') {
    if (wd === 0) return ['vesp-epi1', ''];
    if (md === '01-12' && wd !== 6) return ['vesp-epi6', ''];
    return ['vesp-epioct', ''];
  }
  // The Sundays after the Epiphany: the sixth is always said on the Sunday before Septuagesima (p. 175).
  const sun1 = sundayFrom(utc(y, 1, 7)), n = Math.round((t - wd * DAY - sun1) / (7 * DAY)) + 1;
  // The Holy Family: the Monday after the third Sunday, with First Vespers on the Sunday evening (check).
  const fam = sun1 + 15 * DAY;
  if (fam < sept && (t === fam || t === fam - DAY)) return ['vesp-sfam', ''];
  if (wd !== 0) return [null, ''];
  if (t === sept - 7 * DAY) return ['vesp-epi6s', 'Dominica VI post Epiphaniam'];
  return n <= 5 ? [`vesp-epi${n}`, `Dominica ${ROMAN[n]} post Epiphaniam`] : [null, ''];
}
