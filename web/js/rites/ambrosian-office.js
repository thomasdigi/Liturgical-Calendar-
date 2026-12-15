// The Ambrosian Office of a date (for now Vespers): Christmas Eve and Christmas Day, the Saturday before the
// first Sunday of Advent, and the Sundays and weekdays of Advent have their own Vespers (Liber Vesperalis,
// 1939), with the ferias "de Exceptato" before Christmas; other days the weekday Vespers of the psalter.
// Advent begins on the Sunday after St Martin and has six Sundays.
// The Office of the saints is not here yet: on a saint's day the note says so.
const DAY = 864e5;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
const sundayFrom = (t) => t + ((7 - new Date(t).getUTCDay()) % 7) * DAY;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI'];

/** Vespers of an ISO date: { id, note: [English lines] }. has(id) says whether a part is on the site. */
export function ambrosianVespers(iso, has = () => true) {
  const [y, m, d] = iso.split('-').map(Number), t = utc(y, m, d), wd = new Date(t).getUTCDay();
  const md = iso.slice(5), weekday = `vesp-${wd}`;
  const feast = { '12-24': 'vesp-nat1', '12-25': 'vesp-nat2' }[md];
  if (feast && has(feast)) return { id: feast, note: [] };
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
  if (id && has(id)) return { id, note: [] };
  return { id: weekday, note: name ? [`The proper Vespers of ${name} are not here yet: these are the weekday Vespers of the psalter.`] : [] };
}
