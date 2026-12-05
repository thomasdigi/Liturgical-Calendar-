/**
 * Alban Butler, "The Lives of the Fathers, Martyrs, and Other Principal Saints" (the 1895 Benziger
 * edition of Butler's own text, public domain), from Project Gutenberg: only these volumes are there.
 *   sources/butler/butler-jan-mar.txt   https://www.gutenberg.org/ebooks/20450  (January–March)
 *   sources/butler/butler-jul.txt       https://www.gutenberg.org/ebooks/49604  (July)
 * Split into lives: { date: "MM-DD", heading: "ST. GENEVIEVE, OR GENOVEFA, V.", paras: [HTML] }.
 * Footnotes are left out.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export interface ButlerLife {
  date: string;
  heading: string;
  paras: string[];
}

const MONTHS: Record<string, string> = { JANUARY: '01', FEBRUARY: '02', MARCH: '03', JULY: '07' };
const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 };
const roman = (s: string) => {
  if (/^\d+$/.test(s)) return +s;
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const v = ROMAN[s[i]], w = ROMAN[s[i + 1]] ?? 0;
    n += v < w ? -v : v;
  }
  return n;
};
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const HEAD = /^(S|ST|STS|SS|SAINT|SAINTS|B|BB|BLESSED|THE)\b\.?/;

export function parseButler(text: string): ButlerLife[] {
  const body = text.split(/\*\*\* END OF THE PROJECT GUTENBERG/)[0].replace(/\r/g, '');
  const paras = body.split(/\n\s*\n/).map((p) => p.split('\n').map((l) => l.trim()).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
  const out: ButlerLife[] = [];
  let date = '';
  let cur: ButlerLife | null = null;
  let inHeading = false;
  let skip = false; // in a block of footnotes
  for (let p of paras) {
    if (/^FOOTNOTES$/.test(p) && date) break; // (July: all the notes at the end of the book)
    const day = /^(JANUARY|FEBRUARY|MARCH|JULY) ([IVXL]+|\d+)\.?$/.exec(p);
    if (day) {
      date = `${MONTHS[day[1]]}-${String(roman(day[2])).padStart(2, '0')}`;
      cur = null;
      inHeading = false;
      skip = false;
      continue;
    }
    if (!date) continue;
    p = p.replace(/\{\d{3}\}/g, ' ').replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim();
    if (!p) continue;
    if (/^Footnotes?:/i.test(p)) { skip = true; continue; }
    const caps = /[A-Z]/.test(p) && !/[a-z]/.test(p) && p.length < 160;
    if (caps && (HEAD.test(p) || inHeading)) {
      if (inHeading && cur) cur.heading += ` ${p}`;
      else {
        cur = { date, heading: p, paras: [] };
        out.push(cur);
        inHeading = true;
      }
      skip = false;
      continue;
    }
    inHeading = false;
    if (skip || !cur || /^\d+\.\s/.test(p)) continue;
    let html = esc(p).replace(/_([^_]+)_/g, '<i>$1</i>');
    // The sources under the heading ("From Palladius…", "A.D. 394.") in italics.
    if (!cur.paras.length && /^(From|See|Taken|Extracted|Abridged|Collected|Compiled) /.test(p)) html = `<i>${html}</i>`;
    if (/^A\.\s?D\.\s?\d+\.?$/.test(p)) html = `<i>${html}</i>`;
    cur.paras.push(html);
  }
  return out.filter((l) => l.paras.join(' ').length > 200);
}

export function butlerLives(): ButlerLife[] {
  const dir = resolve(import.meta.dirname, '../sources/butler');
  return ['butler-jan-mar.txt', 'butler-jul.txt'].flatMap((f) => parseButler(readFileSync(resolve(dir, f), 'utf8')));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const all = butlerLives();
  console.log(all.length);
  for (const l of all.slice(0, 25)) console.log(l.date, '|', l.heading, '|', l.paras.length, l.paras.join(' ').length);
  const by = new Map<string, number>();
  for (const l of all) by.set(l.date, (by.get(l.date) ?? 0) + 1);
  console.log('days', by.size);
}
