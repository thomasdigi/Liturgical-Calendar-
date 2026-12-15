import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { office1909 } from '../src/op1909rules.ts';

const days = JSON.parse(gunzipSync(readFileSync('sources/dominican-old/op1909/days.json.gz')).toString()) as Record<string, { t: string[][] }>;
const words = (s: string) => new Set(s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/æ/g, 'ae').replace(/j/g, 'i')
  .replace(/[^a-z ]/g, ' ').split(' ').filter((w) => w.length > 3 && !['infra', 'octavam', 'conf', 'virg', 'mart', 'eccl', 'doct', 'apost'].includes(w)));
const alike = (a: string, b: string) => { const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w) || [...B].some((x) => x.slice(0, 5) === w.slice(0, 5))) n++; return n / Math.max(1, Math.min(A.size, B.size)) >= 0.5; };

describe('1909 Dominican rules', () => {
  it('agree with the site on at least 95% of the 14 months', () => {
    let ok = 0, n = 0;
    for (const [d, v] of Object.entries(days)) {
      const [title, rank] = v.t[0];
      if (/pr(ae|æ)paratione/.test(rank)) continue;
      n++;
      if (alike(title.replace(/\(translatum\)/, ''), office1909(d).title)) ok++;
    }
    expect(ok / n).toBeGreaterThan(0.95);
  });
  it('keeps the great days and names the Sundays after Epiphany', () => {
    expect(office1909('2027-12-08').title).toMatch(/Concéptio/);
    expect(office1909('2027-01-24').title).toMatch(/Septuagesima/);
    // a Sunday that yields to a feast is commemorated, and its texts are in extra.json
    const o = office1909('2028-01-23');
    expect(o.title).toMatch(/Raym/);
    expect(o.commemorations[0]).toBe('Dominica II post Octavam Epiphaniae');
    const extra = JSON.parse(readFileSync('sources/dominican-old/op1909/extra.json', 'utf8')).sundaysAfterEpiphany;
    for (const k of Object.keys(extra)) for (const l of ['la', 'en']) for (const p of ['benedictus', 'magnificat', 'oratio']) expect(extra[k][l][p].length).toBeGreaterThan(20);
  });
});
