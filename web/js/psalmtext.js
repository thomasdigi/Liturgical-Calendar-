// Psalm tones as text (Settings → Chant → Psalm tones): a psalm's chant keeps its first verse in notes
// (the intonation, mediant and ending of the tone), and the other verses are printed as text marked
// for singing, as the chant books print them:
//   bold     the accented syllables of the cadences
//   italics  the preparatory syllables
//   †        the flex: after the last accented syllable before it, the voice drops
//   *        the mediant (the pause in the middle of the verse)
// The marks are Divinum Officium's own (its psalm-tone files mark these syllables: *bold* and
// _italic_ in the GABC lyrics), so the text says exactly what the notes sing. A psalm is changed only
// if every half-verse after the first has a marked syllable; otherwise (a canticle its files don't
// mark, or a verse missing in the source) it keeps all its notes.

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const CLEF = /^\s*[cf]b?[1-4]\s*$/;

/** The GABC's syllables: [{ lyric, notes }]. */
function syllables(body) {
  return [...body.matchAll(/([^()]*)\(([^)]*)\)/g)].map((m) => ({ lyric: m[1], notes: m[2] }));
}

/** A syllable's lyric as HTML: *x* bold (accent), _x_ italic (preparation), _^x^_ a rubric. */
function lyricHtml(lyric) {
  return esc(lyric)
    .replace(/_\^([^^]*)\^_/g, '<span class="rubric">$1</span>')
    .replace(/\^([^^]*)\^/g, '$1')
    .replace(/\*([^*]+)\*/g, '<b>$1</b>')
    .replace(/_([^_]+)_/g, '<i>$1</i>');
}

/** A verse label at a double bar: "2." (its number), ℣. or ℟. (the Gloria Patri), or ''. */
function label(lyric) {
  const s = lyric.replace(/\^/g, '').trim();
  if (/^V\/\.?$/.test(s)) return '℣.';
  if (/^R\/\.?$/.test(s)) return '℟.';
  return s;
}

/** Is this GABC a psalm or canticle sung to a psalm tone (an asterisk at the mediant of each verse)? */
export function isPsalmTone(src) {
  const body = src.includes('%%') ? src.split('%%').slice(1).join('%%') : src;
  return (body.match(/\*\s*\(:\)/g) || []).length >= 2 && /\(::\)/.test(body);
}

/** A Gospel canticle (Benedictus, Magnificat, Nunc dimittis): every verse begins with the intonation. */
export const isGospelCanticle = (src) => /^\s*name:\s*(Benedictus|Magnificat|Nunc dimittis)/im.test(src);

/**
 * Split a psalm's GABC: { first: the GABC of its first verse, verses: [{ label, html }] } (each verse
 * the text marked for singing), or null if it should keep all its notes.
 */
export function splitPsalm(src) {
  if (!isPsalmTone(src)) return null;
  const at = src.indexOf('%%');
  const head = at >= 0 ? src.slice(0, at + 2) : '';
  const body = at >= 0 ? src.slice(at + 2) : src;
  const syls = syllables(body);
  // The verses: each ends at a double bar, whose lyric is the next verse's label.
  const verses = [];
  let cur = { label: '', parts: [[]] };
  let firstEnd = -1; // index in `syls` of the first verse's double bar
  syls.forEach((s, i) => {
    if (/::/.test(s.notes)) {
      verses.push(cur);
      if (firstEnd < 0) firstEnd = i;
      cur = { label: label(s.lyric), parts: [[]] };
      return;
    }
    if (CLEF.test(s.notes) && !s.lyric.trim()) return;
    if (s.notes.trim() === ':' && s.lyric.trim() === '*') { cur.parts.push([]); return; }
    if (!s.lyric) return; // a bar or a note with no text
    cur.parts[cur.parts.length - 1].push(s);
  });
  // The flex: DO hides its mark (†) by default, but its notes keep the drop, a held note (a mora)
  // inside the first half of the verse. In all of DO's psalm-tone files that held note is the flex
  // and nothing else, so the mark is put back after it.
  for (const v of verses) {
    const half = v.parts[0];
    if (v.parts.length < 2 || half.some((x) => x.lyric.includes('†'))) continue;
    const sung = half.filter((x) => /[a-mA-M]/.test(x.notes));
    for (const x of sung.slice(0, -1)) if (/[a-mA-M][^()]*\./.test(x.notes)) x.lyric = x.lyric.replace(/\s*$/, ' † ');
  }
  for (const v of verses) v.parts = v.parts.map((p) => p.map((x) => x.lyric));
  if (cur.parts.some((p) => p.join('').trim())) verses.push(cur); // text after the last double bar
  if (verses.length < 2 || firstEnd < 0) return null;
  const rest = verses.slice(1);
  // Only if every half-verse is marked (two halves, each with an accent).
  const marked = (p) => p.some((l) => /\*[^*]+\*/.test(l));
  if (!rest.every((v) => v.parts.length === 2 && v.parts.every(marked))) return null;
  // The first verse in notes: up to its double bar, without the next verse's label.
  let n = -1;
  const first = body.replace(/([^()]*)\(([^)]*)\)/g, (m, lyric, notes) => {
    n++;
    if (n < firstEnd) return m;
    if (n === firstEnd) return `(${notes})`;
    return '';
  });
  return {
    first: head + first,
    verses: rest.map((v) => ({
      label: v.label,
      html: v.parts.map((p) => lyricHtml(p.join('')).replace(/\s+/g, ' ').trim()).join(' * '),
    })),
  };
}

/** The verses as HTML (after the first verse's notes). */
export function versesHtml(verses) {
  // * and † in red, as above in the notes and in the chant books
  // Two bold syllables side by side (tones 3 and 4, as under the brace in the notes): the accent's
  // notes are divided between them; a line over the pair joins them.
  const marks = (h) => h.replace(' * ', ' <span class="rubric">*</span> ').replace(/†/g, '<span class="rubric cross">†</span>')
    .replace(/<b>([^<]*)<\/b><b>([^<]*)<\/b>/g, '<span class="ps-brace"><b>$1</b><b>$2</b></span>');
  return verses.map((v) => `<span class="ps-verse">${v.label ? `<span class="ps-n">${esc(v.label)}</span> ` : ''}${marks(v.html)}</span>`).join('<br>');
}
