// The rites other than the Roman (the Rite choice at the top of the page): their Mass and their
// Office, each from one or more editions. Everything else in the app is the Roman rite.
// A part is [id, { la, en }, blocks], like the blessings of the Ritual.
import { AMBROSIAN_MASS, AMBROSIAN_OFFICE_1830 } from './ambrosian.js';
import { AMB_HOURS } from './ambrosian-hours.js';
import { SARUM_SOURCE, SARUM_MASS, SARUM_OFFICE } from './sarum.js';
import { SLAVONIC_SOURCE, slavonicParts } from './slavonic.js';
import { PARVUM as PARVUM_OP } from './parvum-op.js';
import { PARVUM as PARVUM_AMB } from './parvum-amb.js';
import { PARVUM as PARVUM_CIST } from './parvum-cist.js';
import { PARVUM as PARVUM_SARUM } from './parvum-sarum.js';

// The Little Offices of Our Lady (Version → Little Office of Our Lady): the Latin from "A Big Book of Little
// Offices" (lobvm.com), each from the book named; scripts/py/lobvm.py. `year` is shown after the name; `undated`:
// the same every day (the date does not choose the part); `note`: shown after the name too.
const LOBVM = 'A Big Book of Little Offices (lobvm.com, 2025)';
const parvum = (year, book, parts, note = '') => ({ id: 'parvum', label: 'Little Office of Our Lady', year, note, undated: true,
  source: `${book}, as given in ${LOBVM}; English from Divinum Officium and the Douay-Rheims Bible, where they have the same Latin`, parts });

export const RITES = {
  ambrosian: {
    mass: [{ id: '1954', label: 'Missale Ambrosianum (1954)', source: 'Missale Ambrosianum (Milan, 1954)', parts: AMBROSIAN_MASS }],
    office: [{ id: '1830', label: 'Breviarium Ambrosianum (1830) and Diurnum (1882)', source: 'Diurnum Ambrosianum (Milan, 1882), pp. 1–27 (Prime to None); Breviarium Ambrosianum (Milan, 1830), Pars hiemalis, pp. 125–158 (Vespers and Compline); Liber Vesperalis (Milan, 1939), pp. 46–47 (Saturday prayers), 49 ff. (Advent), 91–98 (Christmas Vespers)', parts: [...AMB_HOURS, ...AMBROSIAN_OFFICE_1830] },
      parvum('1957', 'Breviarium Ambrosianum (1957)', PARVUM_AMB)],
  },
  sarum: {
    mass: [{ id: '1531', label: 'Missale ad usum Sarum', source: SARUM_SOURCE, parts: SARUM_MASS }],
    office: [{ id: '1531', label: 'Breviarium ad usum Sarum (1531)', source: 'Breviarium ad usum Sarum, fasc. II (1879, after the edition of 1531), pp. 221–227', parts: SARUM_OFFICE },
      parvum('15th century', 'A Sarum Book of Hours of the 15th century', PARVUM_SARUM, 'Matins and Lauds only')],
  },
  // The Roman rite in Church Slavonic: the Mass only (the Office is not here).
  slavonic: {
    mass: [
      { id: '1927', label: 'Rimski misal (1927): Slavonic and translation', source: SLAVONIC_SOURCE, parts: slavonicParts(false) },
      { id: '1927-la', label: 'Rimski misal (1927): Slavonic and Latin', source: SLAVONIC_SOURCE, parts: slavonicParts(true) },
    ],
    office: [],
  },
  // The Dominican and Cistercian rites show the day's texts (Divinum Officium); their Little Office is here.
  dominican: { mass: [], office: [parvum('1952', 'Libellus Precum O.P. (1952)', PARVUM_OP)] },
  cistercian: { mass: [], office: [parvum('1771', 'Breviarium Cisterciense (1771)', PARVUM_CIST)] },
};
