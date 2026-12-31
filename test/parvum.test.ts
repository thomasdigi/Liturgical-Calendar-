import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { loadAllRites } from '../web/js/rites/index.js';
const RITES = await loadAllRites();

describe('the Little Offices of Our Lady (web/js/rites/parvum-*.js)', () => {
  const all = { dominican: 8, cistercian: 8, ambrosian: 8, sarum: 2 } as const;
  for (const [rite, hours] of Object.entries(all)) {
    it(`${rite}: every Hour, with its year, the same every day`, () => {
      const ed = (RITES as any)[rite].office.find((x: any) => x.id === 'parvum');
      expect(ed.undated).toBe(true);
      expect(ed.year).toBeTruthy();
      expect(ed.parts).toHaveLength(hours);
      for (const [, name, blocks] of ed.parts) {
        expect(name.la).toMatch(/^Ad /);
        for (const b of blocks) {
          if (!b.prayer) continue;
          if (b.prayer.nt && b.prayer.en === undefined) continue; // no English found: the Latin, in grey
          expect(b.prayer.la.split('\n')).toHaveLength(b.prayer.en.split('\n').length); // the English beside each line
          expect(b.prayer.la + b.prayer.en).not.toMatch(/\\[a-z]|\\$|\\\n|[{}]|\u0002/); // no LaTeX left
        }
      }
    });
  }
  it('Sarum says it has Matins and Lauds only', () => {
    expect(RITES.sarum.office.find((x: any) => x.id === 'parvum').note).toBe('Matins and Lauds only');
  });
  it('every one is in English throughout, with no psalm marks, colour codes, doubled headings or known misprints', async () => {
    const fs = await import('node:fs');
    const dir = new URL('../web/js/rites/', import.meta.url);
    for (const f of fs.readdirSync(dir).filter((x: string) => x.startsWith('parvum-'))) {
      const { PARVUM } = await import(new URL(f, dir).href);
      const found: any[] = [];
      const walk = (o: any) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.prayer) found.push(o); else Object.values(o).forEach(walk); } };
      walk(PARVUM);
      const heads = (o: any): void => { if (!Array.isArray(o)) { if (o && typeof o === 'object') Object.values(o).forEach(heads); return; } o.forEach((x: any, i: number) => { if (i && x?.h && o[i - 1]?.h) expect(x.h.la, f).not.toBe(o[i - 1].h.la); heads(x); }); };
      heads(PARVUM);
      expect(JSON.stringify(PARVUM), f).not.toMatch(/Of St (Spiritu|Cruce|Michaele|Nicholao)/);
      {
        for (const b of found) {
          const p = b.prayer;
          if (!p || p.en === undefined) { expect(p?.nt, f).toBeFalsy(); continue; }
          const la = p.la.split('\n'), en = p.en.split('\n');
          la.forEach((l: string, i: number) => {
            if (!/[*†‡]/.test(l)) expect(en[i], `${f}: ${l}`).not.toMatch(/(^|\s)[*+†‡](\s|$)|\(\d+[a-z]?\)/);
            if (/[a-z]{3}/.test(l) && !/^(℟\. )?(Amen|Alleluia|Kyrie,? eleison)\.?$/i.test(l)) expect(en[i], `${f}: ${l}`).not.toBe(l);
            if (l.trim()) expect((en[i] ?? '').trim(), `${f}: ${l}`).not.toBe('');
            expect(en[i] ?? '', `${f}: ${l}`).not.toMatch(/\/:|\s[\^=]\s/);
          });
          expect(p.la, f).not.toMatch(/textcolor|\bred[A-Z℟℣]|\beet\b|\brnea\b|misricodriae|\b[BMN] (enedictus|agnificat|unc)\b/);
        }
      }
    }
  });
});
