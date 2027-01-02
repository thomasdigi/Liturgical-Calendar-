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

describe('Sarum Office of the first Sunday of Advent and its Monday', () => {
  const body = ['adventus1', 'adventus1f2', 'adventus1f3', 'adventus1f4', 'adventus1f5', 'adventus1f6', 'adventus2', 'adventus2f2', 'adventus2f3', 'adventus2f4', 'adventus2f5', 'adventus2f6'].flatMap((id) => JSON.parse(readFileSync(`web/sarum/sar-c-${id}.json`, 'utf8')));
  it('finds every passage it takes', () => {
    const takes = body.filter((b: any) => b.take);
    expect(takes.length).toBeGreaterThan(30);
    for (const { take } of takes) {
      const [anchor, from] = take.from.includes(' >> ') ? take.from.split(' >> ') : ['', take.from];
      const src = part(take.id), a = anchor ? src.findIndex((x) => text(x).startsWith(anchor)) : 0;
      const i = a < 0 ? -1 : src.findIndex((x, k) => k >= a && text(x).startsWith(from));
      expect(i, `${take.id}: ${take.from}`).toBeGreaterThanOrEqual(0);
      if (take.to) expect(src.findIndex((x, k) => k > i && text(x).startsWith(take.to)), `${take.id}: ${take.to}`).toBeGreaterThan(i);
    }
  });
  it('is opened by the date', () => {
    expect(sarumOffice('2027-11-28').id).toBe('sar-c-adventus1');
    expect(sarumOffice('2028-12-03').id).toBe('sar-c-adventus1');
    expect(sarumOffice('2029-12-03').id).toBe('sar-c-adventus1f2'); // 2027: the Vigil of St Andrew
    expect(sarumOffice('2027-11-30').id).not.toBe('sar-c-adventus1f3'); // St Andrew
    expect(sarumOffice('2030-12-03').id).toBe('sar-c-adventus1f3');
    expect(sarumOffice('2027-12-05').id).toBe('sar-c-adventus2');
    expect(sarumOffice('2027-12-09').id).toBe('sar-c-adventus2f5');
    for (const [d, n] of [['2027-12-01', 4], ['2027-12-02', 5], ['2027-12-03', 6]]) expect(sarumOffice(d).id).toBe(`sar-c-adventus1f${n}`);
  });
});
