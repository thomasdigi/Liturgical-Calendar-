/**
 * Assembles a static site in dist/: the viewer (web/) plus everything built in data/,
 * and data/available.json describing what's there so the viewer can grey out the rest.
 *   npm run build -- 2026-12-01 2027-02-28 --calendar general --version 1962 --lang en,fr
 *   npm run site
 * Any static host works (GitHub Pages: see .github/workflows/pages.yml).
 */
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { publicConfig } from '../src/config.ts';
import { DATA_DIR } from '../src/day.ts';
import { CHUNK, splitPieces } from '../web/js/packed.js';

const ROOT = resolve(import.meta.dirname, '..');
const DIST = resolve(ROOT, 'dist');
const ls = async (p: string) => (existsSync(p) ? (await readdir(p, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name) : []);

await rm(DIST, { recursive: true, force: true });
await mkdir(resolve(DIST, 'data'), { recursive: true });
await cp(resolve(ROOT, 'web'), DIST, { recursive: true });
// Chant notation (exsurge, MIT License), from Divinum Officium's copy.
await mkdir(resolve(DIST, 'vendor'), { recursive: true });
await cp(resolve(ROOT, 'vendor/divinum-officium/web/www/js/exsurge.js'), resolve(DIST, 'vendor/exsurge.js'));

// What was built: per calendar/version, the languages and dates that have a day index.
const combos: Record<string, string[]> = {};
let first = '';
let last = '';
for (const cal of await ls(DATA_DIR))
  for (const ver of await ls(resolve(DATA_DIR, cal))) {
    const langs: string[] = [];
    for (const lang of await ls(resolve(DATA_DIR, cal, ver))) {
      if (lang === 'latin' || lang === 'summary') continue;
      let any = false;
      for (const year of await ls(resolve(DATA_DIR, cal, ver, lang)))
        for (const md of await ls(resolve(DATA_DIR, cal, ver, lang, year))) {
          if (!existsSync(resolve(DATA_DIR, cal, ver, lang, year, md, 'index.json'))) continue;
          const date = `${year}-${md}`;
          any = true;
          if (!first || date < first) first = date;
          if (!last || date > last) last = date;
        }
      if (any) langs.push(lang);
    }
    if (langs.length) combos[`${cal}/${ver}`] = langs.sort();
  }
if (!first) {
  console.error('Nothing built yet. Run `npm run build -- <dates> …` first.');
  process.exit(1);
}

await cp(DATA_DIR, resolve(DIST, 'data'), {
  recursive: true,
  filter: (src) => !src.endsWith('.tmp') && !/[\/]data[\/]bibles([\/]|$)/.test(src), // (the devotions' Bibles: build input only)
});
await writeFile(resolve(DIST, 'data/config.json'), JSON.stringify(publicConfig()));

// The app's scripts bundled (esbuild): a few files instead of about fifty, so a first visit
// doesn't wait on one level of imports after another. Parts loaded only when needed (the
// e-book, booklets, saints, devotions, translations) stay separate files, loaded as before.
// The unbundled js/ folder stays too (the local server and the tests use it).
{
  const { build } = await import('esbuild');
  const out = resolve(DIST, 'js/app');
  const result = await build({
    entryPoints: [resolve(DIST, 'js/main.js')],
    bundle: true,
    splitting: true,
    format: 'esm',
    minify: true,
    target: 'es2022',
    outdir: out,
    chunkNames: 'c-[hash]',
    metafile: true,
    logLevel: 'warning',
  });
  const outputs = Object.entries(result.metafile.outputs);
  const rel = (f: string) => relative(DIST, resolve(ROOT, f)).replaceAll('\\', '/');
  const entry = outputs.find(([, o]) => o.entryPoint?.endsWith('js/main.js'))!;
  // What the start page needs at once (static imports): listed so the browser fetches them together.
  const preload = entry[1].imports.filter((i) => i.kind === 'import-statement').map((i) => rel(i.path));
  const page = resolve(DIST, 'index.html');
  let html = await readFile(page, 'utf8');
  if (!html.includes('src="js/main.js"')) throw new Error('index.html: js/main.js not found');
  html = html.replace('src="js/main.js"', `src="${rel(entry[0])}"`)
    .replace('</head>', `${preload.map((f) => `  <link rel="modulepreload" href="${f}">`).join('\n')}\n</head>`);
  // The early dictionary preload (index.html) names the bundled file of each language.
  const dicts: Record<string, string> = {};
  for (const [f, o] of outputs) {
    const m = Object.keys(o.inputs).map((i) => i.match(/js\/ui\/(\w+)\.js$/)).find(Boolean);
    if (m && f.endsWith('.js')) dicts[m[1]] = rel(f);
  }
  if (!html.includes('href: `js/ui/${u}.js`')) throw new Error('index.html: dictionary preload not found');
  html = html.replace('href: `js/ui/${u}.js`', `href: ${JSON.stringify(dicts)}[u]`);
  await writeFile(page, html);
  // The offline copy (sw.js) saves the bundled files instead of the separate ones.
  const sw = resolve(DIST, 'sw.js');
  const files = outputs.map(([f]) => rel(f)).filter((f) => f.endsWith('.js'));
  const src = (await readFile(sw, 'utf8')).replace(/^\s*'js\/[^']*\.js',\n/gm, '');
  if (!src.includes("'index.html',")) throw new Error('sw.js: shell list not found');
  if (!src.includes("const START_FILES = ['js/main.js'];")) throw new Error('sw.js: start files not found');
  await writeFile(sw, src.replace("'index.html',", `'index.html',\n${files.map((f) => `  '${f}',`).join('\n')}`)
    .replace("const START_FILES = ['js/main.js'];", `const START_FILES = ${JSON.stringify([rel(entry[0]), ...preload])};`));
  const kb = outputs.reduce((n, [, o]) => n + o.bytes, 0) / 1024;
  console.log(`Scripts bundled: ${files.length} files, ${kb.toFixed(0)} KB (start: ${preload.length + 1} files).`);
}

// ---------- texts stored once (see web/js/packed.js) ----------
// In each language folder (and the shared Latin), every piece of text that occurs more than once
// goes into one pack file; the day files then hold numbers in its place.
const MIN_PIECE = 24; // shorter pieces cost more as a reference than as text
type Part = { pack?: string; chunks?: number[]; latin?: { heading: string; latin: unknown }[]; sections: Record<string, unknown>[] };
/** Every text field of a part file, as [object, key]. */
function* textFields(part: Part): Generator<[Record<string, unknown>, string]> {
  for (const s of part.sections ?? []) for (const k of ['latin', 'vernacular']) if (typeof s[k] === 'string') yield [s, k];
  for (const s of part.latin ?? []) if (typeof s.latin === 'string') yield [s as Record<string, unknown>, 'latin'];
}
async function partFiles(folder: string): Promise<string[]> {
  const out: string[] = [];
  for (const year of await ls(folder)) {
    if (!/^\d{4}$/.test(year)) continue;
    for (const md of await ls(resolve(folder, year))) {
      for (const f of await readdir(resolve(folder, year, md))) if (f.endsWith('.json') && f !== 'index.json') out.push(resolve(folder, year, md, f));
    }
  }
  return out;
}
async function packFolder(folder: string): Promise<{ name: string; chunks: number; before: number; after: number } | null> {
  const files = (await partFiles(folder)).sort();
  if (!files.length) return null;
  const counts = new Map<string, number>();
  const usedIn = new Map<string, Map<string, number>>(); // piece → Hour or Mass ("matins", "mass") → times
  const firstUse = new Map<string, string>(); // piece → the first file using it (by date)
  let before = 0;
  for (const f of files) {
    const text = await readFile(f, 'utf8');
    before += text.length;
    const part = f.replace(/^.*\/(\d{4})\/(\d\d-\d\d)\/(.+)\.json$/, '$3').replace(/-\d+$/, '');
    for (const [o, k] of textFields(JSON.parse(text))) for (const p of splitPieces(o[k] as string)) {
      counts.set(p, (counts.get(p) ?? 0) + 1);
      const m = usedIn.get(p) ?? new Map<string, number>();
      m.set(part, (m.get(part) ?? 0) + 1);
      usedIn.set(p, m);
      if (!firstUse.has(p)) firstUse.set(p, f);
    }
  }
  // The pack is cut into chunks of CHUNK pieces, and a page downloads only the chunks it uses.
  // Pieces of the same Hour (or Mass), in the order the year uses them, sit together, so that one
  // page needs few chunks.
  const main = (p: string) => [...usedIn.get(p)!].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  const pack = [...counts].filter(([p, n]) => n > 1 && p.length >= MIN_PIECE).map(([p]) => p)
    .sort((a, b) => main(a).localeCompare(main(b)) || firstUse.get(a)!.localeCompare(firstUse.get(b)!) || a.localeCompare(b));
  const index = new Map(pack.map((p, i) => [p, i]));
  const name = `pack-${createHash('sha1').update(JSON.stringify(pack)).digest('hex').slice(0, 10)}`;
  await mkdir(resolve(folder, name), { recursive: true });
  let after = 0;
  const chunks = Math.ceil(pack.length / CHUNK);
  for (let c = 0; c < chunks; c++) {
    const json = JSON.stringify(pack.slice(c * CHUNK, (c + 1) * CHUNK));
    after += json.length;
    await writeFile(resolve(folder, name, `${c}.json`), json);
  }
  for (const f of files) {
    const part = JSON.parse(await readFile(f, 'utf8')) as Part;
    const used = new Set<number>();
    for (const [o, k] of textFields(part)) {
      const items: (string | number)[] = [];
      for (const p of splitPieces(o[k] as string)) {
        const i = index.get(p);
        if (i !== undefined) { items.push(i); used.add(Math.floor(i / CHUNK)); }
        else if (typeof items.at(-1) === 'string') items[items.length - 1] += p; // join neighbouring own text
        else items.push(p);
      }
      o[k] = items.length === 1 && typeof items[0] === 'string' ? items[0] : items;
    }
    part.pack = name;
    part.chunks = [...used].sort((a, b) => a - b);
    const out = JSON.stringify(part);
    after += out.length;
    await writeFile(f, out);
  }
  return { name, chunks, before, after };
}

const packs: Record<string, Record<string, { name: string; chunks: number }>> = {};
let packedBefore = 0;
let packedAfter = 0;
for (const combo of Object.keys(combos)) {
  const [cal, ver] = combo.split('/');
  packs[combo] = {};
  for (const folder of await ls(resolve(DIST, 'data', cal, ver))) {
    if (folder === 'summary') continue;
    const r = await packFolder(resolve(DIST, 'data', cal, ver, folder));
    if (!r) continue;
    packs[combo][folder] = { name: r.name, chunks: r.chunks };
    packedBefore += r.before;
    packedAfter += r.after;
  }
}
console.log(`Texts stored once: ${(packedBefore / 1e6).toFixed(1)} MB of day files became ${(packedAfter / 1e6).toFixed(1)} MB.`);

await writeFile(resolve(DIST, 'data/available.json'), JSON.stringify({ first, last, combos, packs }));

let bytes = 0;
let files = 0;
async function du(p: string) {
  for (const d of await readdir(p, { withFileTypes: true })) {
    const q = resolve(p, d.name);
    if (d.isDirectory()) await du(q);
    else {
      files++;
      bytes += (await stat(q)).size;
    }
  }
}
await du(DIST);
console.log(`dist/: ${files} files, ${(bytes / 1e6).toFixed(1)} MB; dates ${first} to ${last}; ${Object.keys(combos).length} calendar/version pair(s).`);
