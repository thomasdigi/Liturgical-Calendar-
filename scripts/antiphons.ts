/**
 * The Marian antiphons in chant (simple and solemn tones), for the Angelus page: copied from
 * Divinum Officium's chant files (Solesmes editions, transcribed by Andrew Hinkley).
 *   npx tsx scripts/antiphons.ts      writes web/js/devotions/antiphons.js (committed)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DIR = resolve(ROOT, 'vendor/divinum-officium/web/www/horas/Latin-gabc/chants/Psalterium/Mariaant');
const FILES = {
  alma: { simple: 'an--alma_redemptoris_simple_tone--solesmes_1961.1.gabc', solemn: 'an--alma_redemptoris--solesmes_1961.1.gabc' },
  ave: { simple: 'an--ave_regina_caelorum_simple_tone--solesmes.1.gabc', solemn: 'an--ave_regina_caelorum--solesmes.gabc' },
  regina: { simple: 'an--regina_caeli_simple_tone--solesmes.1.gabc', solemn: 'an--regina_caeli--solesmes.1.gabc' },
  salve: { simple: 'an--salve_regina_simple_tone--solesmes.1.gabc', solemn: 'an--salve_regina--solesmes_1961.1.gabc' },
};
const out: Record<string, Record<string, string>> = {};
for (const [k, tones] of Object.entries(FILES)) {
  for (const [tone, f] of Object.entries(tones)) (out[k] ??= {})[tone] = readFileSync(resolve(DIR, f), 'utf8').trim();
}
writeFileSync(resolve(ROOT, 'web/js/devotions/antiphons.js'), `// Written by scripts/antiphons.ts: the Marian antiphons in chant (GABC), simple and solemn tones,
// from Divinum Officium (Solesmes editions; transcribed by Andrew Hinkley).
export const ANTIPHONS = ${JSON.stringify(out, null, 1)};
`);
console.log('web/js/devotions/antiphons.js');
