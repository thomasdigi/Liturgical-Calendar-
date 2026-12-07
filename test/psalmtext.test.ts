// Psalm tones as text (Settings → Chant): the text verses must say exactly what the notes sing.
// Renders real chant Hours with DO's engine and checks every psalm it turns into marked text:
//   - the words of each text verse are the words of that verse in the GABC (nothing lost or added);
//   - the bold and italic syllables are exactly the ones the GABC marks (accents, preparations);
//   - the first verse keeps its notes, with the intonation and both cadences;
//   - every later verse has its mediant (*) and an accent in each half.
import { describe, expect, it } from 'vitest';
import { parsePage } from '../src/parse.ts';
import { renderPart } from '../src/render.ts';
import { splitPsalm, isGospelCanticle } from '../web/js/psalmtext.js';
import { melodyOfGabc } from '../web/js/chantplay.js';

const un = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
const words = (s: string) => s.replace(/<[^>]+>/g, '').replace(/[*_^†]/g, '').replace(/℣\.|℟\./g, '').replace(/\s+/g, ' ').trim();

async function gabcs(date: string, part: Parameters<typeof renderPart>[1]) {
  const page = parsePage(await renderPart(date, part, '1962', 'la-gabc', 'general', 1));
  return page.sections.flatMap((s) => [...(s.vernacular || '').matchAll(/<div class="GABC">([\s\S]*?)<\/div>/g)].map((m) => un(m[1])));
}

/** The GABC's verses after the first: their lyrics, and their marked syllables. */
function sourceVerses(src: string) {
  const body = src.split('%%').slice(1).join('%%');
  const verses: [string, string][][] = [[]];
  for (const [, lyric, notes] of body.matchAll(/([^()]*)\(([^)]*)\)/g)) {
    if (/::/.test(notes)) { verses.push([]); continue; }
    verses[verses.length - 1].push([lyric, notes]);
  }
  return verses.slice(1).filter((v) => v.map((x) => x[0]).join('').trim()).map((v) => {
    // the flexes: a held note inside the first half (before the mediant), not its last note
    const mid = v.findIndex(([l, n]) => l.trim() === '*' && n.trim() === ':');
    const sung = v.slice(0, mid).filter(([, n]) => /[a-m]/.test(n));
    return { text: v.map((x) => x[0]).join(''), flexes: sung.slice(0, -1).filter(([, n]) => /[a-m][^()]*\./.test(n)).length };
  });
}

describe('psalm tones as text', () => {
  for (const [date, part] of [['2026-12-08', 'lauds'], ['2026-12-06', 'vespers'], ['2026-12-07', 'compline']] as const) {
    it(`${part} of ${date}: the text verses match the notes`, async () => {
      const all = await gabcs(date, part);
      let split = 0;
      for (const src of all) {
        const r = splitPsalm(src);
        if (!r) continue;
        split++;
        const name = /name:\s*([^;\n]*)/.exec(src)?.[1];
        const srcVerses = sourceVerses(src);
        expect(r.verses.length, name).toBe(srcVerses.length);
        r.verses.forEach((v, i) => {
          const s = srcVerses[i].text;
          expect((v.html.match(/†/g) || []).length, `${name} v${v.label} flex`).toBe(srcVerses[i].flexes);
          // the same words (the source's mediant "*" is the text's " * ")
          expect(words(v.html).replace(/ \* /, ' '), `${name} v${v.label}`).toBe(words(s).replace(/\s*\*\s*/, ' ').replace(/\s+/g, ' ').trim());
          // the same marks
          expect((v.html.match(/<b>/g) || []).length, `${name} v${v.label} bold`).toBe((s.match(/\*[^*()]+\*/g) || []).length);
          expect((v.html.match(/<i>/g) || []).length, `${name} v${v.label} italic`).toBe((s.replace(/_\^[^^]*\^_/g, '').match(/_[^_]+_/g) || []).length);
          // two halves, each with an accent
          const halves = v.html.split(' * ');
          expect(halves.length, `${name} v${v.label}`).toBe(2);
          for (const h of halves) expect(h, `${name} v${v.label}`).toMatch(/<b>/);
        });
        // the first verse keeps all its notes: the same notes as the start of the whole psalm
        const firstNotes = melodyOfGabc(r.first);
        const allNotes = melodyOfGabc(src);
        expect(firstNotes.length).toBeGreaterThan(6);
        expect(allNotes.slice(0, firstNotes.length)).toEqual(firstNotes);
        expect(r.first).toMatch(/\(:\)/); // the mediant
        expect(r.first.trim()).toMatch(/\(::\)$/); // ends at the double bar, without the next verse's number
        if (isGospelCanticle(src)) expect(part === 'compline' || part === 'lauds' || part === 'vespers').toBe(true);
      }
      expect(split, 'psalms turned into text').toBeGreaterThan(2);
    }, 120_000);
  }

  it('reads the notes of a GABC (pitch, flats, hollow notes)', () => {
    const m = melodyOfGabc('(c4)Dó(f)mi(gh)nus(h) de(h)có(ixi)rem(h) *(:) díc(k jr)tum,(j.) (::)');
    expect(m.map((n) => ('rest' in n ? 'r' : n.midi)).join(' ')).toBe('53 55 57 57 57 58 57 r 62 60 r');
  });
});
