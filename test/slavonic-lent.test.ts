import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The Lent weekdays from Vajs's Missal (1927): each is in the menu, every part was read from the
// scan (no "not in this Missal" rubric), and the Lent weekdays have their prayer over the people.
const ids = [
  'quadp3-4', 'quadp3-5', 'quadp3-6',
  ...[1, 2, 3, 4, 5].flatMap((w) => [1, 2, 3, 4, 5, 6].map((d) => `quad${w}-${d}`)),
  'quad6-1', 'quad6-2', 'quad6-3',
];
const read = (id: string) => JSON.parse(readFileSync(`web/slavonic/slv-${id}.json`, 'utf8'));

describe('Slavonic Lent weekdays', () => {
  it('are all in the menu and have a file', () => {
    const menu = new Set(readFileSync('web/js/rites/slavonic-proper.js', 'utf8').match(/slv-[\w-]+/g));
    for (const id of ids) {
      expect(menu.has(`slv-${id}`), id).toBe(true);
      expect(read(id).length, id).toBeGreaterThan(10);
    }
  });
  it('have every part in Slavonic, and the prayer over the people', () => {
    for (const id of ids) {
      const doc = read(id);
      const heads = doc.filter((b: any) => b.h).map((b: any) => b.h.lat);
      if (id !== 'quad1-3') expect(doc.some((b: any) => b.rubric && /not yet read/.test(b.rubric.en)), id).toBe(false); // Ember Wednesday: no Introit verse in the scan
      expect(heads.at(-1), id).toBe('Super populum');
      for (const b of doc) if (b.prayer && b.prayer.la !== b.prayer.lat) expect(b.prayer.la, id).not.toMatch(/[\\{}|~^■▼£<>]|Ned\. Muki|Ned\. Četiridesetnice/);
    }
  });
});
