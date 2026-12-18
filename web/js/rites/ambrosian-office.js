// The Ambrosian Office of a date (for now Vespers): Christmas Eve and Christmas Day, the Saturday before the
// first Sunday of Advent, and the Sundays and weekdays of Advent have their own Vespers (Liber Vesperalis,
// 1939), with the ferias "de Exceptato" before Christmas; other days the weekday Vespers of the psalter.
// Advent begins on the Sunday after St Martin and has six Sundays.
// From Christmas to the Purification the season's own Vespers (pp. 99–180): the saints of the octave, the
// Circumcision, the Holy Name, the Epiphany and its octave, the Sundays after the Epiphany, the Holy Family and
// the Purification. A feast's First Vespers are said on the evening before it.
// From Septuagesima to Good Friday (pp. 180–284): the Sundays before Lent, the Sundays and weekdays of the
// five weeks of Lent, Holy Week, and the Annunciation (25 March) with its moves.
// From Holy Saturday to Advent (pp. 287–439): Easter and its octave, the weeks after Easter, the Ascension and
// the Litanies, Pentecost and its octave, Trinity, Corpus Christi, the Sacred Heart, the Sundays after Pentecost,
// after the Beheading of St John and in October, the Dedication of the Cathedral, Christ the King, and the feasts
// of the Lord in this part of the book (Holy Cross, Visitation, Transfiguration, Exaltation of the Cross).
// The other saints (Kalendarium Ambrosianum, ambrosian-kal.js) take their Common (pp. 443–500) on a weekday with no
// Vespers of its own: the Common is chosen from the saint's title, and their proper parts are not here yet.
import { easter, ambrosianMass } from './ambrosian-day.js';
import { AMB_DAYS } from './ambrosian-days.js';
import { KALENDAR_AMB_1954 } from './ambrosian-kal.js';

const DAY = 864e5;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
const sundayFrom = (t) => t + ((7 - new Date(t).getUTCDay()) % 7) * DAY;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];

/** Vespers of an ISO date: { id, note: [English lines], orat?: MMDD of the saint whose prayers are said, comm?: the
 *  saint commemorated { key, title, common } }. has(id) says whether a part is on the site. */
export function ambrosianVespers(iso, has = () => true) {
  const [y, m, d] = iso.split('-').map(Number), t = utc(y, m, d), wd = new Date(t).getUTCDay();
  const md = iso.slice(5), weekday = `vesp-${wd}`;
  const feast = { '12-24': 'vesp-nat1', '12-25': 'vesp-nat2' }[md];
  if (feast && has(feast)) return { id: feast, note: NOTES[feast] ?? [] };
  // The saints' own Vespers (Proper of the Saints): on the feast, even on a Sunday; First Vespers on the eve, unless
  // the eve is a Sunday (the Sunday keeps its Vespers: check).
  // St Joseph (19 March): moved to the Monday after Low Sunday when it falls in Holy Week (p. 591); on a Sunday of
  // Lent, to the Monday, like the Annunciation (check). First Vespers on the evening before, unless that is a Sunday.
  const jos = josephDay(y);
  if (t === jos && has('vesp-s0319')) return { id: 'vesp-s0319', note: [] };
  if (t === jos - DAY && wd !== 0 && jos !== easter(y) + 9 * DAY && has('vesp-s0319a')) return { id: 'vesp-s0319a', note: [] };
  const own = SAINTS_OWN[md];
  if (own && has(own[0]) && !(own[1] === 'eve' && wd === 0)) return { id: own[0], note: NOTES[own[0]] ?? [] };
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
  let extra = [];
  if (!id) [id, name] = christmasTide(t, md, wd, y);
  if (!id) [id, name, extra = []] = lentTide(t, wd, y);
  if (!id && t < adv1 - DAY) [id, name, extra = []] = summerTide(t, md, wd, y);
  // A saint kept with some solemnity (Sol., Privil.) takes the place of a weekday of Advent (not the ferias de
  // Exceptato) or of Eastertide, Saturdays apart (check).
  if (id && wd !== 6 && /^vesp-(adv\d-f|pa1-f)/.test(id)) { const c = saintCommon(t, has, true); if (c) return c; }
  if (id && has(id)) return { id, note: [...extra, ...(NOTES[id] ?? [])] };
  if (!id) { const c = saintCommon(t, has); if (c) return c; }
  return { id: weekday, note: name ? [`The proper Vespers of ${name} are not here yet: these are the weekday Vespers of the psalter.`] : [] };
}

/** The evenings with Vespers from the Proper of the Saints: MM-DD → [id, 'eve' (First Vespers) or 'day']. */
const SAINTS_OWN = {
  '06-23': ['vesp-s0624a', 'eve'], '06-24': ['vesp-s0624', 'day'],
  '06-28': ['vesp-s0629a', 'eve'], '06-29': ['vesp-s0629', 'day'],
  '08-14': ['vesp-s0815a', 'eve'], '08-15': ['vesp-s0815', 'day'],
  '09-07': ['vesp-s0908a', 'eve'], '09-08': ['vesp-s0908', 'day'],
  '10-31': ['vesp-s1101a', 'eve'], '11-01': ['vesp-s1101', 'day'], '11-03': ['vesp-s1104a', 'eve'], '11-04': ['vesp-s1104', 'day'],
  '12-06': ['vesp-s1207a', 'eve'], '12-07': ['vesp-s1207', 'day'], '12-08': ['vesp-s1208', 'day'],
};

// Notes shown above some Offices when the date chooses them.
const NOTES = {
  'vesp-s1101': ['After these Vespers the Vespers of the Dead follow (in the Part menu).'],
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

/** The Vespers of an evening from Septuagesima to Holy Saturday: [id, Latin name, extra notes] or [null, ''].
 *  Lent begins on its first Sunday (there is no Ash Wednesday); the weekdays before it take the psalter. */
function lentTide(t, wd, y) {
  const E = easter(y), sept = E - 63 * DAY, q1 = E - 42 * DAY, palm = E - 7 * DAY;
  if (t < sept || t >= E) return [null, ''];
  // The Annunciation: moved to the Monday when it falls on a Sunday of Lent, and to the Monday after Low Sunday
  // when it falls in Holy Week or Easter week (p. 259). On a Sunday evening its First Vespers give way to the Sunday.
  let ann = utc(y, 3, 25);
  if (ann >= palm && ann <= E + 7 * DAY) ann = E + 8 * DAY;
  else if (new Date(ann).getUTCDay() === 0) ann += DAY;
  if (t === ann) return ['vesp-s0325', ''];
  if (t === ann - DAY && wd !== 0) return ['vesp-s0325', ''];
  const extra = t === ann - DAY ? [COMMEM_ANN] : [];
  if (t < q1) {
    const pre = { [sept]: ['vesp-sept', 'Dominica in Septuagesima'], [sept + 7 * DAY]: ['vesp-sexag', 'Dominica in Sexagesima'],
      [sept + 14 * DAY]: ['vesp-quinq', 'Dominica in Quinquagesima'], [q1 - DAY]: ['vesp-sab-quadr', 'Sabbato ante Quadragesimam'] }[t];
    return pre ? [...pre, extra] : [null, ''];
  }
  if (t === E - DAY) return ['vesp-pasch1', ''];
  if (t >= palm) return [wd === 0 ? 'vesp-hs-dom' : `vesp-hs-f${wd}`, 'Hebdomada Authentica'];
  const wk = Math.floor((t - wd * DAY - q1) / (7 * DAY)) + 1;
  const id = `vesp-q${wk}-${wd === 0 ? 'dom' : wd === 6 ? 'sab' : `f${wd}`}`;
  return [id, `week ${ROMAN[wk]} of Lent`, extra];
}

const COMMEM_ANN = 'The Annunciation falls tomorrow: these Vespers are of the Sunday, with a commemoration of the feast (the book gives no texts for it).';

/** The Vespers of an evening from Easter Day to the Friday before Advent: [id, Latin name, extra notes] or [null, ''].
 *  A weekday with no Office of its own takes the weekday Vespers of the psalter (null). */
function summerTide(t, md, wd, y) {
  const E = easter(y), n = Math.round((t - E) / DAY);
  if (n < 0) return [null, ''];
  const pa = () => [wd === 6 ? 'vesp-pa1-sab' : `vesp-pa1-f${wd}`, ''];
  // Easter week, Low Sunday and the week after it.
  if (n === 0) return ['vesp-pasch2', ''];
  if (n <= 5) return [`vesp-pasch-f${n}`, ''];
  if (n === 6) return ['vesp-pasch-sab', ''];
  if (n === 7) return ['vesp-albis', ''];
  // The Annunciation, when moved to the Monday after Low Sunday (p. 259).
  const ann = utc(y, 3, 25);
  if (n === 8 && ann >= E - 7 * DAY) return ['vesp-s0325', ''];
  // The Ascension (Thursday, 39 days after Easter), the Litanies on the three days after the following Sunday,
  // Pentecost and its octave, and Trinity Sunday.
  const fixed = {
    38: 'vesp-asc1', 39: 'vesp-asc2', 42: 'vesp-asc-dom', 43: 'vesp-lit1', 44: 'vesp-lit2', 45: 'vesp-lit3',
    48: 'vesp-pent1', 49: 'vesp-pent2', 50: 'vesp-pent-f1', 51: 'vesp-pent-f2', 52: 'vesp-pent-f1', 53: 'vesp-pent-f2',
    54: 'vesp-pent-f1', 55: 'vesp-pent-sab', 56: 'vesp-trin',
    // Corpus Christi (Thursday after Trinity) and its octave; the Sacred Heart on the Friday after the octave.
    59: 'vesp-corp1', 60: 'vesp-corp2', 61: 'vesp-corp2', 62: 'vesp-corp2', 64: 'vesp-corp2', 65: 'vesp-corp2',
    66: 'vesp-corp2', 67: 'vesp-cor1', 68: 'vesp-cor2' }[n];
  if (fixed) return [fixed, ''];
  // The feasts of the Lord with a fixed date: First Vespers on the evening before, unless that evening is a Sunday.
  const FEASTS = { '05-03': 'vesp-s0503-2', '07-02': 'vesp-s0702-2', '08-06': 'vesp-s0806-2', '09-14': 'vesp-s0914-2' };
  const next = new Date(t + DAY).toISOString().slice(5, 10);
  if (FEASTS[md]) return [FEASTS[md], ''];
  if (FEASTS[next] && wd !== 0) return [FEASTS[next].slice(0, -2), ''];
  if (n < 49) {
    // The Sundays after Easter; the weekdays repeat those of the week after Low Sunday (check).
    if (wd === 0) return n <= 35 ? [`vesp-pa${n / 7}-dom`, `Dominica ${ROMAN[n / 7]} post Pascha`] : [null, ''];
    return pa();
  }
  // The last Sundays of the year: October I and II, the Dedication of the Cathedral (third Sunday of October),
  // Christ the King (last Sunday of October), and the Sundays after the Dedication. A feast's First Vespers are
  // said on the Saturday evening.
  const oct1 = sundayFrom(utc(y, 10, 1)), ded = oct1 + 14 * DAY, rex = sundayFrom(utc(y, 10, 25));
  if (t === ded - DAY) return ['vesp-ded1', ''];
  if (t === ded) return ['vesp-ded2', ''];
  if (t === rex - DAY) return ['vesp-rex1', ''];
  if (t === rex) return ['vesp-rex2', ''];
  if (t === oct1 + DAY) return ['vesp-ros2', '']; // the Holy Rosary, on the Monday (p. 758)
  if (wd !== 0) return [null, ''];
  if (t > ded) { const k = (t - ded) / (7 * DAY); return [`vesp-pded${k}`, `Dominica ${ROMAN[k]} post Dedicationem`]; }
  if (t === oct1) return ['vesp-oct1', ''];
  if (t === oct1 + 7 * DAY) return ['vesp-oct2', ''];
  // The Sundays after the Beheading of St John (29 August), and before it the Sundays after Pentecost.
  const dec1 = sundayFrom(utc(y, 8, 30));
  if (t >= dec1) { const k = (t - dec1) / (7 * DAY) + 1; return [`vesp-dec${k}`, `Dominica ${ROMAN[k]} post Decollationem`]; }
  const k = (n - 49) / 7; // Trinity Sunday is the first
  return [`vesp-pp${k}`, `Dominica ${ROMAN[k]} post Pentecosten`];
}

/** The Common a saint's title points to ('apost', 'mart', …), or null: Our Lord, Our Lady, the Angels, vigils,
 *  octaves and the saints the Commons do not fit (St Mary Magdalene, St Joseph…) have none here. */
function commonOf(title) {
  if (/Annae Matris/.test(title)) return 'matr'; // St Anne and St Joachim: their titles name Our Lady, but the book
  if (/Joachim/.test(title)) return 'conf';        // gives them the Commons
  if (/Vigilia|Octav|Commem|B\. M\. V|Archang|Angel|Joannis Bapt|JOSEPH|Magdal|Ambrosii, Protasii/.test(title)) return null;
  if (/\bAp\.|Apost|\bEv\.|Evang/.test(title)) return /^Ss\./i.test(title) ? 'apostn' : 'apost';
  if (/Matron|Vid\.|Vidu|Reg\./.test(title)) return 'matr';
  if (/Virg/.test(title)) return 'virg';
  if (/Mm\.|Martyrum/.test(title) || (/^Ss\./.test(title) && /Mart/.test(title))) return 'martn';
  if (/Mart\.|Protom/.test(title)) return 'mart';
  if (/Conf|Doct|Abb/.test(title)) return /Episc|Papa|Pont/.test(title) ? 'pont' : /Sac\./.test(title) ? 'sac' : 'conf';
  return null;
}
const COMMON_NAMES = { apost: 'one Apostle', apostn: 'several Apostles', mart: 'one Martyr', martn: 'several Martyrs',
  pont: 'a Bishop and Confessor', sac: 'a Priest and Confessor', conf: 'one Confessor', virg: 'a Virgin and Martyr', matr: 'a holy woman' };
const saintOf = (t) => {
  const d = new Date(t), key = `${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
  const f = (KALENDAR_AMB_1954[key] ?? []).find(([, rank]) => !/Commem/.test(rank));
  return f ? { title: f[0], rank: f[1], common: commonOf(f[0]), key } : null;
};

/** The saints whose Vespers in the book have more of their own than prayers (antiphons, hymn…): MMDD → pages. */
const FULLER = {};

/** The weight of a saint's rank in the Kalendarium of 1954, for concurrence: a feast of the Lord or of the first
 *  class, the second class, a greater Solemnity, a Solemnity, then the rest (privileged or plain). */
const weight = (x) => (!x ? 0 : /Dom|I cl/.test(x.rank) && !/II cl/.test(x.rank) ? 5 : /Dom/.test(x.rank) ? 5 : /II cl/.test(x.rank) ? 4 : /maj/.test(x.rank) ? 3 : /Sol/.test(x.rank) ? 2 : 1);

/**
 * A weekday with no Vespers of its own: whose Vespers, today's saint's Second or tomorrow's First. The rule as the
 * Ambrosian Ordo of 1864 (Calendarium Ambrosianum, archive.org bub_gb_O2bG_m1eQb4C) applies it day by day, the
 * Liber Vesperalis giving none: a higher feast keeps its Second Vespers, with a commemoration of the morrow; else the
 * morrow's saint has First Vespers, with a commemoration of today's (two Solemnities in a row: the second; two plain
 * feasts in a row: "Vesp. de Ss. Mm. seq."); a feast of no rank has no First Vespers after a Solemnity, and no Second
 * Vespers of the Common: then the weekday's (checked against August, October and May 1864; check).
 * The weights: see weight() (my reading of the 1954 ranks).
 */
function saintCommon(t, has, ranked = false) {
  // A saint below the second class whose day the Mass gives to the season or the Sunday (the feast moved or left
  // out) has no Vespers that day either; the second class keeps its First Vespers on a Saturday (Ordo 1864, 18 June).
  const kept = (x, u) => x && (weight(x) >= 4 || keptAtMass(u, x.key)) ? x : null;
  const today = kept(saintOf(t), t), next = kept(saintOf(t + DAY), t + DAY);
  // A saint with Vespers of their own here (vesp-sMMDD: the book's own parts laid over the Common) takes them on
  // both evenings (or vesp-sMMDDa on the eve, where the book gives two); else the Common.
  const own = (x, n) => (!x ? '' : n === 1 && has(`vesp-s${x.key}a`) ? `vesp-s${x.key}a` : `vesp-s${x.key}`);
  const can = (x, n) => x && (has(own(x, n)) || (x.common && has(`vesp-c-${x.common}${n}`)));
  // Two feasts alike: where the book prints today's saint's own Second Vespers and no First Vespers of its own for the
  // morrow's (vesp-sMMDDa), today's are said (as St Mary Magdalene's before St Apollinaris).
  const tie = weight(next) === weight(today) && today && has(own(today, 2)) && !has(`vesp-s${next?.key}a`);
  const first = can(next, 1) && weight(next) >= weight(today) && !tie && (!ranked || next.rank);
  // A plain feast (no rank) has no Second Vespers of the Common: the evening is the weekday's (Ordo 1864: "Vesp. de Fer.").
  const second = can(today, 2) && (today.rank || has(own(today, 2)));
  const pick = first ? [next, 1, today] : second ? [today, 2, next] : can(next, 1) && (!ranked || next.rank) ? [next, 1, today] : null;
  if (!pick) return null;
  const [s, n, other] = pick, key = s.key, which = n === 1 ? 'First' : 'Second';
  const rule = ` ${other ? `With a commemoration of ${other.title} (its prayer is given before the Conclusion). ` : ''}(Whose Vespers: as the Ambrosian Ordo of 1864 has it: check.)`;
  const comm = other ? { key: other.key, title: other.title, common: other.common } : undefined;
  if (has(own(s, n))) return { id: own(s, n), orat: key, comm, note: [`${which} Vespers of ${s.title}.${rule}`] };
  const more = FULLER[key] ? ` The book gives more of this saint's own parts (${FULLER[key]}): they are not here yet.` : '';
  return { id: `vesp-c-${s.common}${n}`, orat: key, comm, note: [`${which} Vespers of ${s.title}, from the Common of ${COMMON_NAMES[s.common]}, with the saint's own prayers where the book gives them.${more}${rule}`] };
}

/** Whether the Mass of the date (time value u) is the calendar's Mass of the saint of MMDD key. */
function keptAtMass(u, key) {
  const want = AMB_DAYS[key];
  if (!want) return true; // no Mass on the site to compare with
  const m = ambrosianMass(new Date(u).toISOString().slice(0, 10));
  return Array.isArray(want) ? m.id === want[0] && m.from === want[1] : m.id === want && !m.from;
}

/** The day St Joseph is kept: 19 March, or the Monday after when it is a Sunday from Septuagesima on, or the
 *  Monday after Low Sunday (the Tuesday, if the Annunciation is moved there too) when it falls in Holy Week. */
function josephDay(y) {
  const E = easter(y), t = utc(y, 3, 19), wd = new Date(t).getUTCDay();
  if (t >= E - 7 * DAY && t <= E + 7 * DAY) {
    const ann = utc(y, 3, 25);
    return E + (ann >= E - 7 * DAY && ann <= E + 7 * DAY ? 9 : 8) * DAY;
  }
  return wd === 0 && t >= E - 63 * DAY ? t + DAY : t;
}
