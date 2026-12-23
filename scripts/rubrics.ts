/**
 * The rubrics of 1960 (menu → Rubrics), in our own English translation from the Latin
 * (the Missale Romanum of 1962, and the Acta Apostolicae Sedis 52, 1960), kept in sources/roman-rubrics/:
 *   general-1960-en.txt     the General Rubrics (Codex Rubricarum, nn. 1–137), for both books
 *   breviary-1960-en.txt    the General Rubrics of the Roman Breviary (nn. 138–268)
 *   missal-1960-en.txt      the General Rubrics of the Roman Missal (nn. 269–530)
 * (Until December 2026 the English came from Divinum Officium's help files, which take it from a
 * book we may not copy.) Each is split into its chapters, as clean HTML (numbered paragraphs, lettered items).
 *
 *   npx tsx scripts/rubrics.ts     writes web/js/devotions/rubrics/<doc>.js (committed)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = resolve(ROOT, 'web/js/devotions/rubrics');

const DOCS = [
  { id: 'general', own: 'general-1960-en.txt', title: 'General Rubrics (1960)', latin: 'Rubricae generales', numbers: '1–137' },
  { id: 'breviary', own: 'breviary-1960-en.txt', title: 'General Rubrics of the Roman Breviary (1960)', latin: 'Rubricae generales Breviarii Romani', numbers: '138–268' },
  { id: 'missal', own: 'missal-1960-en.txt', title: 'General Rubrics of the Roman Missal (1960)', latin: 'Rubricae generales Missalis Romani', numbers: '269–530' },
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
interface Chapter { id: string; title: string; html: string }

/**
 * Our own translation, kept in sources/roman-rubrics/*-en.txt: "## " a chapter, "### " and "#### " headings in it,
 * "# " a comment; paragraphs are parted by a blank line and open with their number ("12. "), or with "= 12. " for an
 * entry of the table of precedence (numbered apart, so given no id); each further line becomes a line of its own.
 */
function parseOwn(raw: string): Chapter[] {
  const chapters: Chapter[] = [];
  let cur: Chapter | null = null;
  for (const b of raw.replace(/\r/g, '').split(/\n\s*\n+/).map((x) => x.trim()).filter(Boolean)) {
    const lines = b.split('\n').map((l) => l.trim()).filter((l) => l && !/^# /.test(l));
    if (!lines.length) continue;
    const h = /^(#{2,4}) (.+)$/.exec(lines[0]);
    if (h) {
      if (h[1] === '##') { cur = { id: String(chapters.length + 1), title: h[2], html: '' }; chapters.push(cur); }
      else if (cur) cur.html += `<h${h[1].length}>${esc(h[2])}</h${h[1].length}>`;
      if (lines.length > 1) throw new Error(`text under a heading without a blank line: ${lines[1]}`);
      continue;
    }
    if (!cur) throw new Error(`text before the first chapter: ${lines[0]}`);
    const [first, ...rest] = lines;
    const num = /^(=\s*)?(\d+)\.\s+/.exec(first);
    const lead = num ? `<b class="rn">${num[2]}.</b> ${esc(first.slice(num[0].length))}` : esc(first);
    cur.html += `<p${num && !num[1] ? ` id="n${num[2]}"` : ''}>${lead}${rest.map((l) => `<span class="ri">${esc(l)}</span>`).join('')}</p>`;
  }
  return chapters;
}

mkdirSync(OUT, { recursive: true });
for (const d of DOCS) {
  const chapters = parseOwn(readFileSync(resolve(ROOT, 'sources/roman-rubrics', d.own), 'utf8'));
  const doc = { id: d.id, title: d.title, latin: d.latin, numbers: d.numbers, chapters };
  const from = `our own translation from the Latin (sources/roman-rubrics/${d.own})`;
  writeFileSync(resolve(OUT, `${d.id}.js`), `// ${d.title}: ${from}. Made by scripts/rubrics.ts.\nexport default ${JSON.stringify(doc)};\n`);
  console.log(d.id, chapters.length, 'chapters:', chapters.map((c) => c.title).join(' | ').slice(0, 600));
}
