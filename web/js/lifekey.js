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
