// The Dominican calendar before 1955 (web/js/devotions/kalendar-op.js).
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { KALENDAR_OP_1954 as K } from '../web/js/devotions/kalendar-op.js';

const RANKS = ['Totum Duplex I classis', 'Totum Duplex II classis', 'Totum Duplex', 'Duplex', 'Semiduplex', 'Simplex',
  'Novem Lectiones', 'Tres Lectiones', 'Memoria', 'Vigilia', 'Octava solemnis', 'Octava solemnissima'];

describe('Dominican calendar before 1955', () => {
  it('has real dates, each with a title and a known rank', () => {
    for (const [d, feasts] of Object.entries(K as Record<string, string[][]>)) {
      const date = new Date(`2028-${d.slice(0, 2)}-${d.slice(2)}T12:00:00Z`); // 2028: a leap year
      expect(date.getUTCDate(), d).toBe(+d.slice(2));
      for (const [title, rank] of feasts) {
        expect(title, d).toBeTruthy();
        expect(RANKS, `${d} ${title}`).toContain(rank);
      }
    }
  });
  it('keeps the great Dominican feasts', () => {
    expect(K['0804'][0][0]).toMatch(/Dominici/);
    expect(K['0430'][0][0]).toMatch(/Catharin/);
    expect(K['0307'][0][0]).toMatch(/Thom/);
  });
});
