// Our own texts (texts/, merged into what Divinum Officium reads by scripts/perl/LocalTexts.pm).
// Runs DO's real Perl engine, with and without them.
import { afterAll, describe, expect, it } from 'vitest';
import { parsePage } from '../src/parse.ts';
import { renderPart } from '../src/render.ts';
import { useLocalTexts } from '../scripts/localtexts.ts';

const vernacular = async (date: string, part: Parameters<typeof renderPart>[1], lang: Parameters<typeof renderPart>[3], votive?: string) =>
  parsePage(await renderPart(date, part, '1962', lang, 'general', 1, votive)).sections.map((s) => s.vernacular.replace(/<[^>]+>/g, '')).join(' ');

const CASES: [string, Parameters<typeof renderPart>[1], Parameters<typeof renderPart>[3], string | undefined, string][] = [
  ['2026-04-22', 'mass', 'es', undefined, 'constituirás príncipes'], // a section DO's file lacks
  ['2026-04-02', 'massFull', 'en', undefined, 'oil of unction'], // DO's English left in Latin
  ['2026-11-30', 'compline', 'fr', 'parvum', 'Créateur de toutes choses'], // with a reference (@Doxologies) inside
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
