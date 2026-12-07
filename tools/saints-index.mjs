// The list behind the Saints page (menu → Saints): every saint who has a life in web/lives/
// (the historical lessons of the Roman, Dominican and Cistercian Breviaries, the Roman Martyrology,
// Butler's Lives), with the date, the names in each language and the kinds (martyr, virgin…).
// Run after scripts/lives.ts: node tools/saints-index.mjs → web/lives/saints.json
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const DIR = new URL('../web/lives/', import.meta.url);
const LANGS = ['en', 'de', 'fr', 'es', 'pt', 'it'];

/** A saint (not an octave, a Sunday, a feast of Our Lord or Our Lady). */
const isSaint = (la, en) => {
  if (/octav/i.test(la + ' ' + en)) return false;
  return /^(S|SS|Ss|B|BB|Bb)\.\s/.test(la) || /^Sanct(i|æ|ae|orum)\s/.test(la)
    || /^(St|S|SS|Ss|Sts|B|Bl)\.\s|^(Saint|Saints|Blessed)\s/.test(en);
};

/** The kinds of saint, from the Latin title, else from Butler's English title and its abbreviations. */
function kinds(la, en) {
  const k = new Set();
  const L = [
    ['pope', /Pap(æ|ae|arum)/], ['bishop', /Episcop/], ['martyr', /Martyr/], ['virgin', /Virgin/], ['doctor', /Doctor/],
    ['abbot', /Abbat|Abbatiss/], ['widow', /Vidu/], ['confessor', /Confessor/], ['apostle', /Apostol/], ['priest', /Presbyter|Sacerdot/],
  ];
  for (const [id, re] of L) if (re.test(la)) k.add(id);
  if (!la) {
    const E = [
      ['pope', /\bPope\b/i], ['bishop', /\b(Arch)?bishop\b/i], ['martyr', /\bMartyrs?\b/i], ['virgin', /\bVirgins?\b/i], ['doctor', /\bDoctor\b/i],
      ['abbot', /\bAbbot|Abbess\b/i], ['widow', /\bWidow\b/i], ['confessor', /\bConfessor\b/i], ['apostle', /\bApostle\b/i], ['priest', /\bPriest\b/i],
    ];
    for (const [id, re] of E) if (re.test(en)) k.add(id);
    // Butler's abbreviations after the last comma: M. martyr, V. virgin, B. bishop, C. confessor, Ab. abbot.
    const tail = (en.split(',').pop() || '').split(/[\s.]+/).filter(Boolean);
    const ABBR = { M: 'martyr', MM: 'martyr', V: 'virgin', VV: 'virgin', B: 'bishop', C: 'confessor', Ab: 'abbot', W: 'widow' };
    if (en.includes(',')) for (const w of tail) if (ABBR[w]) k.add(ABBR[w]);
  }
  return [...k];
}

const out = [];
for (const f of readdirSync(DIR).filter((x) => /^\d\d-\d\d\.json$/.test(x)).sort()) {
  const md = f.slice(0, 5);
  JSON.parse(readFileSync(new URL(f, DIR), 'utf8')).forEach((s, i) => {
    const la = s.la || s.roman?.title?.la || s.op?.title?.la || s.cist?.title?.la || '';
    const en = s.en || s.roman?.title?.en || s.op?.title?.en || s.cist?.title?.en || s.butler?.title || '';
    if (!isSaint(la, en)) return;
    const names = {};
    for (const L of LANGS) {
      const n = s.roman?.title?.[L] ?? s.op?.title?.[L] ?? s.cist?.title?.[L] ?? (L === 'en' ? en : undefined);
      if (n && n !== la) names[L] = n.replace(/&amp;/g, '&');
    }
    const src = ['roman', 'op', 'cist', 'butler', 'martyrology'].filter((k) => k === 'butler' ? !!s.butler
      : k === 'martyrology' ? !!s.martyrology && Object.keys(s.martyrology).length > 0
        : !!s[k] && (Object.keys(s[k].lessons || {}).length > 0 || Object.keys(s[k].short || {}).length > 0));
    if (!src.length) return; // no life: not listed
    out.push([`${md}#${i}`, la, names, kinds(la, en), src]);
  });
}
writeFileSync(new URL('saints.json', DIR), JSON.stringify(out));
console.log(`web/lives/saints.json: ${out.length} saints`);
