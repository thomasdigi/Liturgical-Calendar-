// The Ambrosian rite and the Use of Sarum (web/js/rites/): Latin and English for every prayer.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { RITES } from '../web/js/rites/index.js';

type Text = { la?: string; en?: string };
type Block = { h?: Text; rubric?: Text; prayer?: Text };
type Part = [string, Text, Block[] | (() => Promise<Block[]>)];
type Edition = { id: string; label: string; source: string; parts: Part[] };

const editions = Object.entries(RITES as Record<string, Record<string, Edition[]>>)
  .flatMap(([rite, modes]) => Object.entries(modes).flatMap(([mode, eds]) => eds.map((ed) => ({ name: `${rite} ${mode} ${ed.id}`, ed }))));
// A section heading in a list of parts is ['§', name]. A long book loads each part from web/ambrosian/<id>.json web/sarum/<id>.json or web/slavonic/<id>.json.
const parts = (ed: Edition) => ed.parts.filter(([id]) => id !== '§')
  .map(([id, title, b]) => [id, title, typeof b === 'function' ? JSON.parse(readFileSync(`web/${id.startsWith('sar-') ? 'sarum' : id.startsWith('slv-') ? 'slavonic' : 'ambrosian'}/${id}.json`, 'utf8')) : b] as [string, Text, Block[]]);

describe('other rites', () => {
  it('the Slavonic Mass has its Latin beside every prayer, line for line', () => {
    for (const [id, , blocks] of parts(RITES.slavonic.mass[0])) {
      for (const b of blocks) {
        const x = (b.prayer ?? b.h) as Text & { lat?: string } | undefined;
        if (!x) continue;
        expect(x.lat, `${id}: ${x.la!.slice(0, 40)}`).toBeTruthy();
        expect(x.lat!.split('\n').length, `${id}: ${x.la!.slice(0, 40)}`).toBe(x.la!.split('\n').length);
      }
    }
  });
  it('Ambrosian and Sarum each have a Mass and an Office', () => {
    for (const r of ['ambrosian', 'sarum']) {
      expect(RITES[r].mass.length, r).toBeGreaterThan(0);
      expect(RITES[r].office.length, r).toBeGreaterThan(0);
    }
  });
  it('every edition has a label, a source and parts with Latin and English names', () => {
    for (const { name, ed } of editions) {
      expect(ed.label && ed.source, name).toBeTruthy();
      const ids = parts(ed).map(([id]) => id);
      expect(new Set(ids).size, name).toBe(ids.length);
      for (const [id, title, blocks] of parts(ed)) {
        expect(title.la && title.en, `${name} ${id}`).toBeTruthy();
        expect(blocks.length, `${name} ${id}`).toBeGreaterThan(0);
      }
    }
  });
  it('every prayer and heading in Latin and English, with the same number of lines', () => {
    for (const { name, ed } of editions) {
      for (const [id, , blocks] of parts(ed)) {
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
