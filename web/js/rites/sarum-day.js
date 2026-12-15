// The Sarum Mass of a date: the seasons of the Sarum year (Advent from the Sunday nearest St Andrew, the Sundays
// after the octave of the Epiphany, Septuagesima to Pentecost from Easter, the Sundays after Trinity) and the
// saints of the Sanctorale of the Missal (ed. Dickinson), each at its day in the Sarum calendar.
// The rules here are a summary: Sundays and the privileged seasons keep their own Mass, other days take the saint;
// a weekday without a Mass of its own takes the Mass of the Sunday before. Where the Sarum rules (the Ordinale and
// the Pica) are more detailed, the result says "check".

const DAY = 864e5;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(y, month, day);
}
const mmdd = (t) => { const d = new Date(t); return `${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; };
const weekday = (t) => new Date(t).getUTCDay();
/** The first Sunday of Advent: the Sunday nearest St Andrew (27 November to 3 December). */
const advent1 = (y) => { const t = utc(y, 11, 27); return t + ((7 - weekday(t)) % 7) * DAY; };

// The saints at their days in the Sarum calendar: [id, name, greater] (greater: a feast that is kept on a weekday of Lent).
const SAINTS = {
  '11-29': ['sar-155', 'The vigil of St Andrew'], '11-30': ['sar-156', 'St Andrew', 1], '12-04': ['sar-157', 'St Osmund'],
  '12-06': ['sar-158', 'St Nicholas'], '12-07': ['sar-159', 'The octave day of St Andrew'], '12-13': ['sar-160', 'St Lucy'],
  '12-21': ['sar-161', 'St Thomas, apostle', 1],
  '01-14': ['sar-162', 'St Felix'], '01-15': ['sar-163', 'St Maurus'], '01-16': ['sar-164', 'St Marcellus'], '01-17': ['sar-165', 'St Sulpicius'],
  '01-18': ['sar-166', 'St Prisca'], '01-19': ['sar-167', 'St Wulstan'], '01-20': ['sar-168', 'SS Fabian and Sebastian'], '01-21': ['sar-169', 'St Agnes'],
  '01-22': ['sar-170', 'St Vincent'], '01-27': ['sar-171', 'St Julian'], '01-28': ['sar-172', 'St Agnes, the second feast'], '01-30': ['sar-173', 'St Bathild'],
  '02-01': ['sar-174', 'St Bridget'], '02-02': ['sar-175', 'The Purification', 1], '02-03': ['sar-176', 'St Blaise'], '02-05': ['sar-177', 'St Agatha'],
  '02-06': ['sar-178', 'SS Vedast and Amand'], '02-10': ['sar-179', 'St Scholastica'], '02-14': ['sar-180', 'St Valentine'], '02-16': ['sar-181', 'St Juliana'],
  '02-22': ['sar-182', 'The Chair of St Peter', 1], '02-24': ['sar-183', 'St Matthias', 1],
  '03-01': ['sar-184', 'St David'], '03-02': ['sar-185', 'St Chad'], '03-07': ['sar-186', 'SS Perpetua and Felicity'], '03-12': ['sar-189', 'St Gregory', 1],
  '03-17': ['sar-188', 'St Patrick'], '03-18': ['sar-190', 'St Edward, king and martyr'], '03-20': ['sar-191', 'St Cuthbert'], '03-21': ['sar-192', 'St Benedict'],
  '03-25': ['sar-193', 'The Annunciation', 1], '04-03': ['sar-194', 'St Richard'], '04-04': ['sar-195', 'St Ambrose'], '04-14': ['sar-196', 'SS Tiburtius and Valerian'],
  '04-19': ['sar-197', 'St Alphege'], '04-23': ['sar-198', 'St George'], '04-25': ['sar-199', 'St Mark'], '04-28': ['sar-200', 'St Vitalis'],
  '05-01': ['sar-201', 'SS Philip and James'], '05-03': ['sar-201', 'The Finding of the Holy Cross'], '05-06': ['sar-202', 'St John before the Latin Gate'],
  '05-07': ['sar-203', 'St John of Beverley'], '05-10': ['sar-204', 'SS Gordian and Epimachus'], '05-12': ['sar-205', 'SS Nereus, Achilleus and Pancras'],
  '05-19': ['sar-206', 'St Dunstan'], '05-25': ['sar-207', 'St Aldhelm'], '05-26': ['sar-208', 'St Augustine of Canterbury'], '05-28': ['sar-209', 'St Germanus'],
  '05-31': ['sar-210', 'St Petronilla'], '06-01': ['sar-211', 'St Nicomedes'], '06-02': ['sar-212', 'SS Marcellinus and Peter'], '06-05': ['sar-213', 'St Boniface'],
  '06-08': ['sar-214', 'SS Medard and Gildard'], '06-09': ['sar-215', 'The translation of St Edmund'], '06-11': ['sar-216', 'St Barnabas'],
  '06-12': ['sar-217', 'SS Basilides and companions'], '06-14': ['sar-218', 'St Basil'], '06-15': ['sar-219', 'SS Vitus and Modestus'],
  '06-16': ['sar-220', 'The translation of St Richard'], '06-18': ['sar-221', 'SS Mark and Marcellian'], '06-19': ['sar-222', 'SS Gervase and Protase'],
  '06-20': ['sar-223', 'The translation of St Edward'], '06-22': ['sar-224', 'St Alban'], '06-23': ['sar-225', 'The vigil of St John the Baptist'],
  '06-24': ['sar-225', 'St John the Baptist'], '06-26': ['sar-226', 'SS John and Paul'], '06-28': ['sar-227', 'The vigil of SS Peter and Paul'],
  '06-29': ['sar-227', 'SS Peter and Paul'], '06-30': ['sar-227', 'The Commemoration of St Paul'], '07-02': ['sar-228', 'The Visitation'],
  '07-06': ['sar-230', 'The octave day of SS Peter and Paul'], '07-07': ['sar-231', 'The translation of St Thomas of Canterbury'],
  '07-10': ['sar-233', 'The Seven Brothers'], '07-11': ['sar-233', 'The translation of St Benedict'], '07-15': ['sar-234', 'The translation of St Swithun'],
  '07-16': ['sar-235', 'The translation of St Osmund'], '07-17': ['sar-236', 'St Kenelm'], '07-18': ['sar-237', 'St Arnulf'], '07-20': ['sar-238', 'St Margaret'],
  '07-21': ['sar-239', 'St Praxedes'], '07-22': ['sar-240', 'St Mary Magdalene'], '07-23': ['sar-241', 'St Apollinaris'], '07-25': ['sar-242', 'St James'],
  '07-26': ['sar-243', 'St Anne'], '07-27': ['sar-244', 'The Seven Sleepers'], '07-28': ['sar-245', 'St Samson'], '07-29': ['sar-246', 'SS Felix and companions'],
  '07-30': ['sar-247', 'SS Abdon and Sennen'], '07-31': ['sar-248', 'St Germanus'], '08-02': ['sar-249', 'St Stephen, pope'],
  '08-03': ['sar-250', 'The Finding of St Stephen'], '08-05': ['sar-251', 'St Oswald'], '08-06': ['sar-252', 'The Transfiguration'],
  '08-07': ['sar-253', 'The Name of Jesus'], '08-08': ['sar-255', 'St Cyriacus'], '08-09': ['sar-256', 'The vigil of St Laurence'],
  '08-10': ['sar-256', 'St Laurence'], '08-11': ['sar-257', 'St Tiburtius'], '08-13': ['sar-258', 'St Hippolytus'], '08-14': ['sar-259', 'The vigil of the Assumption'],
  '08-15': ['sar-259', 'The Assumption'], '08-17': ['sar-260', 'The octave day of St Laurence'], '08-18': ['sar-261', 'St Agapitus'], '08-19': ['sar-262', 'St Magnus'],
  '08-22': ['sar-262', 'The octave day of the Assumption'], '08-24': ['sar-262', 'St Bartholomew'], '08-27': ['sar-263', 'St Rufus'], '08-28': ['sar-264', 'St Augustine'],
  '08-29': ['sar-265', 'The Beheading of St John the Baptist'], '08-30': ['sar-266', 'SS Felix and Adauctus'], '08-31': ['sar-267', 'St Cuthburga'],
  '09-01': ['sar-268', 'St Giles'], '09-04': ['sar-269', 'The translation of St Cuthbert'], '09-05': ['sar-270', 'St Bertin'], '09-08': ['sar-271', 'The Nativity of Our Lady'],
  '09-09': ['sar-272', 'St Gorgonius'], '09-11': ['sar-273', 'SS Protus and Hyacinth'], '09-14': ['sar-274', 'The Exaltation of the Holy Cross'], '09-16': ['sar-275', 'St Edith'],
  '09-17': ['sar-276', 'St Lambert'], '09-20': ['sar-277', 'The vigil of St Matthew'], '09-21': ['sar-277', 'St Matthew'], '09-22': ['sar-279', 'St Maurice'],
  '09-23': ['sar-280', 'St Thecla'], '09-25': ['sar-281', 'St Firmin'], '09-26': ['sar-282', 'SS Cyprian and Justina'], '09-27': ['sar-283', 'SS Cosmas and Damian'],
  '09-29': ['sar-284', 'St Michael'], '09-30': ['sar-285', 'St Jerome'], '10-01': ['sar-286', 'SS Remigius and companions'], '10-02': ['sar-287', 'St Leger'],
  '10-06': ['sar-288', 'St Faith'], '10-07': ['sar-289', 'SS Mark, Marcellus and Apuleius'], '10-09': ['sar-290', 'St Denis'], '10-10': ['sar-291', 'St Gereon'],
  '10-11': ['sar-292', 'St Nicasius'], '10-13': ['sar-293', 'The translation of St Edward'], '10-14': ['sar-294', 'St Callistus'], '10-15': ['sar-295', 'St Wulfram'],
  '10-16': ['sar-296', 'St Michael on Mount Tumba'], '10-17': ['sar-297', 'St Etheldreda'], '10-18': ['sar-298', 'St Luke'], '10-19': ['sar-299', 'St Frideswide'],
  '10-21': ['sar-300', 'The Eleven Thousand Virgins'], '10-23': ['sar-301', 'St Romanus'], '10-25': ['sar-302', 'SS Crispin and Crispinian'],
  '10-27': ['sar-303', 'The vigil of SS Simon and Jude'], '10-28': ['sar-304', 'SS Simon and Jude'], '11-01': ['sar-305', 'All Saints'], '11-02': ['sar-305', 'All Souls'],
  '11-03': ['sar-307', 'St Winifred'], '11-06': ['sar-308', 'St Leonard'], '11-08': ['sar-309', 'The Four Crowned Martyrs'], '11-09': ['sar-310', 'St Theodore'],
  '11-11': ['sar-311', 'St Martin'], '11-13': ['sar-312', 'St Brice'], '11-15': ['sar-313', 'St Malo'], '11-16': ['sar-314', 'St Edmund, archbishop'],
  '11-17': ['sar-315', 'St Hugh'], '11-18': ['sar-316', 'The octave day of St Martin'], '11-20': ['sar-317', 'St Edmund, king'], '11-22': ['sar-318', 'St Cecilia'],
  '11-23': ['sar-319', 'St Clement'], '11-24': ['sar-320', 'St Chrysogonus'], '11-25': ['sar-321', 'St Katherine'], '11-26': ['sar-322', 'St Linus'],
};
// The days whose Mass is in a book with another (the Part menu shows the book's title, which names both).
const SHARED = new Set(['05-03', '06-23', '06-28', '06-30', '07-11', '08-09', '08-14', '08-22', '08-24', '09-20', '11-02']);

// Christmas to the octave of the Epiphany: the Temporale's own days.
const CHRISTMAS = { '12-24': 'sar-15', '12-25': 'sar-18', '12-26': 'sar-19', '12-27': 'sar-20', '12-28': 'sar-21', '12-29': 'sar-22',
  '12-31': 'sar-23', '01-01': 'sar-24', '01-05': 'sar-25', '01-06': 'sar-26', '01-13': 'sar-28' };
const ADVENT = [['adventus-1', 'sar-2', 'sar-3', 'sar-4'], ['adventus-2', null, 'sar-6', 'sar-7'], ['adventus-3', null, null, null], ['adventus-4', null, 'sar-13', 'sar-14']];
const EPI = ['sar-29', 'sar-31', 'sar-32', 'sar-34', 'sar-36']; // the Sundays after the octave of the Epiphany
// From Septuagesima (Easter − 63) to Low Sunday (Easter + 7): [offset from Easter, id]
const PASCHAL = [[-63, 'sar-37'], [-56, 'sar-38'], [-49, 'sar-39'], [-46, 'sar-40'], [-45, 'sar-42'], [-44, 'sar-43'], [-43, 'sar-44'],
  [-42, 'sar-45'], [-41, 'sar-46'], [-40, 'sar-47'], [-39, 'sar-48'], [-38, 'sar-49'], [-37, 'sar-50'], [-36, 'sar-51'],
  [-35, 'sar-52'], [-34, 'sar-53'], [-32, 'sar-54'], [-31, 'sar-55'], [-30, 'sar-56'], [-29, 'sar-57'],
  [-28, 'sar-58'], [-27, 'sar-59'], [-26, 'sar-60'], [-25, 'sar-61'], [-24, 'sar-62'], [-23, 'sar-63'], [-22, 'sar-64'],
  [-21, 'sar-65'], [-20, 'sar-66'], [-19, 'sar-67'], [-18, 'sar-68'], [-17, 'sar-69'], [-16, 'sar-70'], [-15, 'sar-71'],
  [-14, 'sar-72'], [-13, 'sar-74'], [-12, 'sar-75'], [-11, 'sar-76'], [-10, 'sar-77'], [-9, 'sar-78'], [-8, 'sar-79'],
  [-7, 'sar-80'], [-6, 'sar-82'], [-5, 'sar-83'], [-4, 'sar-84'], [-3, 'sar-85'], [-2, 'sar-86'], [-1, 'sar-87'],
  [0, 'sar-88'], [1, 'sar-89'], [2, 'sar-90'], [3, 'sar-91'], [4, 'sar-92'], [5, 'sar-93'], [6, 'sar-94'], [7, 'sar-95'],
  [14, 'sar-96'], [17, 'sar-97'], [19, 'sar-98'], [21, 'sar-99'], [24, 'sar-100'], [28, 'sar-100'], [31, 'sar-101'], [35, 'sar-102'],
  [36, 'sar-105'], [37, 'sar-105'], [38, 'sar-105'], [39, 'sar-106'], [42, 'sar-107'], [48, 'sar-108'], [49, 'sar-110'],
  [50, 'sar-111'], [51, 'sar-112'], [52, 'sar-113'], [53, 'sar-115'], [54, 'sar-116'], [55, 'sar-117'], [56, 'sar-118'], [60, 'sar-119']];
const PASCHAL_MAP = new Map(PASCHAL);
const TRINITY = [null, 'sar-119', 'sar-121', 'sar-122', 'sar-123', 'sar-124', 'sar-125', 'sar-127', 'sar-128', 'sar-129', 'sar-130', 'sar-131', 'sar-132',
  'sar-133', 'sar-134', 'sar-135', 'sar-136', 'sar-137', 'sar-139', 'sar-141', 'sar-142', 'sar-143', 'sar-145', 'sar-146', 'sar-147', 'sar-148'];
const TRINITY_WED = { 1: 'sar-120', 3: 'sar-123', 6: 'sar-126', 17: 'sar-138', 21: 'sar-144' };
const PENT_WED_LABEL = { 'sar-123': 'Wednesday in the third week after Trinity' };

/** The Mass of the season: { id, privileged, note } (privileged: the saint gives way). */
function season(t) {
  const y = new Date(t).getUTCFullYear(), md = mmdd(t), wd = weekday(t), E = easter(y), off = Math.round((t - E) / DAY);
  const note = [];
  // Christmas to the octave of the Epiphany.
  if (md >= '12-24' || md <= '01-13') {
    if (CHRISTMAS[md]) return { id: CHRISTMAS[md], privileged: true, strong: true, note: md === '12-25' ? ['Christmas has three Masses; the Part menu has the first two.'] : note };
    if (md >= '01-07' && md <= '01-12') return { id: wd === 0 ? 'sar-27' : 'sar-26', privileged: wd === 0, note: wd === 0 ? note : ['A day in the octave of the Epiphany: the Mass of the Epiphany (check).'] };
    return { id: 'sar-18', privileged: false, note: ['A day in the octave of Christmas: the Mass of Christmas Day (check).'] };
  }
  // Septuagesima to the octave of Trinity (Corpus Christi on the Thursday).
  if (off >= -63 && off <= 62) {
    const strong = off >= -7 && off <= 7 || off >= 48 && off <= 56 || off === 39 || off === 60;
    if (PASCHAL_MAP.has(off)) return { id: PASCHAL_MAP.get(off), privileged: strong || off >= -46 && off < 0, strong, note };
    if (off > 39 && off < 48) return { id: 'sar-106', privileged: false, note: ['A day in the octave of the Ascension: the Mass of the Ascension (check).'] };
    const sun = off - ((off % 7) + 7) % 7; // the Sunday before
    const id = PASCHAL_MAP.get(sun) ?? PASCHAL_MAP.get(sun - 7);
    const lent = off > -46 && off < 0;
    return { id, privileged: lent, note: [lent ? 'This weekday of Lent has no Mass of its own here: the Mass of the Sunday before (check).' : 'The Mass of the Sunday before, said on the weekdays (check).'] };
  }
  const A1 = advent1(y);
  // Advent (to 23 December).
  if (t >= A1) {
    const w = Math.floor((t - A1) / (7 * DAY));
    const lucy = utc(y, 12, 13), ember = lucy + (((3 - weekday(lucy)) + 7) % 7 || 7) * DAY; // the Wednesday after St Lucy
    const e = Math.round((t - ember) / DAY);
    if (e === 0 || e === 2 || e === 3) return { id: ['sar-9', null, 'sar-10', 'sar-11'][e], privileged: true, strong: true, note };
    const row = ADVENT[Math.min(w, 3)];
    const id = wd === 0 ? row[0] : (wd === 3 ? row[2] : wd === 5 ? row[3] : null) ?? (w === 0 ? row[1] : null) ?? row[0];
    return { id, privileged: wd === 0, note: wd !== 0 && id === row[0] ? ['The Mass of the Sunday, said on the weekdays (check).'] : note };
  }
  // After the octave of the Epiphany, to Septuagesima.
  if (off < -63) {
    const firstSun = utc(y, 1, 14) + ((7 - weekday(utc(y, 1, 14))) % 7) * DAY;
    const n = Math.floor((t - firstSun) / (7 * DAY));
    if (n < 0) return { id: 'sar-28', privileged: false, note: ['Before the first Sunday after the octave of the Epiphany: the Mass of the octave day (check).'] };
    const id = EPI[Math.min(n, 4)];
    if (wd === 3 && n === 0) return { id: 'sar-30', privileged: false, note };
    if (wd === 5 && n === 3) return { id: 'sar-35', privileged: false, note };
    return { id, privileged: wd === 0, note: wd === 0 ? (n > 4 ? ['There are more Sundays than the Missal has here: the fifth is repeated (check).'] : note) : ['The Mass of the Sunday, said on the weekdays (check).'] };
  }
  // After Trinity, to Advent. The Ember days of September: the Wednesday, Friday and Saturday after Holy Cross day.
  const cross = utc(y, 9, 14), emb = cross + (((3 - weekday(cross)) + 7) % 7 || 7) * DAY, e = Math.round((t - emb) / DAY);
  if (e === 0 || e === 2 || e === 3) return { id: ['sar-149', null, 'sar-150', 'sar-151'][e], privileged: true, strong: true, note };
  const n = Math.floor((off - 56) / 7);
  const id = TRINITY[Math.min(n, 25)];
  if (wd === 3 && TRINITY_WED[n]) return { id: TRINITY_WED[n], privileged: false, note: PENT_WED_LABEL[TRINITY_WED[n]] ? [] : note };
  const more = n > 25 ? ['There are more Sundays than the Missal has here: the twenty-fifth is repeated (check).'] : [];
  return { id, privileged: wd === 0, note: wd === 0 ? more : [...more, 'The Mass of the Sunday, said on the weekdays (check).'] };
}

/** The plan for a date: { id, note[] } (the shape the Ambrosian calendar gives: see bookrite.js). */
export function sarumMass(iso) {
  const [y, m, d] = iso.split('-').map(Number), t = utc(y, m, d), md = mmdd(t);
  const s = season(t), sa = SAINTS[md], note = [...s.note];
  // In leap years St Matthias is kept on 25 February.
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const saint = leap && md === '02-24' ? null : leap && md === '02-25' ? SAINTS['02-24'] : sa;
  if (!saint) return { id: s.id, note };
  const [id, name, greater] = saint;
  const sunday = weekday(t) === 0;
  const keep = !sunday && (!s.privileged || (greater && !s.strong));
  if (keep) {
    const out = [`${name}.`];
    if (SHARED.has(md)) out.push('Its Mass is in the same section as another feast: look for it in the text.');
    return { id, note: out };
  }
  return { id: s.id, note: [...note, `${name} falls today; the Mass of the ${sunday ? 'Sunday' : 'season'} is said, and the saint is commemorated or moved (check).`] };
}
