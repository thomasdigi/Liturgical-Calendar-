// The script switch of the Roman rite in Church Slavonic (web/js/rites/slavonic-script.js).
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { toScript } from '../web/js/rites/slavonic-script.js';

describe('Slavonic scripts', () => {
  it('writes the Latin-letter text in Cyrillic and in Glagolitic', () => {
    expect(toScript('Otče našь', 'cyrillic')).toBe('Отче нашь');
    expect(toScript('Otče našь', 'glagolitic')).toBe('Ⱁⱅⱍⰵ ⱀⰰⱎⱐ');
    expect(toScript('Otče našь', 'latin')).toBe('Otče našь');
  });
  it('reads the pairs as one letter, unless split with |', () => {
    expect(toScript('ištǫ', 'cyrillic')).toBe('ищѫ');
    expect(toScript('jutro', 'cyrillic')).toBe('ютро');
    expect(toScript('j|utro', 'cyrillic')).toBe('jутро'); // "j" is not a Slavonic letter: it stays
    expect(toScript('j|utro', 'latin')).toBe('jutro');
  });
  it('keeps capitals, punctuation and signs, and accepts decomposed accents', () => {
    expect(toScript('℣. Gospodi, pomilui.', 'glagolitic')).toBe('℣. Ⰳⱁⱄⱂⱁⰴⰻ, ⱂⱁⰿⰻⰾⱆⰻ.');
    expect(toScript('Božě', 'cyrillic')).toBe(toScript('Božě'.normalize('NFC'), 'cyrillic'));
    expect(toScript('Že', 'cyrillic')).toBe('Же');
  });
});
