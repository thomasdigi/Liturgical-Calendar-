// The Dominican Holy Week before 1955 (web/holyweek/op1939/, web/js/holyweek.js).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

const KEYS = ['Quad6', 'Quad6m', 'Quad6t', 'Quad6w', 'Quad6h', 'Quad6f', 'Quad6s'];
const day = (key: string) => JSON.parse(readFileSync(resolve(import.meta.dirname, `../web/holyweek/op1939/${key}.json`), 'utf8'));
const text = (key: string) => day(key).sections.map((s: { latin: string; vernacular: string }) => `${s.latin} ${s.vernacular}`).join(' ');

describe('the old Dominican Holy Week', () => {
  it('each day is the Dominican version only, from Palm Sunday to Holy Saturday', async () => {
    vi.stubGlobal('location', { search: '' }); // the app's scripts expect a browser
    vi.stubGlobal('window', { innerWidth: 1000 });
    // @ts-expect-error -- the app's own scripts are plain JavaScript
    const { holyWeekKey } = await import('../web/js/holyweek.js');
    expect(holyWeekKey('2027-03-21', 'op1962')).toBe('Quad6');
    expect(holyWeekKey('2027-03-25', 'op1962')).toBe('Quad6h');
    expect(holyWeekKey('2027-03-27', 'op1962')).toBe('Quad6s');
    expect(holyWeekKey('2027-03-28', 'op1962')).toBeNull(); // Easter
    expect(holyWeekKey('2027-03-20', 'op1962')).toBeNull();
    expect(holyWeekKey('2027-03-25', '1962')).toBe('Quad6h'); // the 1962 Mass offers it too (the 1954 Mass)
    expect(holyWeekKey('2027-03-25', '1954')).toBeNull();
  });

  it('every day has its texts in Latin and English, with nothing missing', () => {
    for (const k of KEYS) {
      const d = day(k);
      expect(d.sections.length, k).toBeGreaterThan(5);
      for (const s of d.sections) {
        if (s.latin.replace(/<[^>]+>/g, '').trim()) expect(s.vernacular.replace(/<[^>]+>/g, '').trim(), `${k}: ${s.latin.slice(0, 80)}`).not.toBe('');
      }
    }
  });

  it('has the rites of the old Holy Week', () => {
    expect(text('Quad6')).toContain('Hosánna');
    expect(text('Quad6h')).toContain('Pange');
    expect(text('Quad6f')).toContain('Ecce lignum');
    expect(text('Quad6s')).toContain('EXSULTET');
  });
});
