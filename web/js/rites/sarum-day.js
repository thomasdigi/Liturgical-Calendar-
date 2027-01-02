// The Sarum Mass of a date: the seasons of the Sarum year (Advent from the Sunday nearest St Andrew, the Sundays
// after the octave of the Epiphany, Septuagesima to Pentecost from Easter, the Sundays after Trinity) and the
// saints of the Sanctorale of the Missal (ed. Dickinson), each at its day in the Sarum calendar.
// Which gives way, the season or the saint, follows the rubrics printed in the Missal and the ranks of the Breviary's
// Kalendar (see verdict below); a weekday without a Mass of its own takes the Mass of the Sunday before. Where the
// Sarum rules (the Ordinale and the Pica) are more detailed, the result says "check".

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
// The rank of each feast, from the Kalendar of the Sarum Breviary (Procter and Wordsworth, 1882, fasc. 1):
// D a double feast (principal, greater, lesser or inferior double), 9 a feast of nine lessons, 3r of three lessons with
// rulers of the choir, 3 of three lessons, m a memory only, v a vigil. The rest are of three lessons. St Patrick is
// only a later addition (1514, 1521), with no rank: three lessons here (check).
const RANK = {
  ...Object.fromEntries('11-30 12-21 02-02 02-24 03-12 03-25 04-04 04-23 04-25 05-01 05-03 05-26 06-24 06-29 07-02 07-07 07-25 08-06 08-07 08-15 08-24 08-28 09-08 09-14 09-21 09-29 09-30 10-13 10-18 10-28 11-01'.split(' ').map((d) => [d, 'D'])),
  ...Object.fromEntries('12-04 12-06 12-13 01-19 01-20 01-21 01-22 02-05 02-06 02-22 03-01 03-02 03-18 03-20 03-21 04-03 05-25 06-09 06-11 06-16 06-20 06-22 06-30 07-06 07-11 07-15 07-16 07-20 07-22 07-26 08-03 08-10 08-22 08-29 09-01 09-04 09-16 09-22 10-01 10-09 10-15 10-16 10-17 10-19 10-25 11-02 11-03 11-06 11-11 11-15 11-16 11-17 11-20 11-22 11-23 11-25'.split(' ').map((d) => [d, '9'])),
  ...Object.fromEntries('04-28 05-06 05-07 05-19'.split(' ').map((d) => [d, '3r'])),
  ...Object.fromEntries('08-17 08-18 08-19 09-09 09-11'.split(' ').map((d) => [d, 'm'])),
  ...Object.fromEntries('11-29 06-23 06-28 08-09 08-14 09-20 10-27'.split(' ').map((d) => [d, 'v'])),
};
const rankOf = (md) => RANK[md] ?? '3';
/** With rulers of the choir: a double, a feast of nine lessons, or one of three lessons so marked. */
const ruled = (r) => r === 'D' || r === '9' || r === '3r';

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
    // The sixth day after Christmas (30 December), "sive Dominica fuerit sive non": its Mass is printed after St Thomas's
    // (the vigil of the Epiphany sends its Communion "Tolle puerum" there).
    if (md === '12-30') return { id: 'sar-22', privileged: true, note: ['The sixth day after Christmas, Sunday or not: the second Mass in this section, after St Thomas’s (Gradual “Speciosus forma”).'] };
    // 2–4 January: the octave days of St Stephen, St John and the Holy Innocents (the Missal names the first two at the
    // Circumcision and the vigil of the Epiphany: a memory of Our Lady from St Stephen's octave; the Preface of the
    // Apostles on St John's). Their Mass is taken here to be the feast's.
    const oct = { '01-02': ['sar-19', 'St Stephen'], '01-03': ['sar-20', 'St John'], '01-04': ['sar-21', 'the Holy Innocents'] }[md];
    if (oct) return { id: oct[0], privileged: false, note: [`The octave day of ${oct[1]}: the Mass of the feast${md === '01-03' ? ', with the Preface of the Apostles' : ''}, and a memory of Our Lady (check).`] };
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
  // The Sunday next before Advent always has the Mass "Excita" (the 25th). With 26 or 27 Sundays after Trinity, one or
  // two Sunday Masses are put off to the next Sunday, within the octaves of the Assumption and of the Nativity of Our
  // Lady (Breviary, De Dominicis et Festivitatibus); with fewer than 25, the Masses before "Excita" are left out.
  const lastWeek = t >= advent1(y) - 7 * DAY;
  const k = Math.floor((off - 56) / 7), sun = easter(y) + (56 + 7 * k) * DAY, put = putOff(y);
  const n = lastWeek ? 25 : Math.min(k - put.filter((p) => p <= sun).length, 24);
  if (put.includes(sun)) {
    const [id, name] = sun < utc(y, 9, 1) ? ['sar-259', 'the Assumption'] : ['sar-271', 'the Nativity of Our Lady'];
    if (wd === 0) return { id, privileged: true, note: [`The Sunday within the octave of ${name}: the Mass of the octave; the Sunday’s Mass is put off to the next Sunday (${put.length} put off this year: Breviary, De Dominicis et Festivitatibus; check).`] };
  }
  const id = TRINITY[n];
  if (wd === 3 && TRINITY_WED[n]) return { id: TRINITY_WED[n], privileged: false, note: PENT_WED_LABEL[TRINITY_WED[n]] ? [] : note };
  const more = !lastWeek && k - put.filter((p) => p <= sun).length > 24 ? ['There are more Sundays than the Missal has: the Mass of the 24th Sunday, whose Office “Dicit Dominus” the book has sung on three Sundays (check).'] : [];
  return { id, privileged: wd === 0, note: wd === 0 ? more : [...more, 'The Mass of the Sunday, said on the weekdays (check).'] };
}

/** The Sundays whose Mass is put off: the Assumption or the Nativity of Our Lady when it falls on a Sunday; and, in a
 * year with 26 or 27 Sundays after Trinity, the one within the octave of the Assumption (16–22 August), then the one
 * within the octave of the Nativity of Our Lady (9–14 September), if any. (The octave of the Dedication of Salisbury,
 * also named, is not in this calendar.) */
function putOff(y) {
  const E = easter(y), sundays = [];
  for (let t = E + 63 * DAY; t < advent1(y); t += 7 * DAY) sundays.push(t);
  // "Quotienscunque Assumptio vel Nativitas beatae Mariae ... in Dominica contigerit, de necessitate oportet ... ut una
  // Missa Dominicalis vel duae differantur ..., sive breve fuerit tempus sive prolixum": the feast's own Sunday is one.
  const forced = [utc(y, 8, 15), utc(y, 9, 8)].filter((t) => weekday(t) === 0);
  const extra = Math.max(sundays.length - 25, forced.length);
  if (extra <= 0) return [];
  const within = (a, b) => sundays.find((t) => t >= a && t <= b), out = [...forced];
  for (const t of [within(utc(y, 8, 16), utc(y, 8, 22)), within(utc(y, 9, 9), utc(y, 9, 14))]) if (t && out.length < extra && !out.includes(t)) out.push(t);
  return out.sort((a, b) => a - b);
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (t) => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
const iso = (t) => new Date(t).toISOString().slice(0, 10);

/** The saint of a date: [id, name, md] (St Matthias on 25 February in leap years), or null. */
function saintOf(t) {
  const y = new Date(t).getUTCFullYear(), md = mmdd(t);
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const key = leap && md === '02-24' ? null : leap && md === '02-25' ? '02-24' : md;
  return key && SAINTS[key] ? [SAINTS[key][0], SAINTS[key][1], key] : null;
}

/**
 * What is done with a saint's day, by the rubrics of the Missal (ed. Dickinson: at St Felix, 14 January; at
 * Septuagesima; at the Annunciation; at St Mark; at All Souls) and the notes of the Breviary's Kalendar:
 * keep, lent (kept, with the Mass of the fast as well), memory, omit, move (to the next free weekday) or
 * easter (to the first free weekday after the octave of Easter).
 */
function verdict(t, md) {
  const s = season(t), r = rankOf(md), wd = weekday(t), y = new Date(t).getUTCFullYear();
  const off = Math.round((t - easter(y)) / DAY);
  // The Annunciation and All Souls on a Sunday: always to the Monday.
  if (wd === 0 && (md === '03-25' || md === '11-02')) return 'move';
  // From Maundy Thursday through Easter week: a double is moved after the octave; nothing else is said.
  if (off >= -3 && off <= 6) return r === 'D' ? 'easter' : 'omit';
  // On the octave day of Easter (Low Sunday) a feast "may be moved to the morrow".
  if (off === 7) return ruled(r) ? 'move' : 'omit';
  // Whitsun week: "nichil de Sanctis ibidem contingentibus"; a double is put off to the Tuesday after Trinity Sunday, as
  // St Augustine's feast is (the Pica, at Pentecost).
  if (off >= 50 && off <= 55) return r === 'D' ? 'trinity' : 'omit';
  if (wd === 0) {
    // A vigil on a Sunday: its Mass is said in the chapter house, and the Sunday has the high Mass ("et hoc in omnibus
    // Missis propriis de vigiliis quæ in Dominica contingunt": rubric at St Andrew's vigil).
    if (r === 'v') return 'vigil';
    // Septuagesima to Palm Sunday: every feast of nine lessons is moved to the next free weekday, even a double; one
    // of three lessons has a memory only. The Purification keeps Septuagesima, Sexagesima or Quinquagesima Sunday (the
    // Pica, at Septuagesima).
    if (off >= -63 && off <= -7) return md === '02-02' && off <= -49 ? 'keep' : ruled(r) ? 'move' : 'memory';
    // Advent: moved to the Monday (as St Andrew and St Nicholas are).
    if (t >= advent1(y) && md < '12-24') return ruled(r) ? 'move' : 'memory';
    if (s.privileged && s.strong) return r === 'D' ? 'move' : 'memory'; // check
    // A Sunday on which a new "historia" begins: a feast that is not a double is put off to the morrow, and the Sunday's
    // Mass is said; but not the Translation of St Edmund, St Barnabas, St Peter's Chains or the Beheading of St John
    // (rubric at St Felix). The tables of the Breviary keep the Holy Cross, St Michael and St Jerome, and put off the
    // Finding of St Stephen and St Edith.
    if (ruled(r) && r !== 'D' && historia(t) && !HISTORIA_KEEP.has(md)) return 'historia';
    // Other Sundays: a feast with rulers of the choir takes the Sunday; one of three lessons has a memory only.
    return ruled(r) ? 'sunday' : 'memory';
  }
  // The weekdays of Lent (Ash Wednesday to the Wednesday in Holy Week): a feast of nine lessons is kept, and the Mass of
  // the fast is said as well; of a feast of three lessons nothing is said, not even a memory.
  // From Passion Sunday on, only a double is kept ("infra Passionem nichil fiat de Festis Sanctorum, nisi duplex": the Pica).
  if (off >= -46 && off <= -4) return r === 'D' || (r === '9' && off < -14) ? 'lent' : 'omit';
  // The Ember days: a feast of nine lessons has its Mass after Terce, the fast's after None (rubric at St Felix).
  if (EMBER.has(s.id)) return r === 'D' || r === '9' ? 'fast' : 'memory';
  if (s.strong) return r === 'D' ? 'move' : 'memory'; // Christmas, Ascension, Corpus Christi (check)
  return 'keep';
}

/** The Sundays on which a new "historia" (the Scripture read at Matins) begins, by the Breviary (De Dominicis et
 * Festivitatibus, and the tables before each historia): "Deus omnium" the first Sunday after Trinity; "In principio"
 * the next Sunday after 28 July; "Si bona" after 28 August; "Peto Domine" after 11 September; "Adonay" after 20
 * September; "Adaperiat" after 27 September; "Vidi Dominum" after 28 October. ("Domine ne in ira", after the octave of
 * the Epiphany, has its own rules at St Wulstan and SS Fabian and Sebastian: not done.) */
function historia(t) {
  const y = new Date(t).getUTCFullYear(), md = mmdd(t);
  if (Math.round((t - easter(y)) / DAY) === 63) return true;
  return [['07-29', '08-04'], ['08-29', '09-04'], ['09-12', '09-18'], ['09-21', '09-27'], ['09-28', '10-04'], ['10-29', '11-04']]
    .some(([a, b]) => md >= a && md <= b);
}
const HISTORIA_KEEP = new Set(['06-09', '06-11', '08-01', '08-29']);

/** May a moved feast be placed on this weekday? */
function free(t, r) {
  const s = season(t), y = new Date(t).getUTCFullYear(), off = Math.round((t - easter(y)) / DAY);
  if (weekday(t) === 0 || s.strong || (off >= -3 && off <= 7) || (off >= 50 && off <= 55)) return false;
  if (off >= -46 && off <= -4 && !(r === 'D' || (r === '9' && off < -14))) return false;
  const own = saintOf(t);
  return !own || !(ruled(rankOf(own[2])) || rankOf(own[2]) === 'v') || ['omit', 'memory', 'move', 'easter', 'trinity', 'vigil', 'historia'].includes(verdict(t, own[2]));
}

const EMBER = new Set(['sar-9', 'sar-10', 'sar-11', 'sar-149', 'sar-150', 'sar-151']);
const years = new Map();
/** The moved feasts of a year: ISO date → { saint, from } and the date each one went to: from ISO → ISO. */
function moves(y) {
  if (years.has(y)) return years.get(y);
  const placed = new Map(), went = new Map();
  let queue = [];
  for (let t = utc(y, 1, 1) - 40 * DAY; t <= utc(y, 12, 31); t += DAY) {
    const q = queue.find((x) => x.after <= t && free(t, rankOf(x.saint[2])));
    if (q) { queue = queue.filter((x) => x !== q); placed.set(iso(t), q); went.set(q.from, iso(t)); }
    const own = saintOf(t);
    const v = own && verdict(t, own[2]);
    if (v === 'move' || v === 'easter' || v === 'trinity' || v === 'historia') {
      const E = easter(new Date(t).getUTCFullYear());
      queue.push({ saint: own, from: iso(t), after: v === 'easter' ? E + 8 * DAY : v === 'trinity' ? E + 58 * DAY : t + DAY });
      queue.sort((a, b) => (rankOf(a.saint[2]) === 'D' ? 0 : 1) - (rankOf(b.saint[2]) === 'D' ? 0 : 1) || a.after - b.after);
    }
  }
  const out = { placed, went };
  years.set(y, out);
  return out;
}

// The weekdays with a Mass of their own: Advent's Wednesdays and Fridays, and those after the Epiphany and Trinity.
const OWNMASS = new Set(['sar-3', 'sar-4', 'sar-6', 'sar-7', 'sar-13', 'sar-14', 'sar-30', 'sar-35', ...Object.values(TRINITY_WED)]);
/** The service of Our Lady ("plenum servitium de sancta Maria"), once a week (Breviary, Servitium plenum B. Mariae,
 * and the Rubrica magna de Dominicis): on Saturday from the octave of the Epiphany to Quinquagesima, from the octave
 * of Easter to the Rogations and from Trinity to Advent; on the Tuesday after Quinquagesima Sunday (or the Monday, if a
 * feast is on the Tuesday), the Tuesday of the Rogations and the Friday after the octave of the Ascension, unless a
 * feast with rulers is kept there; in Advent once a week, but not in the third week, and in the fourth only before
 * Christmas Eve. A feast of nine lessons, one of three with rulers, a vigil, an Ember day, the Eleven Thousand Virgins,
 * SS John and Paul, St Hippolytus or St Brice prevents it, and it goes to another weekday of the same week ("in aliqua
 * feria ipsius ebdomadae ubi convenientius possit celebrari": the first free one here, check). Not in her own feasts
 * and octaves (the rubric of the Mass). Its Mass: in Advent "Rorate", then "Vultum tuum" to the Purification, then
 * "Salve". Returns [id, note] or null. */
function ladyMass(t) {
  const y = new Date(t).getUTCFullYear(), off = Math.round((t - easter(y)) / DAY), md = mmdd(t), wd = weekday(t);
  const mass = (n) => [t >= advent1(y) ? 'sar-340' : md < '02-02' ? 'sar-342' : 'sar-350', n];
  const ATSAT = 'Saturday: the service of Our Lady, unless a feast of nine lessons, an octave, an Ember day or a vigil prevents it (Breviary, Rubrica magna de Dominicis).';
  const MOVED = 'The service of Our Lady for this week, which the Saturday could not have: it goes to a free weekday of the same week (Breviary, Servitium plenum B. Mariae; which weekday: check).';
  if (wd === 0) return null;
  if (off === -48 || off === -47) { // Quinquagesima week
    const tue = t + (off === -48 ? DAY : 0), feast = (d) => !!saintOf(d) && rankOf(saintOf(d)[2]) !== 'm';
    const pick = !feast(tue) ? tue : !feast(tue - DAY) ? tue - DAY : null;
    return pick === t ? mass(`The service of Our Lady on the ${off === -47 ? 'Tuesday' : 'Monday'} after Quinquagesima Sunday (Breviary, Servitium plenum B. Mariae).`) : null;
  }
  if (off === 37 || off === 47) {
    const own = saintOf(t);
    if (own && ruled(rankOf(own[2]))) return null;
    if (off === 37) return [null, 'The service of Our Lady is kept today (Breviary, Servitium plenum B. Mariae), and her Mass is said in choir as well (“in capella et in choro quando fit plenum servitium de ea”); the Mass of the Rogations is the Mass of the procession (check).'];
    return mass('The service of Our Lady on the Friday after the octave of the Ascension (Breviary, Servitium plenum B. Mariae).');
  }
  const sat = t + (6 - wd) * DAY, sOff = off + 6 - wd, smd = mmdd(sat), A = advent1(y);
  let days;
  if (t >= A) {
    const w = Math.floor((t - A) / (7 * DAY));
    if (w === 2 || md >= '12-24') return null;
    days = [sat, ...[1, 2, 3, 4, 5].map((i) => sat - (6 - i) * DAY)].filter((d) => mmdd(d) < '12-24' && d >= A);
  } else {
    const time = (smd > '01-13' && sOff <= -50) || (sOff >= 13 && sOff <= 34) || (sOff >= 62 && sat < A);
    if (!time) return null;
    days = [sat, ...[1, 2, 3, 4, 5].map((i) => sat - (6 - i) * DAY)].filter((d) => mmdd(d) > '01-13');
  }
  const OWN = (d) => { const m = mmdd(d); return (m >= '08-15' && m <= '08-22') || (m >= '09-08' && m <= '09-15') || m === '03-25' || m === '02-02' || m === '12-08'; };
  if (OWN(sat)) return null;
  const blocked = (d) => {
    const s = season(d), own = saintOf(d), m = mmdd(d);
    if (OWN(d) || s.privileged || s.strong || EMBER.has(s.id) || ['10-21', '06-26', '08-13', '11-13'].includes(m)) return true;
    if (OWNMASS.has(s.id)) return true; // a weekday with a Mass of its own (check)
    if (moves(new Date(d).getUTCFullYear()).placed.has(iso(d))) return true;
    return !!own && ['D', '9', '3r', 'v'].includes(rankOf(own[2])) && ['keep', 'lent', 'fast', 'sunday'].includes(verdict(d, own[2]));
  };
  const pick = days.find((d) => !blocked(d));
  if (pick !== t) return null;
  return mass(t === sat ? ATSAT : MOVED);
}

/** The plan for a date: { id, note[] } (the shape the Ambrosian calendar gives: see bookrite.js). */
export function sarumMass(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number), t = utc(y, m, d);
  const s = season(t), note = [...s.note], own = saintOf(t), mv = moves(y);
  const shared = (md) => (SHARED.has(md) ? ['Its Mass is in the same section as another feast: look for it in the text.'] : []);
  const moved = mv.placed.get(isoDate);
  const ownNote = [], lm = moved ? null : ladyMass(t), lady = lm?.[0] ? lm : null;
  if (own) {
    const [, name, md] = own, v = verdict(t, md), where = mv.went.get(isoDate);
    if (!moved && !lady && (v === 'keep' || v === 'lent' || v === 'fast' || v === 'sunday')) {
      const out = [`${name}.`, ...shared(md)];
      if (v === 'lent') out.push('In Lent the Mass of the fast is said as well, after None, at the high altar (rubric at the Annunciation).');
      if (v === 'fast') out.push('On an Ember day the Mass of the fast is said as well, after None (rubric at St Felix).');
      if (v === 'sunday') out.push(putOff(y).includes(t) ? 'The feast takes the Sunday, and the Sunday’s Mass is put off to the next Sunday (Breviary, De Dominicis et Festivitatibus).'
        : 'A feast with rulers of the choir takes the Sunday; the Sunday’s Mass is said in the chapter house (rubric at St Felix; Breviary, De Dominicis et Festivitatibus).');
      return { id: own[0], note: out };
    }
    const what = moved || (lady && v === 'keep') ? 'memory' : v;
    ownNote.push(what === 'vigil' ? `${name}: its Mass is said in the chapter house, with an Alleluia; the Sunday has the high Mass (rubric at St Andrew’s vigil).`
      : what === 'memory' ? `${name}: a memory only today${rankOf(md) === 'v' || lady ? ' (check)' : ''}.`
      : what === 'omit' ? `${name}: in this season nothing is said of it.`
      : what === 'historia' ? `${name}: a new “historia” begins at Matins today, so the feast is moved to ${where ? day(Date.parse(where)) : 'a later day (check)'} and the Sunday’s Mass is said (rubric at St Felix).`
      : `${name}: moved from today to ${where ? day(Date.parse(where)) : 'a later day (check)'}.`);
  }
  if (moved) {
    const [id, name, md] = moved.saint;
    return { id, note: [`${name}, moved from ${day(Date.parse(moved.from))}.`, ...shared(md), ...ownNote] };
  }
  if (lady) {
    return { id: lady[0], note: [lady[1], ...ownNote] };
  }
  return { id: s.id, note: [...note, ...(lm && !lm[0] ? [lm[1]] : []), ...ownNote] };
}

/** The Sarum Office of a date: the section of the Office (Part menu) that holds the day, { id, note[] }.
 *  A saint kept today: that month's Office of the saints; else the season's Matins lessons (sar-mat-*),
 *  whose Lauds and Vespers are in the section of the same season (sar-lv-*). */
export function sarumOffice(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number), t = utc(y, m, d);
  const mass = sarumMass(isoDate);
  const own = saintOf(t), key = own?.[0] === mass.id ? own[2] : Object.keys(SAINTS).find((k) => SAINTS[k][0] === mass.id);
  if (key) {
    const name = own?.[0] === mass.id ? own[1] : SAINTS[key][1];
    if (name === 'All Souls') return { id: 'sar-c-mortuorum', note: ['All Souls: the Office of the Dead.', ...mass.note.slice(1)] };
    // The book's year of the saints starts with St Andrew: his feast is in December's part.
    return { id: `sar-so-${key === '11-30' ? '12' : key.slice(0, 2)}`, seek: { name }, note: [`${name}: the page opens at this saint's Office in the month's Office of the saints where its heading is found (else look for it with Jump to), with the Common of the Saints where it sends you there.`, ...mass.note.slice(1)] };
  }
  const off = Math.round((t - easter(y)) / DAY), md = mmdd(t), adv = advent1(y);
  // Our Lady's days whose Mass is a Lady Mass (no saint's Mass above): the Conception, and the octave of her Nativity.
  const ladyDay = md === '12-08' ? 'The Conception of Our Lady' : md === '09-15' ? 'The Nativity of Our Lady' // the book gives its octave day no heading of its own: the feast (check)
   
    : md > '09-08' && md < '09-15' ? 'Within the octave of the Nativity of Our Lady' : '';
  if (ladyDay) return { id: `sar-so-${md.slice(0, 2)}`, seek: { name: ladyDay }, note: [`${ladyDay}: the page opens at its Office in the month's Office of the saints where its heading is found (else look for it with Jump to).`, ...mass.note.slice(1)] };
  if (t === adv) return { id: 'sar-c-adventus1', note: ['The first Sunday of Advent: the whole Office in order, from First Vespers on Saturday evening to Compline on Sunday.'] };
  if (t === adv + 7 * DAY) return { id: 'sar-c-adventus2', note: ['The second Sunday of Advent: the whole Office in order, from First Vespers on Saturday evening to Compline on Sunday.'] };
  const wk1 = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  for (const [w, nth] of [[1, 'first'], [2, 'second']]) {
    const n = Math.round((t - adv) / DAY) - 7 * (w - 1);
    if (n >= 1 && n <= 5) return { id: `sar-c-adventus${w}f${n + 1}`, note: [`${wk1[n - 1]} of the ${nth} week of Advent: the whole Office in order, from Matins to Compline.`] };
  }
  const g = t >= adv && md < '12-25' ? ['adventus', 'Advent']
    : md >= '12-25' || md <= '01-13' ? ['nativitas', 'Christmas to the octave of the Epiphany']
    : off < -63 ? ['epiphania', 'the weeks after the octave of the Epiphany']
    : off < -42 ? ['septuagesima', 'Septuagesima to Lent'] // Ash Wednesday to Saturday are in this section of the book
    : off < -7 ? ['quadragesima', 'Lent']
    : off < 0 ? ['hebdomada-sancta', 'Holy Week']
    : off < 39 ? ['pascha', 'Eastertide']
    : off <= 67 && off !== 63 ? ['ascensio', 'the Ascension to the octave of Corpus Christi']
    : ['historiae', 'the season after Trinity'];
  const wd = weekday(t), wk = (from) => Math.floor((t - from) / DAY / 7) + 1;
  const e1 = utc(y, 1, 14) + ((7 - weekday(utc(y, 1, 14))) % 7) * DAY; // the first Sunday after the octave of the Epiphany
  const w = { adventus: wk(adv), epiphania: wk(e1), septuagesima: wk(easter(y) - 63 * DAY), quadragesima: wk(easter(y) - 42 * DAY),
    'hebdomada-sancta': 1, pascha: Math.floor(off / 7) }[g[0]];
  return { id: `sar-mat-${g[0]}`, seek: w === undefined ? null : { w, wd },
    note: [`The Matins lessons of ${g[1]}: the page opens at the day where the book's headings show it (else look for it with Jump to). Its Lauds and Vespers are in “Laudes et Vesperæ” of the same season, and the psalms of the week under the Psalter Hours, in the Part menu.`] };
}

/** The book's day headings in a season's section, read as [week, weekday]: the week from its number (or word), else
 *  counted by the Sundays; the weekday from Dominica, Feria ii–vi or Sabbato (a heading of the week with no day: -1).
 *  Returns the index of the heading for seek = { w, wd }: that day's first, else the nearest day before it in that week. */
const NUM = { i: 1, prima: 1, ii: 2, secunda: 2, iii: 3, tertia: 3, iv: 4, iiii: 4, quarta: 4, v: 5, quinta: 5, vi: 6, sexta: 6 };
export function sarumSeek(labels, seek, en = []) {
  if (seek.name) return saintSeek(en, seek.name);
  let week = 0, prevSun = false, best = -1, near = -1, first = -1;
  labels.forEach((raw, i) => {
    const h = raw.toLowerCase().replace(/\bi v\b/g, 'iv').replace(/æ/g, 'ae');
    if (/^(lectio|ant|r\.|cap|hymn|oratio|psalm|ad matutinas de|servitium)/.test(h)) return;
    const f = [...h.matchAll(/\bferi(?:a|is) (ii|iii|iiii|iv|v|vi|secunda|tertia|quarta|quinta|sexta)\b/g)].pop(); // "Feriis iv. et v.: Feria quinta": the last
    const d = (/\bdominica\b/.test(h) && !/infra|vigil/.test(h)) || /^duplex festum/.test(h) ? 0 : f ? NUM[f[1]] - 1 : /\bsabbato\b/.test(h) ? 6 : /^(h?ebdomada|per ferias|peu ferias|jejunii)/.test(h) ? -1 : null;
    if (d === null) return;
    const n = h.match(/\b(?:dominica|h?ebdomad(?:a|ae)|ebdomam)(?: in)? (i|ii|iii|iv|v|prima|secunda|tertia|quarta|quinta)\b/);
    if (n) week = NUM[n[1]];
    else if (/sexagesim/.test(h)) week = 2;
    else if (/quinquagesim|cinerum|capite jejunii|^jejunii/.test(h)) week = 3;
    else if (/in passione/.test(h)) week = 5;
    else if (d === 0 && !prevSun && !/^duplex/.test(h)) week++; // Easter Day is week 0
    prevSun = d === 0;
    if (week !== seek.w) return;
    if (first < 0) first = i;
    if (d === seek.wd && (best < 0 || /quatuor temporum/.test(h))) best = i; // the first (Advent I's nine lessons before the week's), but the Ember day's own
    else if (best < 0 && d <= seek.wd && (d >= 0 || seek.wd > 0)) near = i;
  });
  return best >= 0 ? best : near >= 0 ? near : first;
}

/** A saint's heading in the month's Office of the saints, by the English name (its most telling word: "St Agnes, the
 *  second feast" → agnes): the eve, the octave or the translation only when the name says so. */
const COMMON_WORDS = new Set(['st', 'ss', 'the', 'of', 'and', 'day', 'octave', 'vigil', 'eve', 'feast', 'second', 'translation', 'his', 'companions', 'bishop', 'martyr', 'virgin', 'apostle', 'king', 'pope', 'abbot']);
function saintSeek(en, name) {
  const n = name.toLowerCase(), words = n.replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !COMMON_WORDS.has(w));
  const kind = (s) => (/\b(eve|vigil)\b/.test(s) ? 'eve' : /within the octave/.test(s) ? 'in' : /\boctave\b/.test(s) ? 'oct' : /\bsecond feast\b/.test(s) ? '2' : /\btranslation\b/.test(s) ? 'tr' : '');
  const want = kind(n);
  const hits = en.map((e, i) => [e.toLowerCase(), i]).filter(([e]) => words.some((w) => e.includes(w)));
  return (hits.find(([e]) => kind(e) === want) ?? hits.find(([e]) => !kind(e)) ?? (want ? null : hits[0]) ?? [, -1])[1]; // a feast with no title of its own: its eve (First Vespers)
}
