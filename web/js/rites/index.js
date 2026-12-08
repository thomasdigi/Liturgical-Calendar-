// The rites other than the Roman (the Rite choice at the top of the page): their Mass and their
// Office, each from one or more editions. Everything else in the app is the Roman rite.
// A part is [id, { la, en }, blocks], like the blessings of the Ritual.
import { AMBROSIAN_SOURCE, AMBROSIAN_MASS, AMBROSIAN_OFFICE_1830 } from './ambrosian.js';
import { SARUM_SOURCE, SARUM_MASS, SARUM_OFFICE } from './sarum.js';

export const RITES = {
  ambrosian: {
    mass: [{ id: '1954', label: 'Missale Ambrosianum (1954)', source: AMBROSIAN_SOURCE, parts: AMBROSIAN_MASS }],
    office: [{ id: '1830', label: 'Breviarium Ambrosianum (1830)', source: 'Breviarium Ambrosianum (Milan, 1830), Pars hiemalis, pp. 153–158', parts: AMBROSIAN_OFFICE_1830 }],
  },
  sarum: {
    mass: [{ id: '1531', label: 'Missale ad usum Sarum', source: SARUM_SOURCE, parts: SARUM_MASS }],
    office: [{ id: '1531', label: 'Breviarium ad usum Sarum (1531)', source: 'Breviarium ad usum Sarum, fasc. II (1879, after the edition of 1531), pp. 221–227', parts: SARUM_OFFICE }],
  },
};
