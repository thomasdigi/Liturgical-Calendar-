// The computus of a year (Year page), as the Roman Martyrology and Breviary give it: dominical
// letter, golden number, epact, letter of the Martyrology, paschal full moon, solar cycle and
// Roman indiction (Gregorian calendar).
const ROMAN = ['*', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx', 'xxi', 'xxii', 'xxiii', 'xxiv', 'xxv', 'xxvi', 'xxvii', 'xxviii', 'xxix'];
// The Martyrology's letter for each epact (*, i … xxix).
const MARTYROLOGY = ['P', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'k', 'l', 'm', 'n', 'p', 'q', 'r', 's', 't', 'u', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'M', 'N'];

const leap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

export function computus(year) {
  const golden = (year % 19) + 1;
  // The epact (Lilius and Clavius; as in Knuth's Easter algorithm): xxv counts as xxvi when the
  // golden number is above xi, so that two new moons never fall on the same day in a cycle.
  const c = Math.floor(year / 100) + 1;
  const x = Math.floor((3 * c) / 4) - 12;
  const z = Math.floor((8 * c + 5) / 25) - 5;
  let e = (11 * golden + 20 + z - x) % 30;
  const epact = e; // as printed (xxv stays xxv)
  if ((e === 25 && golden > 11) || e === 24) e++;
  // The paschal full moon: the fourteenth day of the paschal moon.
  let n = 44 - e;
  if (n < 21) n += 30;
  const pfm = n > 31 ? `${year}-04-${String(n - 31).padStart(2, '0')}` : `${year}-03-${String(n).padStart(2, '0')}`;
  // The dominical letter: A for 1 January, B for the 2nd… the letter of the first Sunday;
  // in a leap year a second letter (the one before it) from 25 February.
  const jan1 = new Date(Date.UTC(year, 0, 1)).getUTCDay(); // 0 = Sunday
  const first = (7 - jan1) % 7; // days from 1 January to the first Sunday
  const letter = 'ABCDEFG'[first];
  const dominical = leap(year) ? letter + 'GABCDEF'[first] : letter;
  return {
    dominical,
    golden,
    epact: ROMAN[epact] ?? String(epact),
    martyrology: MARTYROLOGY[e % 30],
    paschalFullMoon: pfm,
    solarCycle: ((year + 8) % 28) + 1,
    indiction: ((year + 2) % 15) + 1,
  };
}
