// The computus and the rules of the day (web/js/computus.js, web/js/rules.js).
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module of the viewer
import { computus } from '../web/js/computus.js';
// @ts-expect-error plain JavaScript module of the viewer
import { rulesOfDay } from '../web/js/rules.js';

describe('computus', () => {
  it('gives the Martyrology’s figures (2026, as the printed Ordo)', () => {
    expect(computus(2026)).toEqual({ dominical: 'D', golden: 13, epact: 'xi', martyrology: 'l', paschalFullMoon: '2026-04-02', solarCycle: 19, indiction: 4 });
  });
  it('gives two dominical letters in a leap year', () => {
    expect(computus(2024).dominical).toBe('GF');
    expect(computus(2028).dominical).toBe('BA');
  });
});

describe('rules of the day (1962)', () => {
  it('closes the marriage season the evening before Advent, and warns of no funeral Mass on Sunday', () => {
    const r = rulesOfDay('2026-11-28', 'IV. classis', '1962');
    expect(r.notices).toHaveLength(2);
    expect(r.masses.find((m: any) => m.name === 'Funeral Mass').ok).toBe(true);
  });
  it('forbids the funeral Mass on a I class Sunday and the nuptial Mass in Advent', () => {
    const sun = rulesOfDay('2026-11-29', 'I. classis', '1962');
    expect(sun.masses.find((m: any) => m.name === 'Funeral Mass').ok).toBe(false);
    expect(rulesOfDay('2026-12-03', 'III. classis', '1962').masses.find((m: any) => m.name === 'Nuptial Mass').ok).toBe(false);
  });
  it('is only for the 1962 version', () => expect(rulesOfDay('2026-11-28', 'Simplex', '1954')).toBeNull());
});
