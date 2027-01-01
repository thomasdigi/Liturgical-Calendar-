import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';

// Every Ambrosian Vespers and Little Hours text has English (our own where no source gives it), line for line.
describe('Ambrosian Office English', () => {
  it('no Vespers or Hours text is left in Latin only', () => {
    let n = 0;
    const bad: string[] = [];
    const walk = (o: any, f: string) => {
      if (Array.isArray(o)) return o.forEach((v) => walk(v, f));
      if (o && typeof o === 'object') {
        if (typeof o.la === 'string') {
          n++;
          if (!o.en) bad.push(`${f}: ${o.la.slice(0, 40)}`);
          else if (o.la.split('\n').length !== o.en.split('\n').length) bad.push(`${f} (lines): ${o.la.slice(0, 40)}`);
        }
        Object.values(o).forEach((v) => walk(v, f));
      }
    };
    for (const f of readdirSync('web/ambrosian').filter((f) => /^(vesp|hor)-.*\.json$/.test(f)))
      walk(JSON.parse(readFileSync(`web/ambrosian/${f}`, 'utf8')), f);
    expect(n).toBeGreaterThan(20000);
    expect(bad).toEqual([]);
  });
});
