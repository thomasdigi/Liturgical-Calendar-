// Fixes, in every language Divinum Officium has, the seasonal forms of the Gradual in some votive
// Masses and Commons (menu → Votive Masses), by moving texts already in DO's files (no new text):
//  - Propaganda, Coronatio: [Tractus] (used from Septuagesima to Easter) held only the Tract;
//    the Gradual comes first, as in DO's other files: the Gradual's verses + the Tract.
//  - C4a, Coronatio: [GradualeP] lacked "Alleluia" after its first verse (each verse of the
//    paschal Alleluia ends with it, as in C4, C5, C6). Coronatio's "Matt 6:18" is Matt 16:18.
//  - V4 (St Joseph): no [GradualeP]: the paschal Alleluia of the Solemnity of St Joseph
//    (Tempora/Pasc2-3), whose Mass the votive Mass is.
// Run once: node tools/votive-graduals.mjs → texts/horas|missa/<Language>/Commune/…
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';

const WWW = new URL('../vendor/divinum-officium/web/www/', import.meta.url).pathname;
const OUT = new URL('../texts/', import.meta.url).pathname;
const sections = (txt) => {
  const m = new Map(); let cur = null;
  for (const line of txt.split('\n')) {
    const h = /^\[([^\]]+)\]\s*$/.exec(line);
    if (h) { cur = h[1]; m.set(cur, []); } else if (cur) m.get(cur).push(line);
  }
  for (const [k, v] of m) { while (v.length && !v[v.length - 1].trim()) v.pop(); m.set(k, v); }
  return m;
};
const ALL = /^(Al+[eé]l[uú][ij]?a|Aleluya|Aleluja|Alleluia|Halleluja|Аліл)/i;
const wrote = [];
function add(rel, name, lines) {
  const file = OUT + rel;
  const old = existsSync(file) ? readFileSync(file, 'utf8').trimEnd() + '\n\n' : '';
  if (old.includes(`[${name}]`)) throw new Error(`${rel} already has [${name}]`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${old}[${name}]\n${lines.join('\n')}\n`);
  wrote.push(`${rel} [${name}]`);
}
const langs = (sub) => readdirSync(WWW + sub).filter((l) => l !== 'Latin-gabc');

for (const area of ['horas', 'missa']) for (const L of langs(area)) {
  const read = (p) => (existsSync(`${WWW}${area}/${L}/${p}`) ? sections(readFileSync(`${WWW}${area}/${L}/${p}`, 'utf8')) : null);
  if (area === 'horas') {
    const c4a = read('Commune/C4a.txt')?.get('GradualeP');
    if (c4a) {
      const fixed = verseAlleluias(c4a);
      if (fixed) add(`horas/${L}/Commune/C4a.txt`, 'GradualeP', fixed);
    }
    const v4 = read('Commune/Votiva/V4.txt');
    const pasc = existsSync(`${WWW}missa/${L}/Tempora/Pasc2-3.txt`) ? sections(readFileSync(`${WWW}missa/${L}/Tempora/Pasc2-3.txt`, 'utf8')).get('Graduale') : null;
    if (v4 && !v4.has('GradualeP') && pasc?.length) add(`horas/${L}/Commune/Votiva/V4.txt`, 'GradualeP', pasc);
  } else {
    for (const n of ['Propaganda', 'Coronatio']) {
      const s = read(`Commune/${n}.txt`);
      const g = s?.get('Graduale'), tr = s?.get('Tractus');
      if (!g || !tr) continue;
      const cut = g.findIndex((l) => ALL.test(l.trim()));
      const grad = cut > 0 ? g.slice(0, cut) : null;
      const firstText = grad?.find((l) => l.trim() && !l.startsWith('!'));
      if (grad && firstText && !tr.some((l) => l.includes(firstText.trim().slice(0, 30)))) add(`missa/${L}/Commune/${n}.txt`, 'Tractus', [...grad, ...tr]);
      if (n === 'Coronatio' && s.get('GradualeP')) {
        const fixed = verseAlleluias(s.get('GradualeP').map((l) => l.replace(/^!Matt 6:18/, '!Matt 16:18')));
        if (fixed) add(`missa/${L}/Commune/${n}.txt`, 'GradualeP', fixed);
      }
    }
  }
}

/** The paschal Alleluia with "Alleluia" after each verse (taken from its own last line), or null if already so. */
function verseAlleluias(lines) {
  const word = /(\S*[Aa]l+[eé]l[uú][ij]?a|Aleluya|Aleluja|Halleluja|Аліл\S*)[.!]?\s*$/.exec(lines.filter((l) => l.trim()).pop() || '')?.[1];
  if (!word) return null;
  const text = lines.map((l, i) => ({ l, i })).filter(({ l }) => l.trim() && !l.startsWith('!') && !ALL.test(l.trim().replace(/^V\.\s*/, '')));
  let changed = false;
  const out = [...lines];
  for (const { l, i } of text.slice(0, -1)) {
    if (!new RegExp(`${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.?\\s*$`, 'i').test(l.trim()) && !/al+[eé]l[uú][ij]?a\.?\s*$/i.test(l.trim())) {
      out[i] = `${l.trimEnd().replace(/[.,;:]?$/, '.')} ${word.replace(/[.!]$/, '')}.`; changed = true;
    }
  }
  return changed || out.some((l, i) => l !== lines[i]) ? out : null;
}
console.log(wrote.join('\n'));
