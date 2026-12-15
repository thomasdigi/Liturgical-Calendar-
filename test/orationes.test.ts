import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

describe('Orationes diversae (1962 Missal)', () => {
  const data = JSON.parse(readFileSync('web/votive/orationes-diversae.json', 'utf8'));
  it('has the 35 sets, each in Latin and English', () => {
    expect(data.sections).toHaveLength(35);
    for (const s of data.sections) {
      expect(s.latin.split('<br>').length).toBe(s.vernacular.split('<br>').length);
      expect(s.vernacular).not.toMatch(/@DO/);
    }
  });
  it('has 111 prayers', () => {
    const n = data.sections.reduce((a: number, s: { latin: string }) => a + (s.latin.match(/rubric">(Oratio|Secreta|Postcommunio)</g) ?? []).length, 0);
    expect(n).toBe(111);
  });
});
