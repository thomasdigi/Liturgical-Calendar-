// The Ambrosian rite and the Use of Sarum (web/js/rites/): Latin and English for every prayer.
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { RITES } from '../web/js/rites/index.js';

type Text = { la?: string; en?: string };
type Block = { h?: Text; rubric?: Text; prayer?: Text };
type Part = [string, Text, Block[]];
type Edition = { id: string; label: string; source: string; parts: Part[] };

const editions = Object.entries(RITES as Record<string, Record<string, Edition[]>>)
  .flatMap(([rite, modes]) => Object.entries(modes).flatMap(([mode, eds]) => eds.map((ed) => ({ name: `${rite} ${mode} ${ed.id}`, ed }))));

describe('other rites', () => {
  it('Ambrosian and Sarum each have a Mass and an Office', () => {
    for (const r of ['ambrosian', 'sarum']) {
      expect(RITES[r].mass.length, r).toBeGreaterThan(0);
      expect(RITES[r].office.length, r).toBeGreaterThan(0);
    }
  });
  it('every edition has a label, a source and parts with Latin and English names', () => {
    for (const { name, ed } of editions) {
      expect(ed.label && ed.source, name).toBeTruthy();
      const ids = ed.parts.map(([id]) => id);
      expect(new Set(ids).size, name).toBe(ids.length);
      for (const [id, title, blocks] of ed.parts) {
        expect(title.la && title.en, `${name} ${id}`).toBeTruthy();
        expect(blocks.length, `${name} ${id}`).toBeGreaterThan(1);
      }
    }
  });
  it('every prayer and heading in Latin and English, with the same number of lines', () => {
    for (const { name, ed } of editions) {
      for (const [id, , blocks] of ed.parts) {
        for (const b of blocks) {
          if (b.rubric) expect(b.rubric.en, `${name} ${id}`).toBeTruthy();
          const x = b.prayer ?? b.h;
          if (!x) continue;
          expect(x.la && x.en, `${name} ${id}`).toBeTruthy();
          expect(x.la!.split('\n').length, `${name} ${id}: ${x.la!.slice(0, 40)}`).toBe(x.en!.split('\n').length);
          expect(`${x.la} ${x.en}`, `${name} ${id}`).not.toMatch(/undefined|ă/);
        }
      }
    }
  });
  it('the Ambrosian Mass has its own Libera nos (with St Ambrose) and the Sarum Mass its Last Gospel', () => {
    expect(JSON.stringify(RITES.ambrosian.mass[0].parts)).toMatch(/Ambros/);
    expect(JSON.stringify(RITES.sarum.mass[0].parts)).toMatch(/In principio erat verbum/i);
  });
});
