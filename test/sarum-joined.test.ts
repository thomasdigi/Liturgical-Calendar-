import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { SARUM_OFFICE } from '../web/js/rites/sarum.js';
// @ts-expect-error plain JavaScript module, no types
import { sarumOffice } from '../web/js/rites/sarum-day.js';

// The Sarum Office of a whole day (scripts/py/sarcomm/adventus1.dsl): every passage it takes from another part
// ({take: {id, from, to}}) is found there, so a rebuilt part cannot leave a gap unnoticed.
const text = (b: any) => b.h?.la ?? b.prayer?.la ?? b.rubric?.en ?? '';
const part = (id: string): any[] => {
  const p: any = SARUM_OFFICE.find(([pid]: any) => pid === id);
  if (Array.isArray(p?.[2])) return p[2];
  const f = `web/sarum/${id}.json`;
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : [];
};

describe('Sarum Office of the first Sunday of Advent', () => {
  const body = JSON.parse(readFileSync('web/sarum/sar-c-adventus1.json', 'utf8'));
  it('finds every passage it takes', () => {
    const takes = body.filter((b: any) => b.take);
    expect(takes.length).toBeGreaterThan(30);
    for (const { take } of takes) {
      const src = part(take.id), i = src.findIndex((x) => text(x).startsWith(take.from));
      expect(i, `${take.id}: ${take.from}`).toBeGreaterThanOrEqual(0);
      if (take.to) expect(src.findIndex((x, k) => k > i && text(x).startsWith(take.to)), `${take.id}: ${take.to}`).toBeGreaterThan(i);
    }
  });
  it('is opened by the date', () => {
    expect(sarumOffice('2027-11-28').id).toBe('sar-c-adventus1');
    expect(sarumOffice('2028-12-03').id).toBe('sar-c-adventus1');
  });
});
