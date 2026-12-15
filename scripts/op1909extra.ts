// Texts the 1909 Dominican rules need that dominicanrite.com's 14 months lack (see DOMINICAN-OLD.md).
// First part: the Sundays after the Octave of Epiphany, which in 2027–2050 are always impeded by a feast and so are
// only commemorated (antiphon at Benedictus and Magnificat, and the prayer).
// The Dominican count is one behind the Roman: Dominican Sunday n post Octavam = Roman Sunday n+1 after Epiphany
// (1909 Breviary, vol. 1, p. 289 ff.). Latin and English from Divinum Officium (Tempora/Epi{n+1}-0), with its
// "rubrica praedicatorum" changes; Sunday I from the site itself (2027-01-17).
//   npx tsx scripts/op1909extra.ts  → sources/dominican-old/op1909/extra.json
import { readFileSync, writeFileSync } from 'node:fs';

const DO = 'vendor/divinum-officium/web/www/horas';
function sectionsOf(file: string): Record<string, string> {
  const out: Record<string, string> = {};
  let key = '';
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\[([^\]]+)\]/);
    if (m) { key = m[1]; out[key] = ''; continue; }
    if (key) out[key] += line + '\n';
  }
  return out;
}
/** A section's text, following "@:Key" references and the Dominican ("praedicatorum") variant, if any. */
function get(sec: Record<string, string>, key: string): string {
  const body = sec[key] ?? sec[key + '_'] ?? '';
  const lines = body.split('\n');
  const op = lines.findIndex((l) => /praedicatorum/.test(l));
  const use = op >= 0 ? lines.slice(op + 1) : lines;
  let text = use.find((l) => l.trim() && !l.startsWith('$') && !l.startsWith('(')) ?? '';
  const ref = text.match(/^@:([^:]+)(?::s\/(.+?)\/(.*?)\/)?$/);
  if (ref) {
    text = get(sec, ref[1]);
    if (ref[2]) text = text.replace(new RegExp(ref[2]), ref[3].replace(/\\\*/g, '*'));
  }
  return text.trim();
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const out: Record<string, unknown> = {};
for (let n = 1; n <= 5; n++) {
  const la = sectionsOf(`${DO}/Latin/Tempora/Epi${n + 1}-0.txt`);
  const en = sectionsOf(`${DO}/English/Tempora/Epi${n + 1}-0.txt`);
  const pick = (s: Record<string, string>) => ({ benedictus: get(s, 'Ant 2'), magnificat: get(s, 'Ant 3'), oratio: get(s, 'Oratio') });
  out[`Dominica ${ROMAN[n]} post Octavam Epiphaniae`] = { la: pick(la), en: pick(en), source: `Divinum Officium Tempora/Epi${n + 1}-0` };
}
// Sunday I as the site gives it (the Dominican text reads "matre ejus").
(out['Dominica I post Octavam Epiphaniae'] as { la: { benedictus: string } }).la.benedictus = 'Núptiæ factæ sunt * in Cana Galilǽæ: et erat ibi Jesus cum María matre ejus.';
writeFileSync('sources/dominican-old/op1909/extra.json', JSON.stringify({ sundaysAfterEpiphany: out }, null, 1) + '\n');
console.log(JSON.stringify(out, null, 1));
