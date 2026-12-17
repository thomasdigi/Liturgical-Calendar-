/**
 * The saints of each day in the Roman Martyrology of 2004 (Martyrologium Romanum, editio altera),
 * each with the Common its Mass is taken from and the colour, for the Sacristan page: the Masses
 * "festive in a broader sense" (Rubricae generales Missalis Romani 302 c, 305 b), which the decree
 * Cum sanctissima (2020) also allows on many III class days.
 *
 * Source: the title lines of the Martyrology's entries (name and state of life: "Saint Hugh,
 * bishop of Grenoble", "Saints Agape and Chionia, virgins and martyrs") as listed in English by
 * GCatholic (https://gcatholic.org/saints/data/martyrology2004-1a.htm …), kept in
 * scripts/sources/martyrology2004.json. Saints only: a Blessed's Mass needs a particular grant.
 * The Common is read from the title.
 *
 *   npx tsx scripts/martyrology-masses.ts   writes web/js/saints/<MM>.js (committed)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = resolve(ROOT, 'scripts/sources/martyrology2004.json');
const OUT = resolve(ROOT, 'web/js/saints');

/** The Commons of the 1962 Missal (codes used by web/js/cumsanctissima.js). */
export type Common =
  | 'pope' // Common of Supreme Pontiffs: Si diligis me (white)
  | 'popem' // the same, for a Pope and Martyr (red)
  | 'mb' // a Martyr Bishop: Statuit / Sacerdotes Dei
  | 'm' // a Martyr not a Bishop: In virtute / Laetabitur iustus
  | 'mm' // several Martyrs: Intret / Salus autem / Sapientiam
  | 'cb' // a Confessor Bishop: Statuit / Sacerdotes tui
  | 'd' // Doctors: In medio
  | 'c' // a Confessor not a Bishop: Os iusti / Iustus ut palma
  | 'a' // Abbots: Os iusti
  | '?' // not certain from the entry: no Mass or colour is given, the reader is asked to check
  | 'vm' // a Virgin Martyr: Loquebar / Me exspectaverunt
  | 'v' // a Virgin not a Martyr: Dilexisti / Vultum tuum
  | 'wm' // a Martyr not a Virgin: Me exspectaverunt
  | 'w' // neither Virgin nor Martyr: Cognovi
  | 'apr' // an Apostle or Evangelist: the proper Mass in the Missal (red)
  | 'apw'; // St John, Apostle and Evangelist: the proper Mass (white)

/** First names ending in -a that are men's ("Saint Luca", "Saint Beda"…), and women's names not ending in -a. */
const MEN_A = new Set(['Andrea', 'Artema', 'Ascla', 'Attala', 'Barsamya', 'Battista', 'Beda', 'Besa', 'Eata', 'Elia', 'Elisha', 'Enda', 'Fachtna', 'Fandila', 'Gonzaga', 'Hosea', 'Jaoua', 'Josemaría', 'Joshua', 'Leoluca', 'Luca', 'Niceta', 'Nicola', 'Papa', 'Sandila', 'Sola', 'Tôma', 'Trasea', 'Witta', 'Zaccaria', 'Zama']);
const WOMEN = new Set(['Agnes', 'Agnès', 'Margaret', 'Marguerite', 'Elizabeth', 'Elisabeth', 'Isabel', 'Catherine', 'Katharine', 'Kateri', 'Bridget', 'Brigid', 'Clare', 'Claire', 'Jeanne', 'Joan', 'Jane', 'Louise', 'Rose', 'Frances', 'Françoise', 'Hildegard', 'Gertrude', 'Mechtilde', 'Mathilde', 'Matilda', 'Ursula', 'Lucy', 'Irene', 'Marie', 'Reine', 'Ève', 'Waltrude', 'Monégonde', 'Phoebe', 'Céline', 'Godelieve', 'Myrope', 'Heliconis', 'Gundenis', 'Benilde', 'Julienne', 'Bernadette', 'Thérèse', 'Hedwig', 'Adelaide', 'Adélaïde', 'Begge', 'Ivette', 'Odile', 'Aldegonde', 'Gudule', 'Goedele', 'Pharaïldis', 'Pauline', 'Bathilde', 'Radegonde', 'Clotilde', 'Geneviève', 'Genevieve', 'Colette', 'Germaine', 'Austreberthe', 'Salaberge', 'Isberge', 'Ermengarde', 'Edith', 'Ethelburga', 'Mildred', 'Winifred', 'Frideswide', 'Osith', 'Hilda', 'Ebba', 'Werburgh', 'Agathe', 'Lutgarde', 'Juliane', 'Émilie', 'Madeleine', 'Sophie', 'Philippine', 'Jeanne-Antide', 'Euphrasie', 'Faustine', 'Bertille', 'Opportune', 'Aurélie', 'Libérate', 'Nathalie', 'Ruth']);
/** Is the saint named first a woman? */
function isWoman(t: string): boolean {
  const name = /^Saints? ([^ ,’']+)/.exec(t)?.[1] ?? '';
  if (MEN_A.has(name)) return false;
  return WOMEN.has(name) || /a$/.test(name);
}

/** Words that show the saint is a woman (the titles give the state of life). */
const WOMAN = /\b(virgins?|widow|abbess|nun|queen|empress|princess|wife|mother|matron|laywoman|woman|women|sister|penitnent|prioress|religious woman)\b/i;

/**
 * The Common of a saint's Mass, from the title of the entry ("Saint Celsus, bishop of Armagh",
 * "Saints Agape and Chionia, virgins and martyrs"); null when the Missal has none (a prophet…).
 */
export function classify(title: string): Common | null {
  const t = title.replace(/\s+/g, ' ').replace(/\bvirign/gi, 'virgin').trim();
  // What is said of the saint: after the name ("Saint Hugh, bishop of Grenoble" → "bishop of Grenoble").
  const role = t.includes(',') ? t.slice(t.indexOf(',') + 1) : '';
  if (/\bprophet|\bpatriarch\b(?! of)|\bking of (israel|judah)|maccabe|righteous/i.test(t)) return null;
  if (/\b(apostles?|evangelists?)\b/i.test(role) && !/\bof the\b|\bapostle of\b/i.test(role)) return /^saint john,/i.test(t) ? 'apw' : 'apr';
  const several = /^(saints|holy |\d+ holy )/i.test(t) || /\b(companions|martyrs)\b/i.test(role);
  const martyr = /martyr/i.test(t);
  const first = role.split(/\band\b|,/).find((x) => x.trim()) ?? '';
  // Said of the saint ("mother of Emperor Constantine": the emperor is someone else).
  const male = /\b(bishop|priest|deacon|monk|abbot|king|emperor|father|hermit|layman|friar|brother|count|duke)\b/i.test(first.split(/\bof\b/)[0]);
  // A woman: so described, or by her name.
  const woman = !male && (WOMAN.test(role.split(/\band\b/)[0]) || isWoman(t));
  // Abbesses and nuns: the Common of Virgins (unless widows).
  const virgin = /\bvirgins?\b/i.test(role) || (woman && /\b(abbess|nun|prioress)\b/i.test(role) && !/\bwidow\b/i.test(role));
  if (several) {
    if (martyr) return 'mm';
    if (virgin) return 'v';
    if (/doctors? of the church/i.test(role)) return 'd';
    return '?';
  }
  if (woman || virgin) {
    // Married or widowed: neither Virgin nor Martyr's Common; a religious: a Virgin's; else unknown.
    const married = /\b(widow|wife|mother|queen|empress|princess|countess|duchess|matron|married)\b/i.test(role);
    const religious = virgin || /\b(religious|nun|abbess|prioress|founder|foundress|sister|recluse|anchorite|consecrated)\b/i.test(role);
    // A woman known only by her name, or whose state isn't given: not certain.
    if (!virgin && !married && !WOMAN.test(role)) return '?';
    if (martyr) return virgin ? 'vm' : married ? 'wm' : '?';
    return married ? 'w' : religious ? 'v' : '?';
  }
  if (/\bpope\b/i.test(role)) return martyr ? 'popem' : 'pope';
  if (/\b(bishop|archbishop|patriarch|cardinal and bishop)\b/i.test(role)) {
    if (martyr) return 'mb';
    return /doctor of the church/i.test(role) ? 'd' : 'cb';
  }
  if (martyr) return 'm';
  if (/doctor of the church/i.test(role)) return 'd';
  if (/\babbot\b/i.test(role)) return 'a';
  return 'c';
}

/**
 * Saints the title leaves uncertain, settled by the Martyrology of the 1962 books (Divinum Officium's Latin text,
 * horas/Latin/Martyrologium/MM-DD.txt): "virginis et martyris" → a Virgin Martyr; "martyris" only, or a wife,
 * mother or widow → a Martyr not a Virgin (as the Missal's St Sabina, 29 August); "virginis" only → a Virgin; a
 * "religiosa femina" or widow, not a martyr → neither; "confessorum" → Confessors; Philemon and Apphia, stoned
 * together → several Martyrs. Key: "MM-DD Name" (a word of the 2004 title).
 */
const OLD_MARTYROLOGY: Record<string, Common> = {
  '01-18 Prisca': 'vm', '01-23 Emerenziana': 'vm', '01-30 Martina': 'vm', '05-07 Domitilla': 'vm', '06-13 Felicola': 'vm',
  '08-11 Susanna': 'vm', '09-16 Euphemia': 'vm', '09-22 Emerita': 'vm', '11-23 Lucrecia': 'vm', '11-24 Firmina': 'vm',
  '12-02 Bibiana': 'vm', '12-25 Eugenia': 'vm', '03-31 Balbina': 'v',
  '05-04 Antonina': 'wm', '05-28 Heliconis': 'wm', '06-15 Benilde': 'wm', '07-05 Cyrilla': 'wm', '07-13 Myrope': 'wm',
  '07-30 Julitta': 'wm', '08-29 Sabina': 'wm', '10-12 Domnina': 'wm', '10-30 Eutropia': 'wm', '11-23 Felicita': 'wm',
  '12-25 Anastasia': 'wm',
  '07-02 Monégonde': 'w', '10-15 Hedwig': 'w', '02-27 Procopius': 'c', '11-22 Philemon': 'mm',
  '03-13 Christina': 'vm', '05-20 Aurea': 'vm', '06-27 Gundenis': 'vm', '09-07 Reine': 'vm', '10-05 Caritina': 'vm',
  '03-25 Matrona': 'wm', '07-08 Glyceria': 'wm', '08-02 Centola': 'wm', '11-23 Mustiola': 'wm',
  '05-20 Lydia': 'w', '09-03 Phoebe': 'w', '12-31 Melania': 'w', '04-08 Herodion': 'c',
  '02-08 Quinta': 'wm', // "Coïnthæ Mártyris"
  '09-22 Basilia': 'vm', '10-03 Candida': 'vm', // Basilla (20 May) and Candida (29 Aug) of Rome, "Vírginis et Mártyris" (check: same saint)
};
/** Groups the 2004 title itself settles: men, none a martyr, all hermits, monks, priests or deacons (Confessors), or
 *  bishops (Confessor Bishops); and for the old Martyrology, Hesychius and companions, bishops and martyrs (11-26 there). */
const BY_TITLE: Record<string, Common> = {
  '03-26 Baronzio': 'c', '04-26 Guglielmo': 'c', '06-04 Nicola': 'c', '07-17 Zorard': 'c', '07-21 Simeon': 'c',
  '07-25 Beatus': 'c', '08-01 Friard': 'c', '09-02 Alberto': 'c', '09-28 Chunialdus': 'c', '10-16 Amand': 'c',
  '08-31 Nicodemus': 'c', '02-17 founders': 'c',
  '07-16 Monulphe': 'cb', '02-03 Tigride': 'cb', '11-13 Florido': 'cb', '07-27 Gorazd': 'cb', '02-14 Methodius': 'cb',
  '11-25 Hesychius': 'mm',
};
/**
 * Saints settled from what is commonly known of their lives, not from the Martyrology's words (check): married women
 * and widows (neither Virgin nor Martyr, or Martyr not a Virgin); nuns and founders never married (Virgins); the
 * Chinese martyrs named "…shi" (the form of a married woman's name) and other married martyrs.
 */
const KNOWN: Record<string, Common> = {
  '02-02 Lestonnac': 'w', '12-23 Youville': 'w', '07-23 Bridget': 'w', '11-17 Elizabeth': 'w', '09-15 Genova': 'w',
  '03-21 Cambiagio': 'w', '06-23 Oignies': 'w', '04-09 Waltrude': 'w', '07-14 Toscana': 'w', '10-21 Céline': 'w',
  '02-22 Cortona': 'w', '04-01 Egypt': 'w', '04-24 Clopas': 'w',
  '02-02 Kasper': 'v', '02-02 Mantovani': 'v', '03-03 Verzeri': 'v', '03-02 Guerrero': 'v', '03-25 Filippini': 'v',
  '05-14 Mazzarello': 'v', '06-24 García Zavala': 'v', '07-09 Pauline': 'v', '07-13 Barbieri': 'v', '09-19 Rodat': 'v',
  '02-20 Jacinta': 'v',
  '07-29 Martha': 'v', '01-26 Timothy': 'mb', '11-16 Léocade': 'c',
  '05-26 Felicissima': 'vm', '08-04 Ia': 'vm', '07-20 Fu Guilin': 'vm', '03-14 Paulina': 'w', '03-14 Ève': 'v',
  '01-26 Xenophon': 'c', '05-30 Emmelia': 'c', '07-08 Aquila': 'c', '09-23 Zechariah': 'c', '07-28 Prochorus': 'mm',
  '09-29 Michael': 'apw', // the Archangels: St Michael's own Mass
  '03-01 Cao Guiying': 'wm', '06-15 Cui Lianshi': 'wm', '06-28 Du Zhaoshi': 'wm', '07-07 Guo Lishi': 'wm',
  '07-16 Zhang Heshi': 'wm', '07-22 Wang Lishi': 'wm', '11-23 Yu So-sa': 'wm', '03-25 Clitherow': 'wm',
  '09-16 Ludmila': 'wm', '08-07 Afra': 'wm', '07-30 Godelieve': 'wm',
};
const settled = (md: string, title: string): Common | undefined =>
  Object.entries({ ...OLD_MARTYROLOGY, ...BY_TITLE, ...KNOWN }).find(([k]) => k.startsWith(md) && title.includes(k.slice(6)))?.[1];

if (import.meta.url === `file://${process.argv[1]}`) {
  const days: Record<string, string[]> = JSON.parse(readFileSync(SRC, 'utf8'));
  mkdirSync(OUT, { recursive: true });
  const counts: Record<string, number> = {};
  for (let m = 1; m <= 12; m++) {
    const mm = String(m).padStart(2, '0');
    const month: Record<string, [string, Common][]> = {};
    for (const [md, titles] of Object.entries(days)) {
      if (!md.startsWith(`${mm}-`)) continue;
      const list: [string, Common][] = [];
      for (const title of titles) {
        let c = classify(title);
        if (c === '?') c = settled(md, title) ?? c;
        counts[c ?? 'none'] = (counts[c ?? 'none'] ?? 0) + 1;
        if (c) list.push([title, c]);
      }
      if (list.length) month[md] = list;
    }
    writeFileSync(resolve(OUT, `${mm}.js`), `// The saints of the Roman Martyrology (2004), with the Common of their Mass in the 1962 Missal.\n// From GCatholic's list (gcatholic.org); made by scripts/martyrology-masses.ts.\nexport default ${JSON.stringify(month)};\n`);
  }
  console.log(counts);
}
