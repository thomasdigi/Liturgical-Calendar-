import { describe, expect, it } from 'vitest';
import { buildOldOPDay, colourOf, oldOPHasOffice, oldOPHeader, oldOPRange } from '../src/opold.ts';

describe('the Dominican Office of 1954 and 1909 (src/opold.ts)', () => {
  it('has the days from November 2026 to December 2027', () => {
    for (const v of ['op1954', 'op1909']) expect(oldOPRange(v)).toEqual({ first: '2026-11-01', last: '2027-12-31' });
  });
  it('builds every Hour of a day, Latin with a translation', () => {
    const day = buildOldOPDay('2026-12-15', 'general', 'op1909', 'en', 'x');
    expect(day.header.title).toMatch(/Octava Concept/);
    expect(day.parts.map((p) => p.id)).toEqual(['matins', 'lauds', 'prime', 'terce', 'sext', 'none', 'vespers', 'compline']);
    const vespers = day.parts.find((p) => p.id === 'vespers')!;
    const psalms = vespers.sections.find((s) => s.heading.latin === 'Psalmi')!;
    expect(psalms.latin).toMatch(/Dixit Dóminus Dómino meo/);
    expect(psalms.vernacular).toMatch(/The Lord said to my Lord/);
    // the same number of lines on both sides, and no choice marks or notes of the source left
    for (const p of day.parts) for (const s of p.sections) {
      expect(s.latin.split('<br>').length).toBe(s.vernacular.split('<br>').length);
      expect(s.latin + s.vernacular).not.toMatch(/⟦|<n>|<r>|<c>/);
    }
  });
  it('marks lines with no translation, and has no text where no day of the 14 months fits', () => {
    const day = buildOldOPDay('2026-12-16', 'general', 'op1909', 'en', 'x');
    expect(day.parts.some((p) => p.sections.some((s) => s.fallback?.length))).toBe(true);
    expect(() => buildOldOPDay('2028-02-21', 'general', 'op1954', 'en', 'x')).toThrow(/No op1954 Office/);
    // the month view still names the feast of such a day, from the calendar's rules
    expect(oldOPHasOffice('2028-02-21', 'op1954')).toBe(false);
    expect(oldOPHeader('2028-02-21', 'op1954').title).not.toBe('');
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2056, 0, 1); t += 864e5 * 7) {
      const d = new Date(t).toISOString().slice(0, 10);
      for (const v of ['op1954', 'op1909']) expect(oldOPHeader(d, v).title, `${v} ${d}`).not.toBe('');
    }
  });
  it('gives a colour from the title', () => {
    expect(colourOf('Feria III infra Hebdomadam III Adventus', '')).toBe('violet');
    expect(colourOf('S. Andreæ Apostoli', '')).toBe('red');
    expect(colourOf('Dominica XXIII post Pentecosten', '')).toBe('green');
    expect(colourOf('B. Sebastiani Maggi Conf. O. P.', '')).toBe('white');
  });
});

describe('the fixed calendar of 1909 (scripts/py/opcal.py)', () => {
  it('has the great Dominican feasts on their dates', async () => {
    const { readFileSync } = await import('node:fs');
    const cal = JSON.parse(readFileSync('sources/dominican-old/calendar-op1909.json', 'utf8')).fixed;
    expect(cal['0804'][0][0]).toMatch(/Domínici/);
    expect(cal['0307'][0][0]).toMatch(/Thomæ Aquinátis/);
    expect(cal['0429'][0][0]).toMatch(/Petri Mártyris/);
    expect(cal['0325'][0][0]).toMatch(/Annuntiátio/);
    for (const feasts of Object.values(cal) as string[][][]) for (const f of feasts) expect(f).toHaveLength(3);
  });
});
