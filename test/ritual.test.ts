// Blessings from the Roman Ritual (web/js/devotions/ritual.js): Latin and English for every prayer.
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { RITUAL } from '../web/js/devotions/ritual.js';

type Text = { la?: string; en?: string };
type Block = { h?: Text; rubric?: Text; prayer?: Text };

describe('blessings from the Ritual', () => {
  it('each has an id, a Latin and an English name, and blocks', () => {
    const ids = RITUAL.map(([id]: [string]) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [id, name, blocks] of RITUAL as [string, Text, Block[]][]) {
      expect(name.la && name.en, id).toBeTruthy();
      expect(blocks.length, id).toBeGreaterThan(1);
    }
  });
  it('every prayer and heading in Latin and English, with the same number of lines', () => {
    for (const [id, , blocks] of RITUAL as [string, Text, Block[]][]) {
      for (const b of blocks) {
        const x = b.prayer ?? b.h;
        if (b.rubric) expect(b.rubric.en, id).toBeTruthy();
        if (!x) continue;
        expect(x.la && x.en, id).toBeTruthy();
        expect(x.la!.split('\n').length, `${id}: ${x.la!.slice(0, 40)}`).toBe(x.en!.split('\n').length);
        expect(`${x.la} ${x.en}`, id).not.toMatch(/undefined|tyo|mesereátur|Esto elli/);
      }
    }
  });
  it('holy water: salt and water exorcised, then mixed', () => {
    const text = JSON.stringify(RITUAL.find(([id]: [string]) => id === 'aqua'));
    expect(text).toMatch(/Exorcízo te, creatúra salis[\s\S]*Exorcízo te, creatúra aquæ[\s\S]*Commíxtio salis et aquæ/);
  });
});
