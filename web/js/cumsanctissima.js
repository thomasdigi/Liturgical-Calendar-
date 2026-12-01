// The Masses of saints that may be said on a day (Sacristan page, 1962 only):
// - the Masses "festive in a broader sense" of the Code of Rubrics (Rubricae generales Missalis
//   Romani 302–305): the Mass of a commemoration of the day, or of a saint or blessed whose entry
//   is in the Roman Martyrology that day, allowed on days of the IV class (303 b);
// - the decree Cum sanctissima (Congregation for the Doctrine of the Faith, 22 February 2020):
//   (n. 1) these Masses also on III class feasts, except the 70 feasts listed in its annex, and
//   on III class vigils of saints; (n. 2) also the Mass of any saint canonized after 26 July 1960,
//   on the day of their memorial in the universal Church; (n. 5) the Mass from the Common when
//   there is no proper one; (n. 8) the 70 feasts may be kept even on III class ferias of Lent and
//   Passiontide, with a commemoration of the feria.
// The Martyrology's saints (Roman Martyrology, 2004) and the Common of each are in
// web/js/saints/<MM>.js (made by scripts/martyrology-masses.ts from GCatholic's list).
import { easter } from './easter.js';

/** The 70 III class feasts that cannot be impeded or omitted (Cum sanctissima, n. 8 and annex). */
export const PROTECTED = {
  '01-17': 'S. Antonii Abb.', '01-20': 'Ss. Fabiani Papae et Sebastiani Mm.', '01-21': 'S. Agnetis Virg. et Mart.',
  '01-24': 'S. Timothei Ep. et Mart.', '01-25': 'In Conversione S. Pauli Ap.', '01-26': 'S. Polycarpi Ep. et Mart.',
  '01-27': 'S. Ioannis Chrysostomi Ep., Conf. et Eccl. Doct.', '01-29': 'S. Francisci Salesii Ep., Conf. et Eccl. Doct.',
  '01-31': 'S. Ioannis Bosco Conf.', '02-01': 'S. Ignatii Ep. et Mart.', '02-05': 'S. Agathae Virg. et Mart.',
  '02-06': 'S. Titi Ep. et Conf.', '03-06': 'Ss. Perpetuae et Felicitatis Mm.', '03-07': 'S. Thomae de Aquino Conf. et Eccl. Doct.',
  '03-09': 'S. Franciscae Romanae Vid.', '03-12': 'S. Gregorii I Papae, Conf. et Eccl. Doct.', '03-21': 'S. Benedicti Abb.',
  '03-24': 'S. Gabrielis Archang.', '04-11': 'S. Leonis I Papae, Conf. et Eccl. Doct.', '04-14': 'S. Iustini Mart.',
  '04-30': 'S. Catharinae Senensis Virg.', '05-02': 'S. Athanasii Ep., Conf. et Eccl. Doct.', '05-04': 'S. Monicae Vid.',
  '05-05': 'S. Pii V Papae et Conf.', '05-09': 'S. Gregorii Nazianzeni Ep., Conf. et Eccl. Doct.', '05-25': 'S. Gregorii VII Papae et Conf.',
  '05-26': 'S. Philippi Nerii Conf.', '06-05': 'S. Bonifatii Ep. et Mart.', '06-11': 'S. Barnabae Ap.',
  '06-13': 'S. Antonii de Padua Conf. et Eccl. Doct.', '06-14': 'S. Basilii Magni Ep., Conf. et Eccl. Doct.', '06-21': 'S. Aloisii Gonzagae Conf.',
  '06-30': 'In Commemoratione S. Pauli Ap.', '07-07': 'Ss. Cyrilli et Methodii Epp. et Cc.', '07-14': 'S. Bonaventurae Ep., Conf. et Eccl. Doct.',
  '07-19': 'S. Vincentii a Paulo Conf.', '07-22': 'S. Mariae Magdalenae Paenitentis', '07-29': 'S. Marthae Virg.',
  '07-31': 'S. Ignatii Conf.', '08-02': 'S. Alfonsi Mariae de Ligorio Ep., Conf. et Eccl. Doct.', '08-04': 'S. Dominici Conf.',
  '08-05': 'In Dedicatione S. Mariae ad Nives', '08-08': 'S. Ioannis Mariae Vianney Conf.', '08-12': 'S. Clarae Virg.',
  '08-20': 'S. Bernardi Abb. et Eccl. Doct.', '08-28': 'S. Augustini Ep., Conf. et Eccl. Doct.', '08-29': 'In Decollatione S. Ioannis Bapt.',
  '09-03': 'S. Pii X Papae et Conf.', '09-12': 'Ss. Nominis B. Mariae Virg.', '09-16': 'Ss. Cornelii et Cypriani Epp., Mm.',
  '09-27': 'Ss. Cosmae et Damiani Mm.', '09-30': 'S. Hieronymi Presb., Conf. et Eccl. Doct.', '10-02': 'Ss. Angelorum Custodum',
  '10-03': 'S. Teresiae a Iesu Infante Virg.', '10-04': 'S. Francisci Conf.', '10-06': 'S. Brunonis Conf.',
  '10-14': 'S. Callisti I Papae et Mart.', '10-15': 'S. Teresiae Virg.', '11-04': 'S. Caroli Ep. et Conf.',
  '11-11': 'S. Martini Ep. et Conf.', '11-14': 'S. Iosaphat Ep. et Mart.', '11-18': 'In Dedicatione Basilicarum Ss. Petri et Pauli App.',
  '11-22': 'S. Caeciliae Virg. et Mart.', '11-23': 'S. Clementis I Papae et Mart.', '11-24': 'S. Ioannis a Cruce Conf. et Eccl. Doct.',
  '12-03': 'S. Francisci Xaverii Conf.', '12-06': 'S. Nicolai Ep. et Conf.', '12-07': 'S. Ambrosii Ep., Conf. et Eccl. Doct.',
  '12-11': 'S. Damasi I Papae et Conf.', '12-13': 'S. Luciae Virg. et Mart.',
};

/**
 * Saints canonized after 26 July 1960 whose memorial is kept by the universal Church (the General
 * Roman Calendar), on that day (Cum sanctissima, n. 2). `year`: of the canonization.
 */
export const NEW_SAINTS = [
  { md: '02-08', year: 2000, common: 'v', name: { en: 'St Josephine Bakhita, Virgin', la: 'S. Iosephinae Bakhita Virg.', de: 'Hl. Josephine Bakhita, Jungfrau', fr: 'Ste Joséphine Bakhita, vierge', es: 'Sta. Josefina Bakhita, virgen', pt: 'Sta. Josefina Bakhita, virgem' } },
  { md: '05-10', year: 1970, common: 'd', name: { en: 'St John of Avila, Priest and Doctor', la: 'S. Ioannis de Avila Presb. et Eccl. Doct.', de: 'Hl. Johannes von Ávila, Priester und Kirchenlehrer', fr: 'St Jean d’Avila, prêtre et docteur', es: 'S. Juan de Ávila, presbítero y doctor', pt: 'S. João de Ávila, presbítero e doutor' } },
  { md: '05-21', year: 2000, common: 'mm', name: { en: 'St Christopher Magallanes, Priest, and Companions, Martyrs', la: 'S. Christophori Magallanes Presb. et Sociorum Mm.', de: 'Hl. Christophorus Magallanes, Priester, und Gefährten, Märtyrer', fr: 'St Christophe Magallanes, prêtre, et ses compagnons, martyrs', es: 'S. Cristóbal Magallanes, presbítero, y compañeros, mártires', pt: 'S. Cristóvão Magallanes, presbítero, e companheiros, mártires' } },
  { md: '05-29', year: 2018, common: 'pope', name: { en: 'St Paul VI, Pope', la: 'S. Pauli VI Papae', de: 'Hl. Paul VI., Papst', fr: 'St Paul VI, pape', es: 'S. Pablo VI, papa', pt: 'S. Paulo VI, papa' } },
  { md: '06-03', year: 1964, common: 'mm', name: { en: 'Sts Charles Lwanga and Companions, Martyrs', la: 'Ss. Caroli Lwanga et Sociorum Mm.', de: 'Hl. Karl Lwanga und Gefährten, Märtyrer', fr: 'St Charles Lwanga et ses compagnons, martyrs', es: 'Ss. Carlos Lwanga y compañeros, mártires', pt: 'Ss. Carlos Lwanga e companheiros, mártires' } },
  { md: '07-24', year: 1977, common: 'c', name: { en: 'St Sharbel Makhluf, Priest', la: 'S. Sarbelii Makhluf Presb.', de: 'Hl. Scharbel Machluf, Priester', fr: 'St Charbel Makhlouf, prêtre', es: 'S. Charbel Makhluf, presbítero', pt: 'S. Charbel Makhlouf, presbítero' } },
  { md: '08-02', year: 1962, common: 'c', name: { en: 'St Peter Julian Eymard, Priest', la: 'S. Petri Iuliani Eymard Presb.', de: 'Hl. Peter Julian Eymard, Priester', fr: 'St Pierre-Julien Eymard, prêtre', es: 'S. Pedro Julián Eymard, presbítero', pt: 'S. Pedro Julião Eymard, presbítero' } },
  { md: '08-09', year: 1998, common: 'vm', name: { en: 'St Teresa Benedicta of the Cross, Virgin and Martyr', la: 'S. Teresiae Benedictae a Cruce Virg. et Mart.', de: 'Hl. Teresia Benedicta vom Kreuz, Jungfrau und Märtyrin', fr: 'Ste Thérèse-Bénédicte de la Croix, vierge et martyre', es: 'Sta. Teresa Benedicta de la Cruz, virgen y mártir', pt: 'Sta. Teresa Benedita da Cruz, virgem e mártir' } },
  { md: '08-14', year: 1982, common: 'm', name: { en: 'St Maximilian Mary Kolbe, Priest and Martyr', la: 'S. Maximiliani Mariae Kolbe Presb. et Mart.', de: 'Hl. Maximilian Maria Kolbe, Priester und Märtyrer', fr: 'St Maximilien-Marie Kolbe, prêtre et martyr', es: 'S. Maximiliano María Kolbe, presbítero y mártir', pt: 'S. Maximiliano Maria Kolbe, presbítero e mártir' } },
  { md: '09-17', year: 2012, common: 'v', name: { en: 'St Hildegard of Bingen, Virgin and Doctor', la: 'S. Hildegardis Bingensis Virg. et Eccl. Doct.', de: 'Hl. Hildegard von Bingen, Jungfrau und Kirchenlehrerin', fr: 'Ste Hildegarde de Bingen, vierge et docteur', es: 'Sta. Hildegarda de Bingen, virgen y doctora', pt: 'Sta. Hildegarda de Bingen, virgem e doutora' } },
  { md: '09-20', year: 1984, common: 'mm', name: { en: 'Sts Andrew Kim Taegon, Priest, Paul Chong Hasang and Companions, Martyrs', la: 'Ss. Andreae Kim Taegon Presb., Pauli Chong Hasang et Sociorum Mm.', de: 'Hl. Andreas Kim Taegon, Priester, Paul Chong Hasang und Gefährten, Märtyrer', fr: 'Sts André Kim Taegon, prêtre, Paul Chong Hasang et leurs compagnons, martyrs', es: 'Ss. Andrés Kim Taegon, presbítero, Pablo Chong Hasang y compañeros, mártires', pt: 'Ss. André Kim Taegon, presbítero, Paulo Chong Hasang e companheiros, mártires' } },
  { md: '09-23', year: 2002, common: 'c', name: { en: 'St Pius of Pietrelcina, Priest', la: 'S. Pii de Pietrelcina Presb.', de: 'Hl. Pio von Pietrelcina, Priester', fr: 'St Pio de Pietrelcina, prêtre', es: 'S. Pío de Pietrelcina, presbítero', pt: 'S. Pio de Pietrelcina, presbítero' } },
  { md: '09-28', year: 1987, common: 'mm', name: { en: 'Sts Lawrence Ruiz and Companions, Martyrs', la: 'Ss. Laurentii Ruiz et Sociorum Mm.', de: 'Hl. Lorenzo Ruiz und Gefährten, Märtyrer', fr: 'St Laurent Ruiz et ses compagnons, martyrs', es: 'Ss. Lorenzo Ruiz y compañeros, mártires', pt: 'Ss. Lourenço Ruiz e companheiros, mártires' } },
  { md: '10-05', year: 2000, common: 'v', name: { en: 'St Faustina Kowalska, Virgin', la: 'S. Faustinae Kowalska Virg.', de: 'Hl. Faustyna Kowalska, Jungfrau', fr: 'Ste Faustine Kowalska, vierge', es: 'Sta. Faustina Kowalska, virgen', pt: 'Sta. Faustina Kowalska, virgem' } },
  { md: '10-11', year: 2014, common: 'pope', name: { en: 'St John XXIII, Pope', la: 'S. Ioannis XXIII Papae', de: 'Hl. Johannes XXIII., Papst', fr: 'St Jean XXIII, pape', es: 'S. Juan XXIII, papa', pt: 'S. João XXIII, papa' } },
  { md: '10-22', year: 2014, common: 'pope', name: { en: 'St John Paul II, Pope', la: 'S. Ioannis Pauli II Papae', de: 'Hl. Johannes Paul II., Papst', fr: 'St Jean-Paul II, pape', es: 'S. Juan Pablo II, papa', pt: 'S. João Paulo II, papa' } },
  { md: '11-03', year: 1962, common: 'c', name: { en: 'St Martin de Porres, Religious', la: 'S. Martini de Porres Conf.', de: 'Hl. Martin von Porres, Ordensmann', fr: 'St Martin de Porrès, religieux', es: 'S. Martín de Porres, religioso', pt: 'S. Martinho de Porres, religioso' } },
  { md: '11-24', year: 1988, common: 'mm', name: { en: 'Sts Andrew Dung-Lac, Priest, and Companions, Martyrs', la: 'Ss. Andreae Dung-Lac Presb. et Sociorum Mm.', de: 'Hl. Andreas Dung-Lac, Priester, und Gefährten, Märtyrer', fr: 'St André Dung-Lac, prêtre, et ses compagnons, martyrs', es: 'Ss. Andrés Dung-Lac, presbítero, y compañeros, mártires', pt: 'Ss. André Dung-Lac, presbítero, e companheiros, mártires' } },
  { md: '12-09', year: 2002, common: 'c', name: { en: 'St Juan Diego Cuauhtlatoatzin', la: 'S. Ioannis Didaci Cuauhtlatoatzin', de: 'Hl. Juan Diego Cuauhtlatoatzin', fr: 'St Juan Diego Cuauhtlatoatzin', es: 'S. Juan Diego Cuauhtlatoatzin', pt: 'S. Juan Diego Cuauhtlatoatzin' } },
];

/** The Commons of the 1962 Missal: name, the Introits to choose from, colour; in Paschaltide, martyrs' Masses. */
export const COMMONS = {
  pope: { name: 'Common of Supreme Pontiffs', introit: 'Si diligis me', color: 'white' },
  popem: { name: 'Common of Supreme Pontiffs (a Martyr)', introit: 'Si diligis me', color: 'red' },
  mb: { name: 'Common of a Martyr Bishop', introit: 'Statuit · Sacerdotes Dei', color: 'red', paschal: 'Protexisti' },
  m: { name: 'Common of a Martyr not a Bishop', introit: 'In virtute · Laetabitur iustus', color: 'red', paschal: 'Protexisti' },
  mm: { name: 'Common of several Martyrs', introit: 'Intret · Salus autem · Sapientiam', color: 'red', paschal: 'Sancti tui' },
  cb: { name: 'Common of a Confessor Bishop', introit: 'Statuit · Sacerdotes tui', color: 'white' },
  d: { name: 'Common of Doctors', introit: 'In medio Ecclesiae', color: 'white' },
  c: { name: 'Common of a Confessor not a Bishop', introit: 'Os iusti · Iustus ut palma', color: 'white' },
  a: { name: 'Common of Abbots', introit: 'Os iusti', color: 'white' },
  cc: { name: 'Common of Confessors (prayers in the plural)', introit: 'Os iusti · Statuit', color: 'white' },
  vm: { name: 'Common of a Virgin Martyr', introit: 'Loquebar · Me exspectaverunt', color: 'red' },
  v: { name: 'Common of a Virgin not a Martyr', introit: 'Dilexisti · Vultum tuum', color: 'white' },
  wm: { name: 'Common of a Martyr not a Virgin', introit: 'Me exspectaverunt', color: 'red' },
  w: { name: 'Common of Holy Women, neither Virgin nor Martyr', introit: 'Cognovi', color: 'white' },
  fm: { name: 'Common of a Virgin Martyr, or of a Martyr not a Virgin, as she was', introit: 'Me exspectaverunt · Loquebar', color: 'red' },
  f: { name: 'Common of a Virgin, or of Holy Women, as she was', introit: 'Dilexisti · Cognovi', color: 'white' },
  apr: { name: 'Its own Mass in the Missal', introit: '', color: 'red' },
  apw: { name: 'Its own Mass in the Missal', introit: '', color: 'white' },
};

const add = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Paschaltide (for the martyrs' Masses): Easter to the Saturday after Pentecost. */
export function paschaltide(date) {
  const e = easter(+date.slice(0, 4));
  return date >= e && date <= add(e, 55);
}

function dayClass(rank) {
  const r = (rank || '').toLowerCase();
  if (/\bi\. classis/.test(r)) return 1;
  if (/\bii\. classis/.test(r)) return 2;
  if (/\biii\. classis/.test(r)) return 3;
  return 4;
}

const FERIA = /feria|sabbato|dominica|hebdomad|quadrages|adventus|quattuor|cineres|infra octavam|post octavam|rogation|litani/i;
const VIGIL = /^\s*(in\s+)?vigili/i;

/**
 * May the Masses of saints be said today, and which? (1962 only; null otherwise.)
 * `mass`: the day's Mass in the ordo ({ title, rank, commemorations }).
 * Returns { ok, why, lentFeast?, impeded? }: `ok` for the Masses of the Martyrology, of the
 * commemorations and of the saints canonized after 1960; `lentFeast`: a protected feast that may
 * be kept on a Lenten feria (n. 8); `why`: the reason, in English (to translate).
 */
export function cumSanctissima(date, mass, version) {
  if (version !== '1962' || !mass) return null;
  const md = date.slice(5);
  const cls = dayClass(mass.rank);
  const title = mass.title || '';
  const feria = FERIA.test(title) && !/^\s*(s\.|ss\.|sanct)/i.test(title);
  if (cls <= 2) return { ok: false, why: cls === 1 ? 'A day of the I class: only the Mass of the day.' : 'A day of the II class: only the Mass of the day.' };
  if (cls === 4) return { ok: true, why: 'A day of the IV class: the Mass of a saint of the Martyrology, of a commemoration, or of a saint canonized after 1960 may be said (Rubrics of the Missal 302–303; Cum sanctissima n. 2).' };
  // III class.
  if (VIGIL.test(title)) return { ok: true, why: 'A vigil of the III class: these Masses may be said (Cum sanctissima n. 1).' };
  if (feria) {
    // A Lenten feria: a protected feast commemorated today may be kept as a feast (n. 8).
    const prot = PROTECTED[md];
    const lent = /quadrages|cineres|passionis/i.test(title);
    if (lent && prot && (mass.commemorations || []).length) {
      return { ok: false, lentFeast: prot, why: 'A III class feria: the Masses of other saints are not allowed. But the feast of the day, one of the 70 feasts of Cum sanctissima, may be kept with its Mass, with a commemoration of the feria (n. 8).' };
    }
    return { ok: false, why: 'A feria of the III class (Lent, Passiontide, Advent…): the Masses of saints are not allowed (Rubrics of the Missal 303 b).' };
  }
  if (PROTECTED[md]) {
    return { ok: false, impeded: true, why: 'One of the 70 III class feasts that cannot be impeded (Cum sanctissima n. 8): only its Mass. The Mass of another III class feast commemorated today may still be said (Rubrics of the Missal 303 a).' };
  }
  return { ok: true, why: 'A III class feast not among the 70 that cannot be impeded: the Mass of a saint of the Martyrology, of a commemoration, or of a saint canonized after 1960 may be said instead (Cum sanctissima nn. 1–2).' };
}

/** The saints of the Martyrology (2004) for a day: [[title, common], …]. */
export async function martyrologySaints(date) {
  const { default: month } = await import(`./saints/${date.slice(5, 7)}.js`);
  return month[date.slice(5)] ?? [];
}

/** The saints canonized after 1960 whose day it is. */
export const newSaints = (date) => NEW_SAINTS.filter((s) => s.md === date.slice(5));
