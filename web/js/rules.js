// Rules of the day (Sacristan page): which Masses may be said (funeral, anniversary and daily
// Masses for the dead, the nuptial Mass) and notices such as the closing of the solemnization of
// marriage. The 1960 rubrics (Code of Rubrics, nn. 379–381, 406–423) and the 1917 Code (can. 1108);
// for the 1962 version only. A summary of the general rules: particular law and the bishop's
// permissions are not taken into account.
import { adventStart, easter } from './easter.js';

const add = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const weekday = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();

/** The ten holy days of obligation of the universal Church. */
function holyDay(d) {
  const y = +d.slice(0, 4);
  const e = easter(y);
  return ['01-01', '01-06', '03-19', '06-29', '08-15', '11-01', '12-08', '12-25'].includes(d.slice(5)) || d === add(e, 39) || d === add(e, 60);
}

/** Sundays of the I class: of Advent, of Lent and Passiontide, Easter, Low Sunday, Pentecost. */
function firstClassSunday(d) {
  if (weekday(d) !== 0) return false;
  const y = +d.slice(0, 4);
  const e = easter(y);
  const adv = adventStart(y);
  return (d >= adv && d < `${y}-12-25`) || (d >= add(e, -42) && d <= add(e, 7)) || d === add(e, 49);
}

/** Holy Thursday, Good Friday, Holy Saturday. */
function triduum(d) {
  const e = easter(+d.slice(0, 4));
  return d >= add(e, -3) && d < e;
}

/** Closed time for the solemnization of marriage: Advent I to Christmas, Ash Wednesday to Easter (can. 1108). */
function closedTime(d) {
  const y = +d.slice(0, 4);
  const e = easter(y);
  return (d >= adventStart(y) && d <= `${y}-12-25`) || (d >= add(e, -46) && d <= e);
}

const funeralForbidden = (d) => holyDay(d) || firstClassSunday(d) || triduum(d);

/** The class of the day, from DO's rank ("Duplex I. classis", "III. classis", "Feria"…). */
function dayClass(rank) {
  const r = (rank || '').toLowerCase();
  if (/\bi\. classis/.test(r)) return 1;
  if (/\bii\. classis/.test(r)) return 2;
  if (/\biii\. classis/.test(r)) return 3;
  return 4;
}

/**
 * The rules for `date` (rank: the Mass's rank). Each: { name, ok: true|false|'note', note }.
 * Notices: texts. Returns null outside the 1962 version.
 */
export function rulesOfDay(date, rank, version, title = '') {
  if (version !== '1962') return null;
  const cls = dayClass(rank);
  // A feria: so named in the rank (older books) or the title ("Feria V infra Hebdomadam…", "Die Duodecima Januarii").
  const feria = /feria/i.test(rank) || /^\s*(feria|die |sabbato infra|in feria)/i.test(title);
  const sunday = weekday(date) === 0;
  const tomorrow = add(date, 1);
  const masses = [
    { name: 'Funeral Mass', ok: !funeralForbidden(date), note: funeralForbidden(date) ? 'Not on Sundays of the I class, holy days of obligation and the Sacred Triduum.' : '' },
    { name: 'Anniversary Mass for the dead', ok: cls >= 3 && !sunday, note: cls >= 3 && !sunday ? 'III or IV class day.' : 'Only on days of the III or IV class.' },
    { name: 'Daily Mass for the dead', ok: cls === 4 && feria, note: cls === 4 && feria ? 'Feria of the IV class.' : 'Only on ferias of the IV class.' },
    {
      name: 'Nuptial Mass',
      ok: !sunday && !holyDay(date) && cls >= 2 && !triduum(date) && !closedTime(date),
      note: closedTime(date) ? 'Closed time: no solemn nuptial blessing without the bishop’s permission.'
        : sunday || holyDay(date) || cls === 1 ? 'Not on Sundays, holy days of obligation and I class days.' : '',
    },
  ];
  const notices = [];
  const y = +date.slice(0, 4);
  const e = easter(y);
  if (tomorrow === adventStart(y)) notices.push('This evening the time for the solemnization of marriage closes (until Christmas Day inclusive).');
  if (date === `${y}-12-26`) notices.push('The time for the solemnization of marriage opens again today.');
  if (tomorrow === add(e, -46)) notices.push('Tomorrow, Ash Wednesday, the time for the solemnization of marriage closes (until Easter Sunday inclusive).');
  if (date === add(e, 1)) notices.push('The time for the solemnization of marriage opens again today.');
  if (funeralForbidden(tomorrow) && !funeralForbidden(date)) notices.push('Tomorrow, no funeral Mass.');
  return { masses, notices };
}
