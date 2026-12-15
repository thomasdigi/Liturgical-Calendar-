// The Ambrosian Office of a date (for now Vespers): Christmas Eve and Christmas Day, the Saturday before the
// first Sunday of Advent, and the Sundays and weekdays of Advent have their own Vespers (Liber Vesperalis,
// 1939); other days the weekday Vespers of the psalter. Advent begins on the Sunday after St Martin.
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
  const adv1 = sundayFrom(utc(y, 11, 12));
  let id = null, name = '';
  if (t === adv1 - DAY) { id = 'vesp-adv1-sab'; name = 'Sabbato I Adventus'; }
  else if (t >= adv1 && md < '12-24') {
    const wk = Math.floor((t - wd * DAY - adv1) / (7 * DAY)) + 1;
    if (md >= '12-17' && wd !== 0) name = 'the ferias de Exceptato';
    else { id = wd === 0 ? `vesp-adv${wk}-dom` : `vesp-adv${wk}-f${wd}`; name = wd === 0 ? `Dominica ${ROMAN[wk]} Adventus` : `week ${ROMAN[wk]} of Advent`; }
  }
  if (id && has(id)) return { id, note: [] };
  return { id: weekday, note: name ? [`The proper Vespers of ${name} are not here yet: these are the weekday Vespers of the psalter.`] : [] };
}
