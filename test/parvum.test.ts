import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { loadAllRites } from '../web/js/rites/index.js';
const RITES = await loadAllRites();

describe('the Little Offices of Our Lady (web/js/rites/parvum-*.js)', () => {
  const all = { dominican: 8, cistercian: 8, ambrosian: 8, sarum: 2 } as const;
  for (const [rite, hours] of Object.entries(all)) {
    it(`${rite}: every Hour, with its year, the same every day`, () => {
      const ed = (RITES as any)[rite].office.find((x: any) => x.id === 'parvum');
      expect(ed.undated).toBe(true);
      expect(ed.year).toBeTruthy();
      expect(ed.parts).toHaveLength(hours);
      for (const [, name, blocks] of ed.parts) {
        expect(name.la).toMatch(/^Ad /);
        for (const b of blocks) {
          if (!b.prayer) continue;
          if (b.prayer.nt) { expect(b.prayer.en).toBeUndefined(); continue; } // no English found: the Latin, in grey
          expect(b.prayer.la.split('\n')).toHaveLength(b.prayer.en.split('\n').length); // the English beside each line
          expect(b.prayer.la + b.prayer.en).not.toMatch(/\\[a-z]|\\$|\\\n|[{}]|\u0002/); // no LaTeX left
        }
      }
    });
  }
  it('Sarum says it has Matins and Lauds only', () => {
    expect(RITES.sarum.office.find((x: any) => x.id === 'parvum').note).toBe('Matins and Lauds only');
  });
});
