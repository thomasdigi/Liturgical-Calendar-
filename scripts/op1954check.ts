// Checks the 1954 rules (src/op1954rules.ts) against dominicanrite.com's 14 months: the Office named, and the
// commemorations.   npx tsx scripts/op1954check.ts [--list]
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { office1954, plain1954, TEMPORAL } from '../src/op1954rules.ts';
const days = JSON.parse(gunzipSync(readFileSync('sources/dominican-old/op1954/days.json.gz')).toString()) as Record<string, { t: string[][] }>;
const p8 = (s: string) => plain1954(s).slice(0, 10);
let ok = 0, okc = 0, n = 0;
for (const d of Object.keys(days).sort()) {
  const site = days[d].t, o = office1954(d); n++;
  const siteTemporal = TEMPORAL.test(site[0][0]) && !/Sanctæ Mariæ Sabbato/.test(site[0][0]);
  const same = siteTemporal ? o.kind === 'temporal' : p8(site[0][0]) === p8(o.title);
  if (same) ok++;
  const sc = site.slice(1).map(([l]) => l.match(/^Commemoratio[^:]*:\s*(.+)$/)?.[1]).filter(Boolean).map((x) => p8(x!)).sort().join(',');
  const oc = o.commemorations.map(p8).sort().join(',');
  if (same && sc === oc) okc++;
  if (process.argv.includes('--list') && (!same || sc !== oc)) console.log(d, same ? 'comm' : 'OFFICE', '|', site.map((x) => x[0].slice(0, 45)).join(' ; '), '| rules:', o.title.slice(0, 45), o.commemorations.map((c) => c.slice(0, 30)).join(' ; '));
}
console.log(`Office: ${ok}/${n} (${(ok * 100 / n).toFixed(1)}%); with the commemorations: ${okc}/${n} (${(okc * 100 / n).toFixed(1)}%)`);
