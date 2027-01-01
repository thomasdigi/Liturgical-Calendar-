import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// The published site bundles the scripts (scripts/site.ts, esbuild). The bundler keeps a file loaded with
// import() only when the file is named in full there. A file named through a variable is left out, and the
// Office of that rite stays on "Loading" on the published site (seen for Sarum and Ambrosian, Jan 2027).
describe('rite loader', () => {
  it('names every imported file in full', () => {
    const src = readFileSync('web/js/rites/index.js', 'utf8');
    const calls = [...src.matchAll(/import\(([^)]*)\)/g)].map((m) => m[1].trim());
    expect(calls.length).toBeGreaterThan(5);
    for (const c of calls) expect(c).toMatch(/^'\.\/[\w-]+\.js'$/);
  });
});
