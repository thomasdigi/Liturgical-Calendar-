// Every script of the app must be in the service worker's list (web/sw.js), or that part of the app
// will not open offline.
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

describe('the offline list (web/sw.js)', () => {
  it('names every script of the app', () => {
    const sw = readFileSync('web/sw.js', 'utf8');
    const missing = walk('web/js').filter((f) => f.endsWith('.js')).map((f) => relative('web', f).replace(/\\/g, '/'))
      .filter((f) => !sw.includes(`'${f}'`));
    expect(missing).toEqual([]);
  });
});
