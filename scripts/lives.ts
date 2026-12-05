/**
 * The lives of the saints, for the "Life of the saint" button on the day page.
 *
 * For every saint, from the sources we have:
 *   - the historical lessons of Matins (lessons 4–6, and the shorter one the 1960 rubrics use,
 *     "Lectio94", or a simple feast's, "Lectio93") in the Roman, Dominican and Cistercian
 *     Breviaries, from Divinum Officium's files (and our own in texts/), in Latin and every
 *     language Divinum Officium has them (lessons that are a sermon, a homily or Scripture are left out);
 *   - the saint's entry in the Roman Martyrology, in the same way;
 *   - Alban Butler's life (January–March and July only: scripts/butler.ts).
 * The Monastic Breviary's feasts are listed so that its days find their saint.
 *
 *   npx tsx scripts/lives.ts   writes web/lives/ (committed)
 *
 * web/lives/MM-DD.json: the saints of that day: [{ la, en, roman?, op?, cist?, martyrology?, butler? }]
 *   roman/op/cist: { title: {lang}, lessons: {lang: [paragraphs]}, short: {lang} }
 *   martyrology: {lang: text}; butler: { title, paras: [paragraphs] } (English)
 *   same: Breviaries with the same reading ([["roman", "cist"]]): the app shows only one
 * web/lives/index.json: a feast's Latin title (simplified by web/js/lifekey.js) → "MM-DD#n".
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LANGUAGES } from '../src/config.ts';
import { enWords, lifeKey, sameWord } from '../web/js/lifekey.js';
import { butlerLives } from './butler.ts';

const ROOT = resolve(import.meta.dirname, '..');
const DO = resolve(ROOT, 'vendor/divinum-officium/web/www/horas');
const LOCAL = resolve(ROOT, 'texts/horas');
const OUT = resolve(ROOT, 'web/lives');
const FOLDERS = ['Sancti', 'SanctiM', 'SanctiOP', 'SanctiCist'] as const;

/** Languages: the app's id → Divinum Officium's folder (Latin first). Chant and the Bea psalter are Latin. */
const LANGS: [string, string][] = [['la', 'Latin'], ...LANGUAGES.filter((l) => !['la', 'la-bea', 'la-gabc'].includes(l.id) && l.do).map((l) => [l.id, l.do] as [string, string])];

type Sections = Map<string, string[]>; // header ("Lectio4", "Lectio4 (rubrica 1570)") → lines

function parse(text: string): Sections {
  const out: Sections = new Map([['', []]]);
  let cur = '';
  for (const line of text.replace(/\r/g, '').split('\n')) {
    const m = /^\s*\[([^\]]+)\]\s*(.*)$/.exec(line);
    if (m) {
      cur = m[2].trim() ? `${m[1]} ${m[2].trim()}` : m[1];
      if (!out.has(cur)) out.set(cur, []);
    } else out.get(cur)!.push(line);
  }
  return out;
}

const cache = new Map<string, Sections | null>();
/** A file's sections (`path` like "Sancti/12-03"), ours merged over Divinum Officium's, its "@File" parent under it. */
function file(lang: string, path: string, depth = 0): Sections | null {
  const k = `${lang}/${path}`;
  if (cache.has(k)) return cache.get(k)!;
  const theirs = resolve(DO, lang, `${path}.txt`);
  const ours = resolve(LOCAL, lang, `${path}.txt`);
  let secs: Sections | null = null;
  if (existsSync(theirs)) secs = parse(readFileSync(theirs, 'utf8'));
  if (existsSync(ours)) {
    const o = parse(readFileSync(ours, 'utf8'));
    secs ??= new Map();
    for (const [h, l] of o) if (h || l.some((x) => x.trim())) secs.set(h, l);
  }
  // A file that starts with "@Sancti/12-03" takes everything it doesn't have from that file.
  const parent = secs?.get('')?.map((x) => x.trim()).find((x) => /^@[\w/-]+$/.test(x));
  if (secs && parent && depth < 5) {
    const p = file(lang, parent.slice(1), depth + 1);
    if (p) for (const [h, l] of p) if (h && !secs.has(h)) secs.set(h, l);
  }
  cache.set(k, secs);
  return secs;
}

/** A section's lines: the plain one, else the first with a condition; "@…" references followed. */
function section(lang: string, path: string, name: string, depth = 0): string[] | null {
  const secs = file(lang, path);
  if (!secs || depth > 6) return null;
  let lines = secs.get(name) ?? [...secs].find(([h]) => h.startsWith(`${name} (`))?.[1];
  if (!lines) return null;
  lines = trim(lines);
  if (lines.length === 1) {
    const m = /^@([\w/-]*)(?::([\w ]+))?(?::s\/(.*?)\/(.*?)\/(\w*))?$/.exec(lines[0].trim());
    if (m) {
      const got = section(lang, m[1] || path, m[2]?.trim() || name, depth + 1);
      if (!got || !m[3]) return got;
      try {
        const re = new RegExp(m[3], m[5].includes('g') ? 'g' : '');
        return got.map((x) => x.replace(re, m[4]));
      } catch {
        return got;
      }
    }
  }
  return lines;
}

const trim = (lines: string[]) => {
  const l = [...lines];
  while (l.length && !l[0].trim()) l.shift();
  while (l.length && !l[l.length - 1].trim()) l.pop();
  return l;
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Lines of a lesson → paragraphs of HTML: rubrics and "(sed rubrica …)" conditions dropped, citations in italics. */
function paragraphs(lines: string[]): string[] {
  const out: string[] = [];
  let skip = false;
  for (let raw of lines) {
    const line = raw.trim();
    // "(sed rubrica 1570)" and the like: what follows replaces what came before for those rubrics; keep the plain text.
    if (/^\((sed|deinde|atque|vel)?\s*(rubrica|communi|tempore|summ|si|nisi|dicitur|omittitur)[^)]*\)$/i.test(line)) {
      skip = /^\(sed /i.test(line);
      continue;
    }
    if (skip) continue;
    if (!line || /^[&$_#]/.test(line) || line === '~') continue;
    if (/^@/.test(line)) continue;
    raw = line.replace(/^[vr]\.\s+/, '').replace(/~$/, '');
    if (raw.startsWith('!')) out.push(`<i>${esc(raw.slice(1).trim())}</i>`);
    else out.push(esc(raw));
  }
  return out;
}

/** A sermon, homily, treatise or letter, not a life (the first line of lesson 4 names the source).
 * A life of the saint from another writer ("Ex Theodorico de Apoldia…", "Ex Actis…") is kept. */
const SERMON = /^!?\s*(\/s|(\d\s*)?[A-Z][a-z]+\.?\s*\d+[:,]|Sermo|De Serm|Homil|Tractat|Epist|Liber|Lectio|Litter|Idem|Breve|Cap\.|Ex (libro|sermon|tractat|epist|homil|bulla|commentar|litteris|encycl|concili|exposition|opere|opusc|lib\.|meditat|apologia|oratione|enarrat|ser\.)|E (libro|sermone|tractatu))/i;
const LIFE_OF = /Scriptoribus Ecclesiasticis|viris illustribus|vita /i;
const isSermon = (first: string) => SERMON.test(first) && !LIFE_OF.test(first);

const key = (title: string): string => lifeKey(title);

/** The Martyrology entry of the saint (`title` in Latin) for the date: the section named after the
 * saint's first name ("Hilarii-Pictaviensis" for "S. Hilarii Episcopi …"), the one sharing most words if several. */
function martyrology(date: string, title: string, first = true): Record<string, string> {
  const secs = file('Latin', `Martyrologium/${date}`);
  if (!secs) return {};
  const stem = (w: string) => w.slice(0, 5);
  const words = key(title).split(' ').filter((w) => !/^(in|de|et|a|ab|ad|i|ii|iii|v|x|xxiii|octava|vigilia|die)$/.test(w));
  const have = new Set(words.map(stem));
  let best = '';
  let bestN = 0;
  for (const h of secs.keys()) {
    const name = h.replace(/\s*\(.*$/, '');
    if (!name || /^(Titulus|Martyrologium)$/.test(name)) continue;
    const parts = key(name.replace(/-/g, ' ')).split(' ').filter((w) => w.length > 2 && !/^\d+$/.test(w));
    if (!parts.length || !words.length || stem(parts[0]) !== stem(words[0])) continue;
    const n = parts.filter((w) => have.has(stem(w))).length;
    if (n > bestN) [best, bestN] = [name, n];
  }
  if (!best) return {};
  const out: Record<string, string> = {};
  for (const [id, folder] of LANGS) {
    const secs = file(folder, `Martyrologium/${date}`);
    if (!secs) continue;
    // Of the versions of the entry (some rubrics have another), the longest: usually the full one.
    const texts = [...secs.keys()]
      .filter((h) => h === best || h.startsWith(`${best} (`))
      .map((h) => paragraphs(trim(secs.get(h)!)).join(' '))
      .filter((t) => t && !/^\s*@/.test(t));
    const text = texts.sort((a, b) => b.length - a.length)[0];
    if (text) out[id] = text;
  }
  // "… qui pridie hujus diei evolavit in cælum": only the feast is announced here; the saint's own
  // entry is the day before (the day of death).
  if (first && /pr[ií]die huj[uú]s di[eé]i/i.test(out.la ?? '')) {
    const d = new Date(Date.UTC(2024, +date.slice(0, 2) - 1, +date.slice(3, 5) - 1));
    const prev = martyrology(d.toISOString().slice(5, 10), title, false);
    if (prev.la) return prev;
  }
  return out;
}

interface Life {
  date: string;
  title: Record<string, string>;
  lessons: Record<string, string[]>;
  short: Record<string, string>;
  martyrology: Record<string, string>;
}

function life(folder: string, name: string): Life | null {
  const path = `${folder}/${name}`;
  const date = name.slice(0, 5);
  const titleLa = paragraphs(section('Latin', path, 'Officium') ?? [])[0]?.replace(/&amp;/g, '&');
  if (!titleLa) return null;
  const out: Life = { date, title: {}, lessons: {}, short: {}, martyrology: {} };
  // Whether lessons 4–6 are a life: decided from the Latin (the 1960 short lesson is always one).
  const la4 = section('Latin', path, 'Lectio4');
  const latinLife = !!la4 && !isSermon(la4.find((x) => x.trim())?.trim() ?? '');
  for (const [id, lang] of LANGS) {
    const t = paragraphs(section(lang, path, 'Officium') ?? [])[0];
    if (t && (id === 'la' || t !== esc(titleLa))) out.title[id] = t;
    const l4 = section(lang, path, 'Lectio4');
    const l94 = section(lang, path, 'Lectio94') ?? section(lang, path, 'Lectio93');
    const bio = l4 && latinLife;
    // A language that has only Latin here (Divinum Officium falls back to Latin) is skipped.
    if (bio && (id === 'la' || l4.join() !== section('Latin', path, 'Lectio4')?.join())) {
      const ps = ['Lectio4', 'Lectio5', 'Lectio6'].flatMap((s) => paragraphs(section(lang, path, s) ?? []));
      if (ps.length) out.lessons[id] = ps;
    }
    if (l94 && (id === 'la' || l94.join() !== (section('Latin', path, 'Lectio94') ?? section('Latin', path, 'Lectio93'))?.join())) {
      const s = paragraphs(l94).join(' ');
      if (s) out.short[id] = s;
    }
  }
  out.martyrology = martyrology(date, titleLa);
  return out;
}

// ---------- One record per saint, with every source ----------

/** A Breviary's life of the saint: its title, lessons 4–6 and the short lesson, by language. */
type Source = Pick<Life, 'title' | 'lessons' | 'short'>;
interface Saint {
  la: string; // the Latin title of the feast (or Butler's heading)
  en: string; // the English name
  keys: string[]; // every title it goes by (simplified): for finding it from the day's feast
  roman?: Source;
  op?: Source;
  cist?: Source;
  martyrology?: Record<string, string>;
  butler?: { title: string; paras: string[] };
  same?: ('roman' | 'op' | 'cist')[][]; // Breviaries whose reading is the same (the app shows one of them)
}
const SOURCE: Record<string, 'roman' | 'op' | 'cist' | null> = { Sancti: 'roman', SanctiOP: 'op', SanctiCist: 'cist', SanctiM: null };
const hasText = (x?: Source) => !!x && (Object.keys(x.lessons).length > 0 || Object.keys(x.short).length > 0);
const firstWord = (k: string) => k.split(' ').find((w) => w.length > 2 && !/^(in|de|et|die|octava|vigilia|festum|commemoratione)$/.test(w)) ?? '';
const stem = (w: string) => w.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().slice(0, 5);

/** "ST. GENEVIEVE, OR GENOVEFA, V." → "St. Genevieve, or Genovefa, V." */
const titleCase = (h: string) =>
  h.replace(/^THE LIFE OF /, '').replace(/\.$/, '').split(' ').map((w, i) =>
    w === "ST." ? "St." : /^[A-Z]{1,2}\.$|^MM\.$|^[IVX]+\.?$/.test(w) ? w
      : i > 0 && /^(OF|AND|THE|IN|OR|AT|ON|TO|A|AN|BY|CALLED|SURNAMED|NEAR|WITH)$/.test(w) ? w.toLowerCase()
        : w.charAt(0) + w.slice(1).toLowerCase(),
  ).join(' ');
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const byDate = new Map<string, Saint[]>();
const all: Saint[] = [];
const keyOwner = new Map<string, Saint>();
for (const folder of FOLDERS) {
  const names = new Set<string>();
  for (const dir of [resolve(DO, 'Latin', folder), resolve(LOCAL, 'Latin', folder)])
    if (existsSync(dir)) for (const f of readdirSync(dir)) if (/^\d\d-\d\d.*\.txt$/.test(f)) names.add(f.slice(0, -4));
  for (const name of [...names].sort()) {
    const l = life(folder, name);
    if (!l) continue;
    const k = key(l.title.la);
    const day = byDate.get(l.date) ?? [];
    byDate.set(l.date, day);
    // The same saint: the same title, or on the same day the same first name; else (another
    // Proper keeping the feast on another day) the same title on any day.
    let saint = day.find((x) => x.keys.includes(k)) ??
      day.find((x) => firstWord(k).length > 3 && x.keys.some((y) => stem(firstWord(y)) === stem(firstWord(k)))) ??
      (folder !== 'Sancti' ? keyOwner.get(k) : undefined);
    if (!saint) {
      saint = { la: l.title.la.replace(/&amp;/g, '&'), en: '', keys: [] };
      day.push(saint);
      all.push(saint);
    }
    if (!saint.keys.includes(k)) saint.keys.push(k);
    if (!keyOwner.has(k)) keyOwner.set(k, saint);
    if (!saint.en && l.title.en) saint.en = l.title.en.replace(/&amp;/g, '&');
    const src = SOURCE[folder];
    const mine: Source = { title: l.title, lessons: l.lessons, short: l.short };
    if (src && (!saint[src] || (!hasText(saint[src]) && hasText(mine)))) saint[src] = mine;
    if (!saint.martyrology?.la && l.martyrology.la) saint.martyrology = l.martyrology;
  }
}

// Butler's lives, matched to the saints of the same day by the name.
let butlerMatched = 0;
for (const b of butlerLives()) {
  const day = byDate.get(b.date) ?? [];
  byDate.set(b.date, day);
  const title = titleCase(b.heading);
  const words = enWords(title);
  if (!words.length) continue;
  const score = (x: Saint) => {
    const theirs = [x.en, ...[x.roman, x.op, x.cist].map((s) => s?.title.en ?? '')].filter(Boolean).flatMap(enWords);
    const has = (w: string) => theirs.some((y) => sameWord(w, y));
    return has(words[0]) ? words.filter(has).length : 0;
  };
  const best = day.filter((x) => !x.butler).map((x) => [x, score(x)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1])[0]?.[0];
  if (best) {
    best.butler = { title, paras: b.paras };
    butlerMatched++;
  } else {
    const saint: Saint = { la: '', en: title, keys: [], butler: { title, paras: b.paras } };
    day.push(saint);
    all.push(saint);
  }
}

// A feast Butler gives on another day (Titus: 4 January, not 6 February): his life with the same
// name, within two months, when there is only one such.
const near = (a: string, b: string) => Math.abs((Date.UTC(2024, +a.slice(0, 2) - 1, +a.slice(3)) - Date.UTC(2024, +b.slice(0, 2) - 1, +b.slice(3))) / 864e5) <= 62;
const butlerOnly = [...byDate].flatMap(([date, xs]) => xs.filter((x) => x.butler && !x.la).map((x) => ({ date, x })));
for (const [date, xs] of byDate)
  for (const saint of xs) {
    if (saint.butler || !saint.en || !/^(St|Sts|Ss|SS|S)\.? /.test(saint.en)) continue;
    const words = enWords(saint.en);
    if (!words.length) continue;
    const found = butlerOnly.filter(({ date: d, x }) => near(d, date) && words.every((w) => enWords(x.en).some((y) => sameWord(w, y))));
    if (found.length !== 1) continue;
    saint.butler = found[0].x.butler;
    const from = byDate.get(found[0].date)!;
    from.splice(from.indexOf(found[0].x), 1);
    butlerOnly.splice(butlerOnly.indexOf(found[0]), 1);
    butlerMatched++;
  }

// The same reading in two Breviaries (the Cistercian often takes the Roman lessons): compared in
// Latin, ignoring accents, spelling (j/i, v/u, æ/ae) and punctuation; nine words in ten alike is the same.
const words = (x?: Source) => {
  const t = x ? (x.lessons.la?.join(' ') || x.short.la || '') : '';
  return t.replace(/<[^>]+>/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/v/g, 'u').replace(/[^a-z ]+/g, ' ').split(/\s+/).filter(Boolean);
};
export function alike(a: string[], b: string[]): boolean {
  if (!a.length || !b.length) return false;
  const count = new Map<string, number>();
  for (const w of a) count.set(w, (count.get(w) ?? 0) + 1);
  let common = 0;
  for (const w of b) if ((count.get(w) ?? 0) > 0) { common++; count.set(w, count.get(w)! - 1); }
  return common / Math.max(a.length, b.length) >= 0.9;
}
let sameCount = 0;
for (const x of all) {
  const ids = (['roman', 'op', 'cist'] as const).filter((id) => hasText(x[id]));
  const groups: ('roman' | 'op' | 'cist')[][] = [];
  for (const id of ids) {
    const g = groups.find((g) => alike(words(x[g[0]]), words(x[id])));
    if (g) g.push(id); else groups.push([id]);
  }
  const same = groups.filter((g) => g.length > 1);
  if (same.length) { x.same = same; sameCount++; }
}

// web/lives/MM-DD.json: the day's saints; index.json: title → "MM-DD#n".
const index: Record<string, string> = {};
let files = 0;
for (const [date, saints] of [...byDate].sort()) {
  const keep = saints.filter((x) => hasText(x.roman) || hasText(x.op) || hasText(x.cist) || x.martyrology?.la || x.butler || x.keys.length);
  if (!keep.length) continue;
  keep.forEach((x, i) => { for (const k of x.keys) index[k] ??= `${date}#${i}`; });
  writeFileSync(resolve(OUT, `${date}.json`), JSON.stringify(keep.map(({ keys, ...x }) => x)));
  files++;
}
writeFileSync(resolve(OUT, 'index.json'), JSON.stringify(index));
// names.json: each saint's English names (as web/js/lifekey.js's enWords) → "MM-DD#n", for a saint
// the Sacristan page lists on another day than the one with the life (Pius X: died 20 August, feast 3 September).
const names: [string, string][] = [];
for (const [date, saints] of [...byDate].sort())
  saints.forEach((x, i) => {
    for (const n of new Set([x.en, x.butler?.title, x.roman?.title.en, x.op?.title.en, x.cist?.title.en].filter(Boolean) as string[])) {
      const w = enWords(n.replace(/&amp;/g, '&')).join(' ');
      if (w && !names.some(([a, r]) => a === w && r === `${date}#${i}`)) names.push([w, `${date}#${i}`]);
    }
  });
writeFileSync(resolve(OUT, 'names.json'), JSON.stringify(names));
console.log(`${all.length} saints in ${files} days; ${Object.keys(index).length} titles; Butler: ${butlerMatched} matched to a feast; the same reading in two Breviaries: ${sameCount}`);
