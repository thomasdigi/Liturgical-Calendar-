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
  | 'cc' // several Confessors (no Common of its own: a Confessor's, the prayers in the plural)
  | 'vm' // a Virgin Martyr: Loquebar / Me exspectaverunt
  | 'v' // a Virgin not a Martyr: Dilexisti / Vultum tuum
  | 'wm' // a Martyr not a Virgin: Me exspectaverunt
  | 'w' // neither Virgin nor Martyr: Cognovi
  | 'apr' // an Apostle or Evangelist: the proper Mass in the Missal (red)
  | 'apw' // St John, Apostle and Evangelist: the proper Mass (white)
  | 'fm' // a woman Martyr, her state not given: a Virgin Martyr's or a Martyr's not a Virgin, as she was
  | 'f'; // a woman, her state not given: a Virgin's or a Holy Woman's, as she was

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
    return 'cc';
  }
  if (woman || virgin) {
    // Married or widowed: neither Virgin nor Martyr's Common; a religious: a Virgin's; else unknown.
    const married = /\b(widow|wife|mother|queen|empress|princess|countess|duchess|matron|married)\b/i.test(role);
    const religious = virgin || /\b(religious|nun|abbess|prioress|founder|foundress|sister|recluse|anchorite|consecrated)\b/i.test(role);
    if (martyr) return virgin ? 'vm' : married ? 'wm' : 'fm';
    return married ? 'w' : religious ? 'v' : 'f';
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
        const c = classify(title);
        counts[c ?? 'none'] = (counts[c ?? 'none'] ?? 0) + 1;
        if (c) list.push([title, c]);
      }
      if (list.length) month[md] = list;
    }
    writeFileSync(resolve(OUT, `${mm}.js`), `// The saints of the Roman Martyrology (2004), with the Common of their Mass in the 1962 Missal.\n// From GCatholic's list (gcatholic.org); made by scripts/martyrology-masses.ts.\nexport default ${JSON.stringify(month)};\n`);
  }
  console.log(counts);
}
