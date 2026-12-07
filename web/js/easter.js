// Easter and the start of Advent (Gregorian): the dates the moveable feasts hang on.
// No other imports, so it can be used anywhere (and in the tests).
const DAY = 86_400_000;
const utc = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const add = (isoDate, n) => new Date(utc(isoDate) + n * DAY).toISOString().slice(0, 10);

/** Easter Sunday (Gregorian). */
export function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** First Sunday of Advent: the fourth Sunday before Christmas. */
export function adventStart(year) {
  const christmas = `${year}-12-25`;
  const wd = new Date(utc(christmas)).getUTCDay();
  return add(christmas, -(wd === 0 ? 7 : wd) - 21);
}

/** The season of `date` in which a votive Mass changes: '' (none), 'sept' (Septuagesima to Easter:
 * a Tract, no Alleluia) or 'pasc' (Eastertide, to the Saturday after Pentecost). */
export function votiveSeason(date) {
  const e = easter(+date.slice(0, 4));
  if (date >= add(e, -63) && date < e) return 'sept';
  if (date >= e && date <= add(e, 55)) return 'pasc';
  return '';
}
