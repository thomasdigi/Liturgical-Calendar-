// The Roman rite in Slavonic (Rite → Slavonic): the day's Mass as in the other rites, with the
// Slavonic of the Rimski misal (1927, Latin letters) in place of the Latin wherever this site has it.
// web/slavonic/dict.json gives the Slavonic of each Latin prayer, line or sentence (built from the
// Slavonic Mass pages, web/slavonic/slv-*.json). What isn't there stays in Latin, with a note.
import { state } from './state.js';

let dict = null;
// The dictionary, and its entries by the first 40 letters (to allow small differences of length).
const loadDict = () => (dict ??= fetch('slavonic/dict.json').then((r) => r.json()).then((D) => {
  const near = new Map();
  for (const [k, v] of Object.entries(D)) {
    const [len, head] = k.split(':');
    if (head?.length === 40) (near.get(head) ?? near.set(head, []).get(head)).push([+len, v]);
  }
  return { D, near };
}).catch(() => { dict = null; return { D: {}, near: new Map() }; }));

/** The same key as scratchpad dict.py: letters only, no accents, æ → ae, j → i. */
export function norm(s) {
  return s.replace(/<[^>]+>/g, '').replace(/\([^)]*\)/g, '').replace(/&[a-z]+;/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/[^a-z]/g, '');
}
const keyOf = (n) => `${n.length}:${n.slice(0, 40)}`;
const sentences = (t) => t.trim().split(/(?<=[.?!])\s+/).filter((x) => norm(x));

/** The entry for a normalised text: exact, or (long texts) the same beginning and nearly the same length. */
function find({ D, near }, n) {
  if (D[keyOf(n)]) return D[keyOf(n)];
  if (n.length < 60) return null;
  const tol = Math.max(3, n.length * 0.04);
  const best = (near.get(n.slice(0, 40)) ?? []).filter(([l]) => Math.abs(l - n.length) <= tol)
    .sort((x, y) => Math.abs(x[0] - n.length) - Math.abs(y[0] - n.length))[0];
  return best ? best[1] : null;
}

/** The Slavonic of one piece of Latin text (no tags), or null. */
function slavonicOf(X, text) {
  const n = norm(text);
  if (n.length < 3) return null;
  const v = find(X, n);
  if (v) return v;
  // The end of a prayer ("Per Dóminum nostrum…"): shortened in the Missal ("Gospodem našim.").
  if (X.D[`@${n.slice(0, 14)}`] && n.length < 260) return X.D[`@${n.slice(0, 14)}`];
  // Sentence by sentence: the longest run of sentences found, from the left.
  const s = sentences(text);
  if (s.length < 2) return null;
  const out = [];
  for (let i = 0; i < s.length;) {
    let k = Math.min(s.length, i + 3);
    for (; k > i; k--) { const w = find(X, norm(s.slice(i, k).join(' '))); if (w) { out.push(w); break; } }
    if (k === i) return null;
    i = k;
  }
  return out.join(' ');
}

const RUBRIC = /<span class="rubric[^"]*"[^>]*>[^<]*<\/span>/g;
/** A line: its leading red marks (℣. ℟. S. M., a reference), and its words without the red instructions inside it. */
// The saint's name the day page adds after "N." in a prayer of the Common (src/day.ts, supplyNames).
const SUPPLIED = /\s*<span class="supplied"[^>]*>[^<]*<\/span>/g;
function split(html) {
  const [, lead, rest] = html.match(/^(\s*(?:<span class="rubric[^"]*"[^>]*>[^<]*<\/span>\s*)*)([\s\S]*)$/);
  const names = rest.match(SUPPLIED) ?? [];
  const text = rest.replace(SUPPLIED, '').replace(/<span class="initial">([^<]*)<\/span>/g, '$1').replace(RUBRIC, ' ').replace(/<[^>]+>/g, '');
  return { lead, rest, text, names, words: !!norm(text) };
}
// The Missal prints "I." (ime, name) where the Latin has "N.": the name goes after it, as in the Latin.
const withNames = (v, names) => {
  if (!names.length) return v;
  let i = 0;
  const out = v.replace(/\b(I\.(?:\s+i\s+I\.)?)/g, (m) => (i < names.length ? m + names[i++] : m));
  return i ? out : `${v}${names.join('')}`;
};
// The Missal's own instructions inside a prayer, in brackets: in red, as the other instructions.
const red = (v) => v.replace(/\([^)]*\)/g, (m) => `<span class="rubric">${m}</span>`);
const withInitial = (rest, v) => red(/^\s*<span class="initial">/.test(rest) ? `<span class="initial">${v[0]}</span>${v.slice(1)}` : v);

/**
 * The lines of a section in Slavonic. A line not found alone may be one prayer printed over several
 * lines (the Canon): then the Slavonic goes in its first line and the others keep only their red marks.
 * Returns [lines, found, words].
 */
function slavonicLines(X, lines) {
  const L = lines.map(split);
  const out = [...lines];
  let found = 0, words = 0;
  for (let i = 0; i < L.length; i++) {
    if (!L[i].words) continue;
    words++;
    const v = slavonicOf(X, L[i].text);
    if (v) { out[i] = L[i].lead + withNames(withInitial(L[i].rest, v), L[i].names); found++; continue; }
    let text = L[i].text;
    for (let j = i + 1; j < Math.min(L.length, i + 10); j++) {
      if (!L[j].words) continue;
      text += ` ${L[j].text}`;
      const w = slavonicOf(X, text);
      if (!w) continue;
      out[i] = L[i].lead + withNames(withInitial(L[i].rest, w), L.slice(i, j + 1).flatMap((x) => x.names));
      for (let k = i + 1; k <= j; k++) if (L[k].words) { out[k] = L[k].lead; words++; found++; }
      found++; i = j;
      break;
    }
  }
  return [out, found, words];
}

const HEADINGS = {
  Introitus: 'Pristup', Oratio: 'Molitva', Lectio: 'Čtenje', Graduale: 'Stepennaja', Tractus: 'Tegnenje',
  Sequentia: 'Poslědovnica', Evangelium: 'Evanǵelije', Offertorium: 'Prinos', Secreta: 'Tajnaja',
  Communio: 'Pričešćenje', Postcommunio: 'Popričešćenje', Praefatio: 'Prědslovje', Prefatio: 'Prědslovje',
};

/**
 * The part's sections with the Slavonic in the first column; the second column is the Latin
 * (state.slvMode 'latin') or the language chosen. `vn(s, i)` gives a section's translation.
 * Returns { sections, latinLeft }: latinLeft counts the sections still in Latin.
 */
export async function toSlavonic(sections, vn) {
  const X = await loadDict();
  let latinLeft = 0;
  const out = sections.map((s, i) => {
    const second = state.slvMode === 'latin' ? s.latin : vn(s, i);
    if (!s.latin) return { ...s, vernacular: second, fallback: null };
    const parts = s.latin.split(/(<br\s*\/?>\n?)/i);
    const [lines, found, words] = slavonicLines(X, parts.filter((x, k) => !(k % 2)));
    if (found < words) latinLeft++;
    const latin = parts.map((x, k) => (k % 2 ? x : lines[k / 2])).join('');
    const hl = s.heading.latin;
    const heading = { latin: HEADINGS[hl] ?? hl, vernacular: state.slvMode === 'latin' ? hl : s.heading.vernacular };
    return { ...s, heading, latin, vernacular: second, fallback: null };
  });
  return { sections: out, latinLeft };
}
