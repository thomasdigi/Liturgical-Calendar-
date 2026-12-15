// Compare the 1909 rules (src/op1909rules.ts) with dominicanrite.com's 14 months: how many days agree.
//   npx tsx scripts/op1909check.ts [--all]
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { office1909 } from '../src/op1909rules.ts';

const days = JSON.parse(gunzipSync(readFileSync('sources/dominican-old/op1909/days.json.gz')).toString()) as Record<string, { t: string[][] }>;
const words = (s: string) => new Set(s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/æ/g, 'ae').replace(/j/g, 'i')
  .replace(/[^a-z ]/g, ' ').split(' ').filter((w) => w.length > 3 && !['infra', 'octavam', 'conf', 'virg', 'mart', 'eccl', 'doct', 'apost'].includes(w)));
export const alike = (a: string, b: string) => { const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w) || [...B].some((x) => x.slice(0, 5) === w.slice(0, 5))) n++; return n / Math.max(1, Math.min(A.size, B.size)) >= 0.5; };
let ok = 0, n = 0, prep = 0;
const bad: string[] = [];
for (const [d, v] of Object.entries(days).sort()) {
  const [title, rank] = v.t[0];
  const o = office1909(d);
  if (/praeparatione|præparatione/.test(rank)) { prep++; if (process.argv.includes('--all')) bad.push(`  (prep) ${d} site: ${title} | rules: ${o.title} [${o.rank}]`); continue; }
  n++;
  if (alike(title.replace(/\(translatum\)/, ''), o.title)) ok++;
  else bad.push(`${d} ${'SMTWTFS'[new Date(d).getUTCDay()]} site: ${title} [${rank}] | rules: ${o.title} [${o.rank}]${o.from ? ` (from ${o.from})` : ''}`);
}
console.log(`agree ${ok}/${n} (${Math.round((100 * ok) / n)}%); site days in preparation, not counted: ${prep}`);
console.log(bad.join('\n'));
