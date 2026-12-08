// The three scripts of the Roman rite in Church Slavonic (the Rite "Roman (Slavonic)"): a text is
// stored once, in Latin letters (the usual scholarly transliteration of Old Church Slavonic), and
// shown in Latin letters, in Glagolitic or in Cyrillic. One letter maps to one letter; a few Latin
// pairs stand for one Slavonic letter (št, ju, ję, jǫ). Where such a pair is two letters in the book,
// write a "|" between them (j|u); the "|" is never shown.
//
// Check, once the books are here: the Croatian Glagolitic books write some letters their own way
// (the jer as an apostrophe, one "i" for both i-letters, no ы); the table may need a Croatian setting.

/** Latin transliteration → [Glagolitic small letter, Cyrillic small letter]. Longest first. */
const TABLE = [
  ['št', 'ⱋ', 'щ'], ['jǫ', 'ⱙ', 'ѭ'], ['ję', 'ⱗ', 'ѩ'], ['ju', 'ⱓ', 'ю'],
  ['a', 'ⰰ', 'а'], ['b', 'ⰱ', 'б'], ['v', 'ⰲ', 'в'], ['g', 'ⰳ', 'г'], ['d', 'ⰴ', 'д'], ['e', 'ⰵ', 'е'],
  ['ž', 'ⰶ', 'ж'], ['ʒ', 'ⰷ', 'ѕ'], ['z', 'ⰸ', 'з'], ['ï', 'ⰹ', 'і'], ['i', 'ⰻ', 'и'], ['đ', 'ⰼ', 'ꙉ'],
  ['k', 'ⰽ', 'к'], ['l', 'ⰾ', 'л'], ['m', 'ⰿ', 'м'], ['n', 'ⱀ', 'н'], ['o', 'ⱁ', 'о'], ['p', 'ⱂ', 'п'],
  ['r', 'ⱃ', 'р'], ['s', 'ⱄ', 'с'], ['t', 'ⱅ', 'т'], ['u', 'ⱆ', 'у'], ['f', 'ⱇ', 'ф'], ['h', 'ⱈ', 'х'],
  ['ō', 'ⱉ', 'ѡ'], ['c', 'ⱌ', 'ц'], ['č', 'ⱍ', 'ч'], ['š', 'ⱎ', 'ш'], ['ъ', 'ⱏ', 'ъ'], ['y', 'ⱏⰻ', 'ы'],
  ['ь', 'ⱐ', 'ь'], ['ě', 'ⱑ', 'ѣ'], ['ę', 'ⱔ', 'ѧ'], ['ǫ', 'ⱘ', 'ѫ'], ['θ', 'ⱚ', 'ѳ'], ['ü', 'ⱛ', 'ѵ'],
];
/** Glagolitic capitals are the small letters less 0x30; Cyrillic ones are toUpperCase. */
const upGlag = (s) => s.replace(/[ⰰ-ⱟ]/, (c) => String.fromCharCode(c.charCodeAt(0) - 0x30));

export const SCRIPTS = ['latin', 'glagolitic', 'cyrillic'];

/** A text in Latin letters, in the script asked for. Letters not in the table (punctuation, ℣ ℟, ✠) stay. */
export function toScript(text, script) {
  text = (text ?? '').normalize('NFC');
  if (script === 'latin' || !text) return text.replace(/\|/g, '');
  const col = script === 'glagolitic' ? 1 : 2;
  let out = '';
  for (let i = 0; i < text.length;) {
    if (text[i] === '|') { i++; continue; }
    const lower = text.slice(i, i + 2).toLowerCase();
    const hit = TABLE.find(([lat]) => lower.startsWith(lat));
    if (!hit) { out += text[i]; i++; continue; }
    const upper = text[i] !== text[i].toLowerCase();
    const letter = hit[col];
    out += upper ? (col === 1 ? upGlag(letter) : letter.toUpperCase()) : letter;
    i += hit[0].length;
  }
  return out;
}
