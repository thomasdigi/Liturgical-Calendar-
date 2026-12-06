// A feast's title simplified for finding its life (web/js/lives.js; also used by scripts/lives.ts):
// no accents, no "S."/"Ss.", no punctuation, lower case.
export function lifeKey(title) {
  return String(title)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/æ/gi, 'ae')
    .replace(/œ/gi, 'oe')
    .replace(/^\s*(commemoratio|in commemoratione)\s+/i, '')
    .toLowerCase()
    .replace(/\b(ss?|sanct\w*|b|beat\w*)\.?\s/g, ' ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The same first name in other languages, as English. */
const SAME = { jean: 'john', juan: 'john', joao: 'john', giovanni: 'john', johannes: 'john', joannes: 'john', pierre: 'peter', pedro: 'peter', pietro: 'peter', francois: 'francis', francesco: 'francis', francisco: 'francis', jacques: 'james', marie: 'mary', maria: 'mary', antony: 'anthony', antonio: 'anthony', antoine: 'anthony', louis: 'lewis', luigi: 'lewis', guillaume: 'william', joseph: 'joseph', giuseppe: 'joseph', jose: 'joseph' };

/** An English name word, spelt the same way whatever the book ("Anthony"/"Antony", "Sabas"/"Sabbas"); compare with `sameWord`. */
export const enStem = (w) => {
  const plain = w.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  return (SAME[plain] ?? plain).replace(/th/g, 't').replace(/ph/g, 'f').replace(/y/g, 'i').replace(/k/g, 'c').replace(/(.)\1/g, '$1').slice(0, 6);
};
/** The same name word: equal, or one the start of the other ("maur", "maurus") when 4 letters at least. */
export const sameWord = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));

/** The words of a saint's name in English: "St. Francis Xavier, Confessor" → ["francis", "xavier"] ("Pius X" keeps its number). */
export const enWords = (t) =>
  String(t).replace(/^(The Life of )?(St|Sts|Ss|SS|S|Saint|Saints|Blessed|B|Bl)\.?\s+/i, '').split(/,|\bor\b|\(/)[0]
    .split(/[\s-]+/).filter((w) => (w.length > 2 || /^[IVX]+\.?$/.test(w)) && !/^(the|and|of|von|van|de|del|der|di|da|du)$/i.test(w)).map(enStem).filter(Boolean);
