// The Saints page's list (web/lives/saints.json, made by tools/saints-index.mjs) must point at the
// right saint in web/lives/: same place, same Latin title. Re-run the tool after scripts/lives.ts.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const list: [string, string, Record<string, string>, string[], string[]][] = JSON.parse(readFileSync('web/lives/saints.json', 'utf8'));

describe('the saints list', () => {
  it('has the saints', () => expect(list.length).toBeGreaterThan(500));
  it('points at the right saint in the lives', () => {
    const days = new Map<string, { la?: string; roman?: { title?: { la?: string } } }[]>();
    for (const [ref, la] of list) {
      const [md, n] = ref.split('#');
      if (!days.has(md)) days.set(md, JSON.parse(readFileSync(`web/lives/${md}.json`, 'utf8')));
      const s = days.get(md)![+n];
      expect(s, ref).toBeTruthy();
      if (la) expect([s.la, s.roman?.title?.la], ref).toContain(la);
    }
  });
});
