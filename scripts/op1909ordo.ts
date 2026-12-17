// Compare the 1909 rules (src/op1909rules.ts) with a printed Dominican Ordo (the scan text from archive.org):
//   npx tsx scripts/op1909ordo.ts <ordo_djvu.txt> <year> [--all]
// The Ordo for 1913 (KUL Lublin, archive.org dlibra.kul.pl.34310_V-6842_Ordo-Divini-Officii-) is the first test.
// Each day of the Ordo begins "Fer. 2." … "Fer. 6.", "Sabb." or "DOM."; the days are read in order and checked
// against the weekday, so that a day the scan lost does not shift the rest.
import { readFileSync } from 'node:fs';
import { addDays, office1909 } from '../src/op1909rules.ts';
import { easter } from '../src/fasting.ts';

const [file, yearArg] = process.argv.slice(2);
const year = +yearArg;
const lines = readFileSync(file, 'utf8').split('\n');
const start = lines.findIndex((l) => /^JANUARIUS/.test(l.trim()));
const DAY = /^[^A-Za-z*]{0,8}(?:[tTFJ]{1,2}[^A-Za-z]{0,3})?(Fer\.?\s*([2-6]|II|III|IV|V|VI)[.:]?|Sabb\.|DOM\.)\s*(.*)$/;
const RN: Record<string, number> = { II: 2, III: 3, IV: 4, V: 5, VI: 6 };
const entries: { wd: number; text: string }[] = [];
for (let i = start; i < lines.length; i++) {
  const m = lines[i].match(DAY);
  if (!m) continue;
  const wd = m[1].startsWith('Sabb') ? 6 : m[1].startsWith('DOM') ? 0 : (RN[m[2]] ?? +m[2]) - 1;
  entries.push({ wd, text: (m[3] + ' ' + (lines[i + 1] ?? '')).replace(/\s+/g, ' ').trim() });
}
const weekday = (d: string) => new Date(`${d}T12:00:00Z`).getUTCDay();
const words = (s: string) => new Set(s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/æ/g, 'ae').replace(/j/g, 'i')
  .replace(/[^a-z ]/g, ' ').split(' ').filter((w) => w.length > 3 && !['infra', 'octavam', 'conf', 'virg', 'mart', 'eccl', 'doct', 'apost', 'lect', 'dupl', 'totum', 'duplex', 'feria', 'hebd'].includes(w)));
const alike = (a: string, b: string) => { const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w) || [...B].some((x) => x.slice(0, 4) === w.slice(0, 4))) n++; return n >= 1 && n / Math.max(1, Math.min(A.size, B.size)) >= 0.34; };

const E = easter(year);
const adv1 = (() => { const x = `${year}-11-30`; const w = weekday(x); return addDays(x, w <= 3 ? -w : 7 - w); })();
/** A Roman number as the scan gives it (П = II, Ш = III, ТУ = IV …). */
const roman = (r: string) => {
  const t = r.replace(/П/g, 'II').replace(/Ш|IH|WI/g, 'III').replace(/ТУ|1V/g, 'IV').replace(/У/g, 'V').replace(/H/g, 'II').replace(/[^IVX]/g, '');
  let n = 0; const v: Record<string, number> = { I: 1, V: 5, X: 10 };
  for (let i = 0; i < t.length; i++) n += v[t[i]] < (v[t[i + 1]] ?? 0) ? -v[t[i]] : v[t[i]];
  return n;
};
function anchor(t: string, wd: number): string | null {
  const at = (k: number) => addDays(E, k);
  const rules: [RegExp, (m: RegExpMatchArray) => string][] = [
    [/Septuages/, () => at(-63)], [/Sexages/, () => at(-56)], [/Quinquag/, () => at(-49)], [/CINERUM/, () => at(-46)],
    [/DOM\.\s*([IVXПШТУHW1]+)\.?\s*Quadrag/, (m) => at(-42 + 7 * (roman(m[1]) - 1))],
    [/DOM\. Passionis/, () => at(-14)], [/Ramis Palm/, () => at(-7)], [/COENA DOMINI/, () => at(-3)], [/RESURRECTIO/, () => at(0)],
    [/IN ALBIS/, () => at(7)], [/DOM\.\s*([IVXПШТУHW1]+)\.?\s*P\.\s*\S\.\s*P\./, (m) => at(7 + 7 * roman(m[1]))],
    [/INFRA OCT\. ASC/, () => at(42)], [/PENTECOSTES/, () => at(49)], [/DOM\. SS\. TRINITATIS/, () => at(56)],
    [/INFRA OCT\. CORP/, () => at(63)], [/DOM\.\s*([IVXПШТУHW1]+)\.?\s*(?:ET ULT\.\s*)?[Pp]\.\s*\S\.\s*T/, (m) => at(63 + 7 * roman(m[1]))],
    [/DOM\.\s*([IVXПШТУHW1]+)\.?\s*ADV/, (m) => addDays(adv1, 7 * (roman(m[1]) - 1))],
  ];
  for (const [re, f] of rules) {
    const m = t.match(re);
    if (m) { const x = f(m); if (weekday(x) === wd && x.startsWith(String(year))) return x; }
  }
  return null;
}
let d = `${year}-01-01`, ok = 0, n = 0;
const bad: string[] = [];
for (const e of entries) {
  // The scan's columns are jumbled, so only days whose date is fixed by their own name
  // (the Sundays and the great days of the season) are compared.
  const head = (e.wd === 0 ? "DOM. " : "") + e.text.slice(0, 60);
  const fixed = anchor(head, e.wd);
  if (!fixed) continue;
  d = fixed;
  const title = e.text.split(/ — |\(\d|\(3 L|\(2/)[0];
  const o = office1909(d);
  n++;
  // the Ordo names the Office first; a temporal day may be named by its Sunday or week
  const same = alike(title, o.title) || (o.kind !== 'feast' && /^(Fer|Sabb|de ea|DOM|Dominica|Feria)/i.test(title) && !/^S\.|^B\.|^SS\./.test(title));
  if (same) ok++; else bad.push(`${d} ${'SMTWTFS'[weekday(d)]} Ordo: ${title.slice(0, 70)} | rules: ${o.title} [${o.rank}]${o.from ? ` (from ${o.from})` : ''}`);
  d = addDays(d, 1);
}
console.log(`Ordo ${year}: days read ${n}; agree ${ok} (${Math.round((100 * ok) / Math.max(n, 1))}%)`);
console.log(bad.slice(0, process.argv.includes('--all') ? 999 : 60).join('\n'));
