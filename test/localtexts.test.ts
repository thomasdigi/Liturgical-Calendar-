// Our own texts (texts/, merged into what Divinum Officium reads by scripts/perl/LocalTexts.pm).
// Runs DO's real Perl engine, with and without them.
import { afterAll, describe, expect, it } from 'vitest';
import { parsePage } from '../src/parse.ts';
import { renderPart } from '../src/render.ts';
import { useLocalTexts } from '../scripts/localtexts.ts';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const vernacular = async (date: string, part: Parameters<typeof renderPart>[1], lang: Parameters<typeof renderPart>[3], votive?: string) =>
  parsePage(await renderPart(date, part, '1962', lang, 'general', 1, votive)).sections.map((s) => s.vernacular.replace(/<[^>]+>/g, '')).join(' ');

const CASES: [string, Parameters<typeof renderPart>[1], Parameters<typeof renderPart>[3], string | undefined, string][] = [
  ['2026-04-22', 'mass', 'es', undefined, 'constituirás príncipes'], // a section DO's file lacks
  ['2026-04-02', 'massFull', 'en', undefined, 'oil of unction'], // DO's English left in Latin
  ['2026-11-30', 'compline', 'fr', 'parvum', 'Créateur de toutes choses'], // with a reference (@Doxologies) inside
  ['2027-03-26', 'mass', 'pt', undefined, 'destruístes a morte herdada do antigo pecado'], // Good Friday: DO's Portuguese is in English
];

describe('our own texts', () => {
  const saved = { ...process.env };
  afterAll(() => { for (const k of ['PERL5OPT', 'LOCAL_TEXTS', 'DO_CGI']) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } });

  it('are not there without them', async () => {
    for (const [date, part, lang, votive, want] of CASES) expect(await vernacular(date, part, lang, votive)).not.toContain(want);
  });
  it('fill what Divinum Officium lacks, the rest of the page unchanged', async () => {
    const before = await vernacular('2026-04-22', 'mass', 'es');
    useLocalTexts();
    for (const [date, part, lang, votive, want] of CASES) expect(await vernacular(date, part, lang, votive)).toContain(want);
    const after = await vernacular('2026-04-22', 'mass', 'es');
    // Only the Alleluia changed: the Introit before it is the same.
    expect(after.slice(0, 200)).toBe(before.slice(0, 200));
  });
});

// LocalTexts.pm reads only files named like Divinum Officium's (….txt), and a header line it
// can't read is a section that never shows.
describe('the files of our own texts (texts/)', () => {
  const root = resolve(import.meta.dirname, '../texts');
  const files = (readdirSync(root, { recursive: true, withFileTypes: true }) as any[])
    .filter((d) => d.isFile()).map((d) => resolve(d.parentPath ?? d.path, d.name));
  it('are all .txt files, as in Divinum Officium', () => {
    const odd = files.filter((f) => !f.endsWith('.txt') && !f.endsWith('README.md') && !/\.dialog$/.test(f));
    expect(odd.map((f) => f.slice(root.length + 1))).toEqual([]);
  });
  it('have well-formed section headers', () => {
    const bad: string[] = [];
    for (const f of files.filter((x) => x.endsWith('.txt')))
      for (const l of readFileSync(f, 'utf8').split('\n'))
        if (l.startsWith('[') && !/^\[[^\[\]]+\]\s*(\([^()]*\))?\s*$/.test(l)) bad.push(`${f.slice(root.length + 1)}: ${l}`);
    expect(bad).toEqual([]);
  });
});

// The Latin column is the same whatever the second language (a short or different translation
// once cut it short: Spanish Good Friday and Easter Vigil), and the Mass keeps the Office's rank.
describe('every language shows the whole Latin', () => {
  const latin = async (date: string, version: Parameters<typeof renderPart>[2], lang: Parameters<typeof renderPart>[3]) =>
    parsePage(await renderPart(date, 'mass', version, lang)).sections.map((s) => s.latin.replace(/<[^>]+>/g, '')).join(' ').length;
  it('in the Triduum, 1962 and before 1955', async () => {
    useLocalTexts();
    for (const [date, version] of [['2027-03-26', '1962'], ['2027-03-27', '1962'], ['2027-03-26', '1954']] as const) {
      const en = await latin(date, version, 'en');
      expect(await latin(date, version, 'es')).toBe(en);
    }
    expect(await latin('2027-03-25', '1954', 'cs')).toBe(await latin('2027-03-25', '1954', 'en'));
  }, 600_000);
  // The old Easter Vigil (Spanish and Italian once slipped by three sections), Polish before 1955
  // (DO has only the 1955 rite), and Candlemas in 1955 and 1910 (the Latin had no candle blessing).
  it('on Holy Saturday before 1955 and at Candlemas', async () => {
    useLocalTexts();
    const en = await latin('2027-03-27', '1954', 'en');
    for (const lg of ['es', 'it', 'pl'] as const) expect(await latin('2027-03-27', '1954', lg)).toBe(en);
    for (const v of ['1955', '1906'] as const) {
      const c = await latin('2027-02-02', v, 'en');
      expect(c).toBe(await latin('2027-02-02', '1954', 'en'));
      expect(await latin('2027-02-02', v, 'fr')).toBe(c);
    }
  }, 900_000);
  // 1910 Saturday of Our Lady: the French, Spanish and Italian psalter lacked psalm 91, which
  // cut the Latin of Matins short.
  it('in the 1910 Office of Our Lady on Saturday', async () => {
    useLocalTexts();
    const l = async (lg: Parameters<typeof renderPart>[3]) =>
      parsePage(await renderPart('2027-09-04', 'matins', '1906', lg)).sections.map((s) => s.latin.replace(/<[^>]+>/g, '')).join(' ').length;
    const en = await l('en');
    for (const lg of ['fr', 'es', 'it'] as const) expect(await l(lg)).toBe(en);
  }, 600_000);
  // French Mass before 1955: the Holy Week rubrics and a few 1906 headings were left in Latin
  // (or in English) in the French column; they are now French, and the Latin column stays whole.
  it('in French Holy Week and the 1906 French Masses', async () => {
    useLocalTexts();
    const mass = async (d: string, v: Parameters<typeof renderPart>[2]) =>
      parsePage(await renderPart(d, 'mass', v, 'fr')).sections.map((s) => s.vernacular ?? '').join(' ').replace(/<[^>]+>/g, '');
    const fontis = await mass('2027-05-15', '1906');
    expect(fontis).toMatch(/Élevant la voix à la manière de la préface/);
    expect(fontis).not.toMatch(/Elevans vocem/);
    expect(await mass('2027-03-26', '1906')).not.toMatch(/Circa finem adorationis/);
    expect(await mass('2027-12-11', '1906')).toMatch(/Exaucez, Seigneur, nos prières/);
    expect(await latin('2027-03-27', '1906', 'fr')).toBe(await latin('2027-03-27', '1906', 'en'));
  }, 900_000);
  // Found by the whole-year scan of the Latin column (Matins): Advent Sundays before 1911 (fr, es, it),
  // the old Sacred Heart Office (it), St Elizabeth of Portugal (fr; the page failed), and Monastic
  // Sundays of Eastertide (cs).
  it('in the Matins the whole-year scan found short', async () => {
    useLocalTexts();
    const m = async (d: string, v: Parameters<typeof renderPart>[2], lg: Parameters<typeof renderPart>[3]) =>
      parsePage(await renderPart(d, 'matins', v, lg)).sections.map((s) => s.latin.replace(/<[^>]+>/g, '')).join(' ').length;
    const cases: [string, Parameters<typeof renderPart>[2], Parameters<typeof renderPart>[3][]][] = [
      ['2027-11-28', '1906', ['fr', 'es', 'it']], ['2027-06-04', '1906', ['it']],
      ['2027-07-08', '1906', ['fr']], ['2027-04-04', 'm1963', ['cs']]];
    for (const [d, v, lgs] of cases) {
      const en = await m(d, v, 'en');
      for (const lg of lgs) expect(await m(d, v, lg), `${d} ${v} ${lg}`).toBe(en);
    }
  }, 900_000);
  it('the USA calendar keeps a Lent saint in the Mass as in the Office', async () => {
    useLocalTexts();
    expect(parsePage(await renderPart('2027-03-06', 'mass', '1962', 'en', 'usa')).header.title).toMatch(/Perpetu/);
  }, 300_000);
  it('a II class feast of Our Lady on a Sunday gives way to the Sunday in the Mass too', async () => {
    useLocalTexts();
    expect(parsePage(await renderPart('2027-08-22', 'mass', '1962', 'en')).header.title).toMatch(/Dominica XIV/);
  }, 300_000);
});
