/**
 * Rubrics in Latin, with English headings of our own (menu → Rubrics), for the versions that have
 * their own (see rubricsFor in web/js/devotions.js):
 *   op-missal   the rubrics of the Dominican Missal of 1939 (sources/dominican-rubrics/missale-1939.json:
 *               the Latin as transcribed by dominicanrite.com)
 *   monastic    the General Rubrics of the Monastic Breviary, 1963 (Divinum Officium,
 *               web/www/horas/Help/Rubrics/Monastic rubrics.html)
 *
 *   npx tsx scripts/rubrics-latin.ts     writes web/js/devotions/rubrics/<doc>.js (committed)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = resolve(ROOT, 'web/js/devotions/rubrics');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface Chapter { id: string; title: string; latin: string; html: string }
interface Doc { id: string; title: string; latin: string; numbers?: string; lang: 'la'; note: string; chapters: Chapter[] }

/** A heading: the English, with the Latin under it. */
const sub = (latin: string, english: string, n = '') =>
  `<h3><span class="rb-h-en">${n ? `${esc(n)}. ` : ''}${esc(english)}</span><span class="rb-h-la" lang="la">${esc(latin)}</span></h3>`;

function write(doc: Doc, from: string) {
  writeFileSync(resolve(OUT, `${doc.id}.js`),
    `// ${doc.title}: ${from} Made by scripts/rubrics-latin.ts.\nexport default ${JSON.stringify(doc)};\n`);
  console.log(`${doc.id}: ${doc.chapters.length} chapters`);
}

/* ---------- the Dominican Missal (1939) ---------- */

// Our own English for the headings (chapters, and the sections in them, in order).
const OP: [string, string[]][] = [
  ['Defects that may occur in the celebration of Mass', ['', 'Defects of the matter', 'Defect of the bread', 'Defect of the wine',
    'Defects of the form', 'Defects of the minister', 'Defect of intention', 'Defects in the disposition of the soul',
    'Defects in the disposition of the body', 'Defects occurring in the ministry itself', 'Defects in what the priest and the altar require',
    'Lack of a server', 'When the priest fails or falls ill', 'Something harmful in the chalice or the host',
    'Defects in breaking the host, or the Blood freezing', 'The Blood spilled, or the host falling']],
  ['How the priest should prepare himself for Mass', ['Preparation', 'What he does in the sacristy']],
  ['The manner and rite of saying Mass', ['', 'At the beginning of Mass', 'At the Introit, Kyrie and Gloria', 'At the collects',
    'From the Epistle to the Gospel', 'At the Gospel', 'At the Credo', 'At the Offertory', 'At the Preface', 'At the Canon',
    'At the Consecration', 'After the Consecration', 'At the Pater noster and the breaking of the Host', 'At the Agnus Dei, the Pax and Communion',
    'At the ablutions and the Postcommunion', 'At the end of Mass']],
  ['Some things to be observed at Mass', ['Genuflections at private and solemn Masses',
    'What is added at Mass at an altar where the Blessed Sacrament is exposed, or kept in the tabernacle',
    'Mass in the presence of the Pope, a Cardinal Legate, an Archbishop, or a Bishop in his own see',
    'What is left out at Masses for the Dead', 'What is said aloud, in a moderate voice, or silently', 'The servers of private Masses']],
  ['The duties of the ministers of the altar', ['The ministers’ preparation', 'The sprinkling with holy water', 'Going to the altar',
    'At the Gloria in excelsis', 'At the collects', 'At the Epistle', 'At the Tract', 'At the Gospel', 'At the Credo', 'At the Offertory',
    'The incensing of the altar', 'At the washing of the hands and the Secrets', 'The incensing of the ministers and of the community',
    'At the Sanctus and the Canon', 'At the Consecration', 'At the Pater noster', 'At the Agnus Dei and the Pax', 'At Communion',
    'At the Postcommunion', 'At Ite, missa est, and after the blessing']],
  ['Holy Communion', ['']],
  ['General rubrics of the Mass', ['']],
  ['Feasts', ['']], ['Octaves', ['']], ['Sunday', ['']], ['Ferias and vigils', ['']], ['Votive Masses', ['']], ['Masses for the Dead', ['']],
  ['The occurrence and transfer of feasts', ['']], ['Commemorations', ['']],
  ['The Office or Introit of the Mass, the Kyrie eleison and the Gloria in excelsis', ['']],
  ['The number and order of the collects usually said, especially at the conventual Mass', ['']],
  ['How the collects end', ['']], ['The collect at Masses for the Dead', ['']],
  ['The Epistle, the Gradual or Responsory, the Alleluia, the Tract and the Sequence, and the Gospel', ['']],
  ['When the Credo is said', ['']], ['The Offertory, the Secrets, the Prefaces and the Canon', ['']],
  ['The Communion, the Postcommunions, Ite, missa est or Benedicamus Domino, the blessing and the Gospel of St John', ['']],
  ['Arranging the Mass according to these rubrics', ['']], ['The hour for celebrating Mass', ['']],
  ['Uniformity in the celebration of Mass', ['']], ['The altar and the other things needed for the Sacrifice', ['']],
  ['The colours of the vestments and of the altar hangings', ['']],
];

function dominican() {
  const src = JSON.parse(readFileSync(resolve(ROOT, 'sources/dominican-rubrics/missale-1939.json'), 'utf8')) as
    { chapters: { n: string; latin: string; sections: { n: string; latin: string; paragraphs: string[] }[] }[] };
  if (src.chapters.length !== OP.length) throw new Error(`Dominican rubrics: ${src.chapters.length} chapters, ${OP.length} English headings`);
  const chapters = src.chapters.map((c, i): Chapter => {
    const [title, subs] = OP[i];
    if (c.sections.length !== subs.length) throw new Error(`${c.latin}: ${c.sections.length} sections, ${subs.length} English headings`);
    const html = c.sections.map((s, j) => (s.latin ? sub(s.latin, subs[j], s.n) : '') +
      s.paragraphs.map((p) => `<p>${p}</p>`).join('')).join('');
    return { id: String(i + 1), title: c.n ? `${c.n}. ${title}` : title, latin: c.latin, html };
  });
  write({
    id: 'op-missal', title: 'Rubrics of the Dominican Missal (1939)', latin: 'Rubricae Missalis Ordinis Praedicatorum', lang: 'la',
    note: 'The rubrics of the Dominican Missal of 1939, before the changes of 1955 and 1960: in places they differ from the Dominican Mass shown on this site (the 1962 calendar). Latin as transcribed by dominicanrite.com; the English headings are this site’s.',
    chapters,
  }, 'Latin from sources/dominican-rubrics/missale-1939.json, English headings our own.');
}

/* ---------- the Monastic Breviary (1963) ---------- */

const MON_CHAPTERS: Record<string, string> = {
  'Caput I': 'Chapter I: General norms',
  'Caput II': 'Chapter II: The time for saying the canonical Hours',
  'Caput III': 'Chapter III: The calendar to be followed in saying the Divine Office',
  'Caput IV': 'Chapter IV: Arranging the Divine Office',
  'Caput V': 'Chapter V: The various parts of the Office',
  'Caput VI': 'Chapter VI: Signing oneself with the cross, standing, kneeling and sitting in saying the Divine Office',
};
const MON_SUBS: Record<string, string> = {
  '4A': 'Arranging the Divine Office in general', '4B': 'The Sunday Office', '4C': 'The festal Office', '4D': 'The ordinary Office',
  '4E': 'The ferial Office', '4F': 'Each Hour and its parts', '4G': 'Some particular points in arranging the Divine Office',
  '5A': 'The beginning and end of the Hours', '5B': 'The conclusion of the Office', '5C': 'The invitatory', '5D': 'Hymns',
  '5E': 'Antiphons', '5F': 'Psalms and canticles', '5G': 'The Athanasian Creed', '5H': 'Versicles',
  '5I': 'The absolutions and blessings before the lessons', '5L': 'The lessons at Matins', '5M': 'The responsories after the lessons at Matins',
  '5N': 'The Te Deum and the Te decet laus', '5O': 'Chapters', '5P': 'Short responsories', '5Q': 'Collects', '5R': 'Commemorations',
};

function monastic() {
  const file = resolve(ROOT, 'vendor/divinum-officium/web/www/horas/Help/Rubrics/Monastic rubrics.html');
  let s = readFileSync(file, 'utf8').replace(/\r/g, '');
  s = s.slice(s.search(/<a id="1"><h3>/));
  s = s.replace(/<p align="Center">[\s\S]*?<\/p>/gi, '').replace(/<\/?a[^>]*>/gi, '').replace(/<\/?font[^>]*>/gi, '')
    .replace(/<\/?(body|html)>/gi, '').replace(/\t/g, ' ').replace(/&nbsp;/g, ' ');
  const parts = s.split(/<h3[^>]*>/i).slice(1);
  const chapters = parts.map((part, i): Chapter => {
    const [, head, body] = /^([\s\S]*?)<\/h3>([\s\S]*)$/.exec(part)!;
    const latin = head.trim();
    const key = /^Caput [IVX]+/.exec(latin)![0];
    const title = MON_CHAPTERS[key];
    if (!title) throw new Error(`Monastic rubrics: no English for ${latin}`);
    let html = body.replace(/<h4[^>]*>\s*([A-Z])\)\s*([\s\S]*?)<\/h4>/gi, (_, l, t) => {
      const en = MON_SUBS[`${i + 1}${l}`];
      if (!en) throw new Error(`Monastic rubrics: no English for ${i + 1}${l} ${t}`);
      return sub(t.trim(), en, l);
    });
    // Paragraphs and lists as they are; italic lines (I - De lectionibus in genere …) as small headings.
    html = html.replace(/<p>\s*<i>([^<]*)<\/i>\s*(<\/p>)?/gi, '<p class="rb-sub" lang="la"><i>$1</i></p>')
      .replace(/(^|\n)\s*<i>([^<]*)<\/i>\s*(?=\n)/g, '$1<p class="rb-sub" lang="la"><i>$2</i></p>')
      .replace(/<p>([\s\S]*?)(?=<p|<h3|<ol|<\/ol|$)/gi, (m, t) => `<p>${t.replace(/<\/p>\s*$/i, '').trim()}</p>`)
      .replace(/<ol type="a">/gi, '<ol type="a">').replace(/\s*\n\s*/g, ' ').replace(/<p>\s*<\/p>/g, '').trim();
    return { id: String(i + 1), title, latin: latin.replace(/^Caput [IVX]+:\s*/, ''), html };
  });
  write({
    id: 'monastic', title: 'General Rubrics of the Monastic Breviary (1963)', latin: 'Rubricae generales Breviarii Monastici', numbers: '133–257', lang: 'la',
    note: 'The rubrics of the Monastic Breviary of 1963, in Latin, as Divinum Officium has them (nn. 133–257: the general part before them, nn. 1–132, is not there); the English headings are this site’s.',
    chapters,
  }, 'Latin from Divinum Officium (web/www/horas/Help/Rubrics/Monastic rubrics.html), English headings our own.');
}

dominican();
monastic();
