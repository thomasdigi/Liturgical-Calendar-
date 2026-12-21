import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { office1909, vespers1909, suffragia1909, preces1909, addDays } from '../src/op1909rules.ts';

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

describe('Dominican 1909 Office for any year', () => {
  it('builds at least 95% of the days of 2028-2032 from the 14 months', async () => {
    const { oldOPHeader } = await import('../src/opold.ts');
    const { addDays } = await import('../src/op1909rules.ts');
    let ok = 0, n = 0;
    for (let d = '2028-01-01'; d < '2033-01-01'; d = addDays(d, 1)) { n++; if (oldOPHeader(d, 'op1909').title) ok++; }
    expect(ok / n).toBeGreaterThan(0.95);
  });
  it('gives the Sunday commemoration its text and the Lent Incipit in Lent', async () => {
    const { buildOldOPDay } = await import('../src/opold.ts');
    const a = buildOldOPDay('2028-01-23', 'general' as never, 'op1909' as never, 'en' as never, 'x');
    const lauds = a.parts.find((p) => p.id === 'lauds')!;
    expect(lauds.sections.find((s) => /Commem/.test(s.heading.latin))!.latin).toMatch(/descendísset/);
    const b = buildOldOPDay('2031-03-20', 'general' as never, 'op1909' as never, 'en' as never, 'x');
    expect(b.parts.find((p) => p.id === 'vespers')!.sections[0].latin).toMatch(/aus tibi Dómine/);
  });
});

describe('Dominican 1954 and 1909 in other languages', () => {
  it('has Italian for both, and Czech for 1954 only', async () => {
    const { buildOldOPDay } = await import('../src/opold.ts');
    const it54 = buildOldOPDay('2027-03-03', 'general' as never, 'op1954' as never, 'it' as never, 'x');
    const v = it54.parts.find((p) => p.id === 'vespers')!.sections[0].vernacular;
    expect(v).toMatch(/Vieni, o Dio/);
    const it09 = buildOldOPDay('2026-12-26', 'general' as never, 'op1909' as never, 'it' as never, 'x');
    expect(it09.parts[0].sections.some((s) => /Salmi|Notturno/.test(s.vernacular + s.heading.vernacular))).toBe(true);
    const { existsSync } = await import('node:fs');
    expect(existsSync('sources/dominican-old/op1954/cs.json.gz')).toBe(true);
    expect(existsSync('sources/dominican-old/op1909/cs.json.gz')).toBe(false);
  });
});

describe('Dominican 1954 rules and any year', () => {
  it('agree with the 14 months', async () => {
    const { office1954, plain1954, TEMPORAL } = await import('../src/op1954rules.ts');
    const days = JSON.parse(gunzipSync(readFileSync('sources/dominican-old/op1954/days.json.gz')).toString()) as Record<string, { t: string[][] }>;
    let ok = 0;
    for (const d of Object.keys(days)) {
      const s = days[d].t[0][0], o = office1954(d);
      if (TEMPORAL.test(s) && !/Sanctæ Mariæ Sabbato/.test(s) ? o.kind === 'temporal' : plain1954(s).slice(0, 10) === plain1954(o.title).slice(0, 10)) ok++;
    }
    expect(ok / Object.keys(days).length).toBeGreaterThan(0.97);
  });
  it('builds at least 90% of 2028-2032, a weekday with its own week\'s collect', async () => {
    const { oldOPHeader, buildOldOPDay } = await import('../src/opold.ts');
    const { addDays } = await import('../src/op1909rules.ts');
    let ok = 0, n = 0;
    for (let d = '2028-01-01'; d < '2033-01-01'; d = addDays(d, 1)) { n++; if (oldOPHeader(d, 'op1954').title) ok++; }
    expect(ok / n).toBeGreaterThan(0.9);
    const day = buildOldOPDay('2029-10-17', 'general' as never, 'op1954' as never, 'en' as never, 'x');
    expect(day.header.title).toMatch(/XXI post/);
    expect(day.parts.find((p) => p.id === 'lauds')!.sections.find((s) => /^Oratio/.test(s.heading.latin))!.latin).toMatch(/contínua pietáte/);
  });
  it('give whose Vespers, the common memories and the Preces as the site has them, mostly', () => {
    const all = JSON.parse(gunzipSync(readFileSync('sources/dominican-old/op1909/days.json.gz')).toString()) as Record<string, { t: string[][]; h: Record<string, string[]> }>;
    const la = JSON.parse(gunzipSync(readFileSync('sources/dominican-old/op1909/la.json.gz')).toString()) as Record<string, [string, string[]][]>;
    const or = (d: string, h: string) => (all[d]?.h[h] ?? []).find((i) => la[i]?.[0]?.[0] === 'Oratio');
    let ok = 0, n = 0, pOk = 0, pN = 0;
    for (const d of Object.keys(all)) {
      const v = or(d, 'vespers'), a = v === or(d, 'lauds'), b = v === or(addDays(d, 1), 'lauds');
      if (v && all[addDays(d, 1)] && a !== b) { n++; if (a === (vespers1909(d) === 'today')) ok++; }
      if (/præparatione/.test(all[d].t[0]?.[1] ?? '')) continue;
      for (const h of ['prime', 'compline']) if (all[d].h[h]) { pN++; if (all[d].h[h].some((i) => la[i]?.some(([hd]) => hd === 'Preces')) === preces1909(d, h)) pOk++; }
    }
    expect(ok / n).toBeGreaterThan(0.9); // the rest: two Duplex feasts in a row, where the site differs from the Rubricæ (check)
    expect(pOk / pN).toBeGreaterThan(0.98);
    expect(vespers1909('2027-08-03')).toBe('tomorrow'); // St Dominic's first Vespers
    expect(suffragia1909('2027-03-21', 'lauds')).toContain('Memoria de B. Maria Virgine'); // a Sunday
  });
});

describe('the 1909 and 1954 Dominican rules over thirty years', async () => {
  const { office1954 } = await import('../src/op1954rules.ts');
  it('name an Office for every day of 2026–2055, and keep each feast once a year', () => {
    for (const fn of [office1909, office1954]) {
      for (let y = 2026; y < 2056; y++) {
        const seen = new Map<string, string>();
        for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 0, 1); t += 864e5) {
          const d = new Date(t).toISOString().slice(0, 10), o = fn(d);
          expect(o.title, d).toBeTruthy();
          if (o.kind !== 'feast' || /Octava|Vigilia|Sabbato|Officium/i.test(o.title)) continue;
          expect(seen.get(o.title), `${o.title} on ${seen.get(o.title)} and ${d}`).toBeUndefined();
          seen.set(o.title, d);
        }
      }
    }
  });
});
