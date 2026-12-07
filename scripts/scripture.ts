/**
 * The Scripture readings of the devotions (Via Petri), in each language of the app, taken from
 * public-domain Bibles (the scrollmapper "bible_databases" collection on GitHub):
 *   Latin: Clementine Vulgate · English: Douay-Rheims (Challoner) · German: Grünewald Bible (1924)
 *   French: Crampon (1923) · Spanish: Straubinger (Biblia Platense) · Portuguese: Bíblia Livre
 *
 *   npm run scripture        writes web/js/devotions/readings.js (committed; run again only to change passages)
 *
 * The Bibles are downloaded once into data/bibles/ (not committed).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const CACHE = resolve(ROOT, 'data/bibles');
const SOURCE = 'https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json';

export const BIBLES = {
  la: { file: 'VulgClementine', name: 'Biblia Sacra Vulgatae editionis (Clementina)' },
  en: { file: 'DRC', name: 'Douay-Rheims Bible (Challoner)' },
  de: { file: 'GerGruenewald', name: 'Grünewald-Bibel (1924)' },
  fr: { file: 'FreCrampon', name: 'Bible Crampon (1923)' },
  es: { file: 'SpaPlatense', name: 'Biblia Platense (Straubinger)' },
  pt: { file: 'PorBLivre', name: 'Bíblia Livre' },
} as const;

/** The passages: [id, book, chapter, first verse, last verse, and where a Bible numbers the psalm
 * otherwise (Hebrew numbering): { lang: [chapter, verse] }]. */
export const PASSAGES = [
  ['vp1', 'Luke', 5, 1, 11],
  ['vp2', 'Matthew', 14, 23, 33],
  ['vp3', 'Matthew', 16, 16, 18],
  ['vp4', 'John', 13, 1, 11],
  ['vp5', 'Luke', 22, 61, 62],
  ['vp6', 'John', 20, 1, 9],
  ['vp7', 'John', 21, 16, 19],
  ['vp8', 'Acts', 3, 1, 10],
  ['vp9', 'Acts', 10, 34, 45],
  ['vp10', 'Acts', 12, 5, 11],
  ['vp11', 'I Peter', 5, 1, 11],
  ['vp12', 'John', 12, 23, 26],
  // The Rosary: one verse for each mystery (the Assumption and the Coronation from the liturgy:
  // Apoc 12:1 is the Introit of the Assumption Mass of 1950; Ps 44:10 "Astitit regina").
  ['rj1', 'Luke', 1, 28, 28], ['rj2', 'Luke', 1, 42, 42], ['rj3', 'Luke', 2, 7, 7], ['rj4', 'Luke', 2, 22, 22], ['rj5', 'Luke', 2, 46, 46],
  ['rs1', 'Luke', 22, 43, 44], ['rs2', 'John', 19, 1, 1], ['rs3', 'Matthew', 27, 29, 29], ['rs4', 'John', 19, 17, 17], ['rs5', 'Luke', 23, 46, 46],
  ['rg1', 'Mark', 16, 6, 6], ['rg2', 'Acts', 1, 9, 9], ['rg3', 'Acts', 2, 4, 4], ['rg4', 'Revelation of John', 12, 1, 1], ['rg5', 'Psalms', 44, 10, 10, { de: [45, 10], fr: [45, 10], pt: [45, 9] }],
] as const;

type Bible = { books: { name: string; chapters: { chapter: number; verses: { verse: number; text: string }[] }[] }[] };

function bible(file: string): Bible {
  const path = resolve(CACHE, `${file}.json`);
  if (!existsSync(path)) {
    mkdirSync(CACHE, { recursive: true });
    execFileSync('curl', ['-sSfL', '-m', '180', '-o', path, `${SOURCE}/${file}.json`], { stdio: 'inherit' });
  }
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** Small clean-ups of the digitised texts (a missing space after a full stop, stray spaces in quotes). */
const tidy = (s: string) =>
  s.replace(/affrighted\. you seek/, 'affrighted; you seek').replace(/die Gemahlin\."$/, 'die Gemahlin.').replace(/\s+/g, ' ').replace(/([.,;:!?])(?=[A-ZÀ-ÖØ-Þ])/g, '$1 ').replace(/« /g, '« ').replace(/^" /, '"').trim();

if (import.meta.url === `file://${process.argv[1]}`) {
  const out: Record<string, Record<string, [number, string][]>> = {};
  for (const [lang, { file }] of Object.entries(BIBLES)) {
    const b = bible(file);
    for (const [id, book, ch0, a, z, other] of PASSAGES as unknown as [string, string, number, number, number, Record<string, [number, number]>?][]) {
      const [ch, v1, v2] = other?.[lang] ? [other[lang][0], other[lang][1], other[lang][1] + z - a] : [ch0, a, z];
      const chapter = b.books.find((x) => x.name === book)?.chapters.find((c) => c.chapter === ch);
      const verses = chapter?.verses.filter((v) => v.verse >= v1 && v.verse <= v2) ?? [];
      if (verses.length !== v2 - v1 + 1) throw new Error(`${file}: ${book} ${ch}:${v1}-${v2} has ${verses.length} verses`);
      // Crampon's straight quotes as French guillemets: after a full stop, comma, question… it closes
      // a speech (which may have begun before the passage); otherwise it opens one.
      const quotes = (t: string) =>
        lang === 'fr' ? t.replace(/(^|.)\s*"\s*/g, (_q, before: string) => (/[.,;!?]/.test(before) ? `${before} » ` : `${before}${before ? ' ' : ''}« `)).trim() : t;
      (out[id] ??= {})[lang] = verses.map((v) => [v.verse, quotes(tidy(v.text))]);
    }
  }
  const refs = Object.fromEntries(PASSAGES.map(([id, book, ch, v1, v2]) => [id, { book, ch, v1, v2 }]));
  const sources = Object.fromEntries(Object.entries(BIBLES).map(([l, b]) => [l, b.name]));
  const js = `// Written by scripts/scripture.ts (npm run scripture): the devotions' Scripture readings.
// Public-domain Bibles, from github.com/scrollmapper/bible_databases.
export const SOURCES = ${JSON.stringify(sources, null, 2)};
export const REFS = ${JSON.stringify(refs)};
export const READINGS = {
${Object.entries(out).map(([id, l]) => ` ${id}: {\n${Object.entries(l).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n')}\n },`).join('\n')}
};
`;
  mkdirSync(resolve(ROOT, 'web/js/devotions'), { recursive: true });
  writeFileSync(resolve(ROOT, 'web/js/devotions/readings.js'), js);
  console.log(`web/js/devotions/readings.js: ${PASSAGES.length} passages in ${Object.keys(BIBLES).length} languages`);
}
