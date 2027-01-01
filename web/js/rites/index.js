// The rites other than the Roman (the Rite choice at the top of the page): their Mass and their
// Office, each from one or more editions. Everything else in the app is the Roman rite.
// A part is [id, { la, en }, blocks], like the blessings of the Ritual.
// Each rite's texts are loaded only when that rite is opened (loadRite): one rite's book need not
// fetch the others' (the Little Offices alone are about 1 MB).
// The Little Offices of Our Lady (Version → Little Office of Our Lady): the Latin from "A Big Book of Little
// Offices" (lobvm.com), each from the book named; scripts/py/lobvm.py. `year` is shown after the name; `undated`:
// the same every day (the date does not choose the part); `note`: shown after the name too.
const LOBVM = 'A Big Book of Little Offices (lobvm.com, 2025)';
const parvum = (year, book, parts, note = '') => ({ id: 'parvum', label: 'Little Office of Our Lady', year, note, undated: true,
  source: `${book}, as given in ${LOBVM}; English from Divinum Officium and the Douay-Rheims Bible, where they have the same Latin; elsewhere our own translation`, parts });

// Each dynamic import names its file in full (not through a helper), so the site's bundler sees and keeps it.
const imp = (p) => p.then((m) => m.PARVUM);
const LOAD = {
  ambrosian: async () => {
    const [{ AMBROSIAN_MASS, AMBROSIAN_OFFICE_1830 }, { AMB_HOURS }, PARVUM_AMB] = await Promise.all([import('./ambrosian.js'), import('./ambrosian-hours.js'), imp(import('./parvum-amb.js'))]);
    return {
      mass: [{ id: '1954', label: 'Missale Ambrosianum (1954)', source: 'Missale Ambrosianum (Milan, 1954)', parts: AMBROSIAN_MASS }],
      office: [{ id: '1830', label: 'Breviarium Ambrosianum (1830) and Diurnum (1882)', source: 'Diurnum Ambrosianum (Milan, 1882), pp. 1–27 (Prime to None); Breviarium Ambrosianum (Milan, 1830), Pars hiemalis, pp. 125–158 (Vespers and Compline); Liber Vesperalis (Milan, 1939), pp. 46–47 (Saturday prayers), 49 ff. (Advent), 91–98 (Christmas Vespers)', parts: [...AMB_HOURS, ...AMBROSIAN_OFFICE_1830] },
        parvum('1957', 'Breviarium Ambrosianum (1957)', PARVUM_AMB)],
    };
  },
  sarum: async () => {
    const [{ SARUM_SOURCE, SARUM_MASS, SARUM_OFFICE }, PARVUM_SARUM] = await Promise.all([import('./sarum.js'), imp(import('./parvum-sarum.js'))]);
    return {
      mass: [{ id: '1531', label: 'Missale ad usum Sarum', source: SARUM_SOURCE, parts: SARUM_MASS }],
      office: [{ id: '1531', label: 'Breviarium ad usum Sarum (1531)', source: 'Breviarium ad usum Sarum, fasc. II (1879, after the edition of 1531): Matins, Lauds, the Little Hours, Vespers and Compline of the week; fasc. I (1882): the Matins lessons and responsories of the Proper of the Season', parts: SARUM_OFFICE },
        parvum('15th century', 'A Sarum Book of Hours of the 15th century', PARVUM_SARUM, 'Matins and Lauds only')],
    };
  },
  // The Roman rite in Church Slavonic: the Mass only (the Office is not here).
  slavonic: async () => {
    const { SLAVONIC_SOURCE, slavonicParts } = await import('./slavonic.js');
    return {
      mass: [
        { id: '1927', label: 'Rimski misal (1927): Slavonic and translation', source: SLAVONIC_SOURCE, parts: slavonicParts(false) },
        { id: '1927-la', label: 'Rimski misal (1927): Slavonic and Latin', source: SLAVONIC_SOURCE, parts: slavonicParts(true) },
      ],
      office: [],
    };
  },
  // The Dominican and Cistercian rites show the day's texts (Divinum Officium); their Little Office is here.
  dominican: async () => ({ mass: [], office: [parvum('1952', 'Libellus Precum O.P. (1952)', await imp(import('./parvum-op.js')))] }),
  cistercian: async () => ({ mass: [], office: [parvum('1771', 'Breviarium Cisterciense (1771)', await imp(import('./parvum-cist.js')))] }),
  // The Monastic Little Office, under the Roman rite (Version menu, beside Divinum Officium's Roman one).
  monastic: async () => ({ mass: [], office: [parvum('1930', 'Breviarium Monasticum (1930)', await imp(import('./parvum-mon.js')), 'Monastic')] }),
  // Rites with only their Little Office here so far (Rite menu).
  carmelite: async () => ({ mass: [], office: [parvum('1939', 'Officium parvum B. M. V. iuxta ritum Ordinis Carmelitarum (1939)', await imp(import('./parvum-carm.js')))] }),
  carthusian: async () => ({ mass: [], office: [parvum('Carthusian', 'The Carthusian private Office of Our Lady (book not named)', await imp(import('./parvum-cart.js')))] }),
  lyon: async () => ({ mass: [], office: [parvum('1775', 'Breviarium Sanctae Lugdunensis Ecclesiae (1775)', await imp(import('./parvum-lyon.js')))] }),
  premonstratensian: async () => ({ mass: [], office: [parvum('1710', 'Breviarium ad usum Ordinis Praemonstratensis (1710)', await imp(import('./parvum-praem.js')))] }),
};

/** The rites loaded so far, by name: { mass: [editions], office: [editions] }. */
export const RITES = {};
const loading = {};
/** Load one rite (cached); a name that is not a rite gives undefined. */
export async function loadRite(name) {
  if (!LOAD[name]) return undefined;
  loading[name] ??= LOAD[name]().then((r) => (RITES[name] = r), (e) => { delete loading[name]; throw e; }); // a failed load is tried again next time
  return loading[name];
}
/** Every rite (the tests). */
export const loadAllRites = async () => { await Promise.all(Object.keys(LOAD).map(loadRite)); return RITES; };
