// The rites other than the Roman (the Rite choice at the top of the page): their Mass and their
// Office, each from one or more editions. Everything else in the app is the Roman rite.
// A part is [id, { la, en }, blocks], like the blessings of the Ritual.
import { AMBROSIAN_MASS, AMBROSIAN_OFFICE_1830 } from './ambrosian.js';
import { AMB_HOURS } from './ambrosian-hours.js';
import { SARUM_SOURCE, SARUM_MASS, SARUM_OFFICE } from './sarum.js';
import { SLAVONIC_SOURCE, slavonicParts } from './slavonic.js';

export const RITES = {
  ambrosian: {
    mass: [{ id: '1954', label: 'Missale Ambrosianum (1954)', source: 'Missale Ambrosianum (Milan, 1954)', parts: AMBROSIAN_MASS }],
    office: [{ id: '1830', label: 'Breviarium Ambrosianum (1830) and Diurnum (1882)', source: 'Diurnum Ambrosianum (Milan, 1882), pp. 1–27 (Prime to None); Breviarium Ambrosianum (Milan, 1830), Pars hiemalis, pp. 125–158 (Vespers and Compline); Liber Vesperalis (Milan, 1939), pp. 46–47 (Saturday prayers), 49 ff. (Advent), 91–98 (Christmas Vespers)', parts: [...AMB_HOURS, ...AMBROSIAN_OFFICE_1830] }],
  },
  sarum: {
    mass: [{ id: '1531', label: 'Missale ad usum Sarum', source: SARUM_SOURCE, parts: SARUM_MASS }],
    office: [{ id: '1531', label: 'Breviarium ad usum Sarum (1531)', source: 'Breviarium ad usum Sarum, fasc. II (1879, after the edition of 1531), pp. 221–227', parts: SARUM_OFFICE }],
  },
  // The Roman rite in Church Slavonic: the Mass only (the Office is not here).
  slavonic: {
    mass: [
      { id: '1927', label: 'Rimski misal (1927): Slavonic and translation', source: SLAVONIC_SOURCE, parts: slavonicParts(false) },
      { id: '1927-la', label: 'Rimski misal (1927): Slavonic and Latin', source: SLAVONIC_SOURCE, parts: slavonicParts(true) },
    ],
    office: [],
  },
};
