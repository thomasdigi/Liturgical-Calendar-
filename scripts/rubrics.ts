/**
 * The rubrics (menu → Rubrics), from Divinum Officium's English translations of the 1960 rubrics
 * (web/www/horas/Help/Rubrics/):
 *   General Rubrics.html          the General Rubrics (Codex Rubricarum, nn. 1–137), for both books
 *   Breviary 1960.html            the General Rubrics of the Roman Breviary (nn. 138–…)
 *   Missal1960 rubrics.html       the General Rubrics of the Roman Missal (nn. 269–…)
 * Each is split into its chapters, as clean HTML (numbered paragraphs, lettered items).
 *
 *   npx tsx scripts/rubrics.ts     writes web/js/devotions/rubrics/<doc>.js (committed)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DIR = resolve(ROOT, 'vendor/divinum-officium/web/www/horas/Help/Rubrics');
const OUT = resolve(ROOT, 'web/js/devotions/rubrics');

const DOCS = [
  { id: 'general', file: 'General Rubrics.html', title: 'General Rubrics (1960)', latin: 'Rubricae generales', numbers: '1–137' },
  { id: 'breviary', file: 'Breviary 1960.html', title: 'General Rubrics of the Roman Breviary (1960)', latin: 'Rubricae generales Breviarii Romani', numbers: '138–268' },
  { id: 'missal', file: 'Missal1960 rubrics.html', title: 'General Rubrics of the Roman Missal (1960)', latin: 'Rubricae generales Missalis Romani', numbers: '269–530' },
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ENT: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–', hellip: '…' };
const unescape = (s: string) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&(\w+);/g, (m, n) => ENT[n.toLowerCase()] ?? m);
/** Sentence case for a heading in capitals ("CHAPTER I : GENERAL NORMS" → "Chapter I: General norms"). */
function heading(s: string) {
  s = s.replace(/\s+/g, ' ').replace(/\s+:/g, ':').trim();
  if (s === s.toUpperCase()) {
    s = s.toLowerCase().replace(/^./, (c) => c.toUpperCase())
      .replace(/\b(chapter|title) ([ivxl]+)\b/gi, (_, w, n) => `${w[0].toUpperCase()}${w.slice(1)} ${n.toUpperCase()}`)
      .replace(/: (.)/, (_, c) => `: ${c.toUpperCase()}`);
  }
  return s.replace(/\bTHE\b/g, 'the');
}

interface Chapter { id: string; title: string; html: string }

function parse(raw: string): Chapter[] {
  let s = raw.replace(/\r/g, '');
  // Headings as markers, then line breaks; every other tag removed.
  s = s.replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => `\n\n\u0001${n}|${t.replace(/<[^>]+>/g, '')}\u0001\n\n`);
  s = s.replace(/<p[^>]*>\s*<font[^>]*>\s*<a href=#top>top<\/a>\s*<\/font>\s*<\/p>/gi, '\n\n');
  s = s.replace(/<\/?p[^>]*>/gi, '\n\n').replace(/<br\s*\/?>\s*<br\s*\/?>/gi, '\n\n').replace(/<br\s*\/?>/gi, '\n').replace(/<hr[^>]*>/gi, '\n\n');
  s = s.replace(/<[^>]+>/g, '');
  s = unescape(s).replace(/[ \t ]+/g, ' ');
  const blocks = s.split(/\n\s*\n+/).map((b) => b.trim()).filter(Boolean);
  const chapters: Chapter[] = [];
  let cur: Chapter | null = null;
  for (const b of blocks) {
    const h = /^\u0001(\d)\|([\s\S]*)\u0001$/.exec(b);
    if (h) {
      const level = +h[1];
      const title = heading(h[2]);
      if (!title) continue;
      if (level === 1) { cur = null; continue; }
      if (level === 2) { cur = { id: String(chapters.length + 1), title, html: '' }; chapters.push(cur); }
      else if (cur) cur.html += `<h${level}>${esc(title)}</h${level}>`;
      continue;
    }
    if (!cur || /^(top|source)$/i.test(b)) continue;
    const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
    const [first, ...rest] = lines;
    const num = /^(\d+)\.\s*/.exec(first);
    const lead = num ? `<b class="rn">${num[1]}.</b> ${esc(first.slice(num[0].length))}` : esc(first);
    cur.html += `<p${num ? ` id="n${num[1]}"` : ''}>${lead}${rest.map((l) => `<span class="ri">${esc(l)}</span>`).join('')}</p>`;
  }
  return chapters.filter((c) => c.html);
}

mkdirSync(OUT, { recursive: true });
for (const d of DOCS) {
  const chapters = parse(readFileSync(resolve(DIR, d.file), 'latin1').includes('Ã') ? readFileSync(resolve(DIR, d.file), 'utf8') : readFileSync(resolve(DIR, d.file), 'utf8'));
  const doc = { id: d.id, title: d.title, latin: d.latin, numbers: d.numbers, chapters };
  writeFileSync(resolve(OUT, `${d.id}.js`), `// ${d.title}: Divinum Officium's English translation (web/www/horas/Help/Rubrics/${d.file}). Made by scripts/rubrics.ts.\nexport default ${JSON.stringify(doc)};\n`);
  console.log(d.id, chapters.length, 'chapters:', chapters.map((c) => c.title).join(' | ').slice(0, 600));
}
