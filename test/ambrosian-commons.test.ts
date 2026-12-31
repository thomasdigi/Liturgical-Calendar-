import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// The Common Masses that saints' days borrow (amb-309 to amb-334), checked against the page images of the 1954 Missal.
const ids = [309, 312, 313, 315, 317, 320, 321, 322, 323, 324, 325, 328, 331, 333, 334];
const load = (n: number) => JSON.parse(readFileSync(`web/ambrosian/amb-${n}.json`, 'utf8'));

describe('Ambrosian Common Masses', () => {
  it('every text has English line for line, and no scan debris', () => {
    const bad: string[] = [];
    for (const n of ids)
      load(n).forEach((b: any, i: number) => {
        const p = b.prayer;
        if (!p) return;
        if (!p.en || p.la.split('\n').length !== p.en.split('\n').length) bad.push(`${n}:${i} English`);
        if (/[»«&|$\[\]—]|cz|ü|In Natali|IN NATALI/.test(p.la) && !/pag\. \[\d+\]/.test(p.la)) bad.push(`${n}:${i} ${p.la.slice(0, 30)}`);
      });
    expect(bad).toEqual([]);
  });
  it('the full Commons begin with the Ingressa', () => {
    for (const n of ids.filter((n) => n !== 323)) expect(load(n)[0].h?.la ?? load(n)[1].h?.la).toBe('Ingressa');
  });
  it('the Doctor and Priest Common borrows the Doctor and Bishop Common', () => {
    expect(load(323).some((b: any) => b.use === 'amb-322')).toBe(true);
  });
});
