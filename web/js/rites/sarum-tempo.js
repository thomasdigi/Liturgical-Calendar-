// The Matins lessons and responsories, and the Lauds and Vespers propers, of the Sarum Proper of the Season: see scripts/py/sartempo.py.
// Each season is in web/sarum/<id>.json and is loaded when it is opened. Generated file: do not edit by hand.
const L = (id) => () => fetch(`sarum/${id}.json`).then((r) => r.json());
export const SARUM_TEMPO = [
  ['sar-mat-adventus', {"la": "Matutinæ lectiones: Adventus", "en": "Matins lessons: Advent"}, L('sar-mat-adventus')],
  ['sar-mat-nativitas', {"la": "Matutinæ lectiones: a Nativitate ad octavam Epiphaniæ", "en": "Matins lessons: Christmas to the octave of the Epiphany"}, L('sar-mat-nativitas')],
  ['sar-mat-epiphania', {"la": "Matutinæ lectiones: post octavam Epiphaniæ", "en": "Matins lessons: after the octave of the Epiphany"}, L('sar-mat-epiphania')],
  ['sar-mat-septuagesima', {"la": "Matutinæ lectiones: a Septuagesima ad Quadragesimam", "en": "Matins lessons: Septuagesima to the first Sunday of Lent"}, L('sar-mat-septuagesima')],
  ['sar-mat-quadragesima', {"la": "Matutinæ lectiones: Quadragesima", "en": "Matins lessons: Lent"}, L('sar-mat-quadragesima')],
  ['sar-mat-hebdomada-sancta', {"la": "Matutinæ lectiones: Hebdomada sancta", "en": "Matins lessons: Holy Week"}, L('sar-mat-hebdomada-sancta')],
  ['sar-mat-pascha', {"la": "Matutinæ lectiones: tempus paschale", "en": "Matins lessons: Easter to the Ascension"}, L('sar-mat-pascha')],
  ['sar-mat-ascensio', {"la": "Matutinæ lectiones: ab Ascensione ad octavam Corporis Christi", "en": "Matins lessons: Ascension, Pentecost, Trinity, Corpus Christi"}, L('sar-mat-ascensio')],
  ['sar-mat-historiae', {"la": "Matutinæ lectiones: post Trinitatem (historiæ)", "en": "Matins lessons: after Trinity (the histories)"}, L('sar-mat-historiae')],
  ['sar-mat-dedicatio', {"la": "Matutinæ lectiones: Dedicatio ecclesiæ", "en": "Matins lessons: the Dedication of a church"}, L('sar-mat-dedicatio')],
  ['sar-lv-adventus', {"la": "Laudes et Vesperæ: Adventus", "en": "Lauds and Vespers: Advent"}, L('sar-lv-adventus')],
  ['sar-lv-nativitas', {"la": "Laudes et Vesperæ: a Nativitate ad octavam Epiphaniæ", "en": "Lauds and Vespers: Christmas to the octave of the Epiphany"}, L('sar-lv-nativitas')],
  ['sar-lv-epiphania', {"la": "Laudes et Vesperæ: post octavam Epiphaniæ", "en": "Lauds and Vespers: after the octave of the Epiphany"}, L('sar-lv-epiphania')],
  ['sar-lv-septuagesima', {"la": "Laudes et Vesperæ: a Septuagesima ad Quadragesimam", "en": "Lauds and Vespers: Septuagesima to the first Sunday of Lent"}, L('sar-lv-septuagesima')],
  ['sar-lv-quadragesima', {"la": "Laudes et Vesperæ: Quadragesima", "en": "Lauds and Vespers: Lent"}, L('sar-lv-quadragesima')],
  ['sar-lv-hebdomada-sancta', {"la": "Laudes et Vesperæ: Hebdomada sancta", "en": "Lauds and Vespers: Holy Week"}, L('sar-lv-hebdomada-sancta')],
  ['sar-lv-pascha', {"la": "Laudes et Vesperæ: tempus paschale", "en": "Lauds and Vespers: Easter to the Ascension"}, L('sar-lv-pascha')],
  ['sar-lv-ascensio', {"la": "Laudes et Vesperæ: ab Ascensione ad octavam Corporis Christi", "en": "Lauds and Vespers: Ascension, Pentecost, Trinity, Corpus Christi"}, L('sar-lv-ascensio')],
  ['sar-lv-historiae', {"la": "Laudes et Vesperæ: post Trinitatem", "en": "Lauds and Vespers: after Trinity"}, L('sar-lv-historiae')],
  ['sar-lv-dedicatio', {"la": "Laudes et Vesperæ: Dedicatio ecclesiæ", "en": "Lauds and Vespers: the Dedication of a church"}, L('sar-lv-dedicatio')],
];
export const SARUM_SANCT = [
  ['sar-so-12', {"la": "Officium Sanctorum: December", "en": "Office of the saints: December"}, L('sar-so-12')],
  ['sar-so-01', {"la": "Officium Sanctorum: Januarius", "en": "Office of the saints: January"}, L('sar-so-01')],
  ['sar-so-02', {"la": "Officium Sanctorum: Februarius", "en": "Office of the saints: February"}, L('sar-so-02')],
  ['sar-so-03', {"la": "Officium Sanctorum: Martius", "en": "Office of the saints: March"}, L('sar-so-03')],
  ['sar-so-04', {"la": "Officium Sanctorum: Aprilis", "en": "Office of the saints: April"}, L('sar-so-04')],
  ['sar-so-05', {"la": "Officium Sanctorum: Maius", "en": "Office of the saints: May"}, L('sar-so-05')],
  ['sar-so-06', {"la": "Officium Sanctorum: Junius", "en": "Office of the saints: June"}, L('sar-so-06')],
  ['sar-so-07', {"la": "Officium Sanctorum: Julius", "en": "Office of the saints: July"}, L('sar-so-07')],
  ['sar-so-08', {"la": "Officium Sanctorum: Augustus", "en": "Office of the saints: August"}, L('sar-so-08')],
  ['sar-so-09', {"la": "Officium Sanctorum: September", "en": "Office of the saints: September"}, L('sar-so-09')],
  ['sar-so-10', {"la": "Officium Sanctorum: October", "en": "Office of the saints: October"}, L('sar-so-10')],
  ['sar-so-11', {"la": "Officium Sanctorum: November", "en": "Office of the saints: November"}, L('sar-so-11')],
  ['sar-sanct-lessons', {la: 'Lectiones Sanctorum ad Matutinas', en: 'Matins lessons of the saints (Latin)'}, L('sar-sanct-lessons')],
  ['sar-sanct-collects', {la: 'Orationes Sanctorum', en: 'Collects of the saints'}, L('sar-sanct-collects')],
];
export const SARUM_COMM = [
  ['sar-c-completoria', {"la": "Ordo Completorii per annum", "en": "Compline through the year (the twenty-two forms)"}, L('sar-c-completoria')],
  ['sar-c-letania', {"la": "Septem Psalmi Pœnitentiales et Letania", "en": "The seven penitential psalms and the Litany"}, L('sar-c-letania')],
  ['sar-c-commune', {"la": "Commune Sanctorum", "en": "The Common of the Saints"}, L('sar-c-commune')],
  ['sar-c-mortuorum', {"la": "Officium Mortuorum", "en": "The Office of the Dead"}, L('sar-c-mortuorum')],
  ['sar-c-servitium', {"la": "Servitium beatæ Mariæ", "en": "The service of Our Lady through the year"}, L('sar-c-servitium')],
  ['sar-c-benedictiones', {"la": "Benedictiones ad Matutinas", "en": "The blessings before the Matins lessons"}, L('sar-c-benedictiones')],
];
