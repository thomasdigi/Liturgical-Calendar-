/**
 * The lives of the saints, for the "Life of the saint" button on the day page.
 *
 * For every feast of a saint in the Proper of the Saints (Roman, Monastic, Dominican and
 * Cistercian), from Divinum Officium's files (and our own in texts/):
 *   - the historical lessons of the Breviary (Matins, lessons 4–6, and the shorter one the 1960
 *     rubrics use, "Lectio94", or a simple feast's, "Lectio93"), in Latin and in every language Divinum Officium has them;
 *   - the saint's entry in the Roman Martyrology, in Latin and in the languages it has.
 * Lessons that are a sermon or a homily (not a life) are left out.
 *
 *   npx tsx scripts/lives.ts   writes web/lives/index.json and web/lives/<id>.json (committed)
 *
 * index.json: for each folder, the feast's Latin title (simplified by web/js/lifekey.js) → its file id.
 * <id>.json: { title: {lang: text}, lessons: {lang: [paragraphs]}, short: {lang: text},
 *              martyrology: {lang: text}, date: "MM-DD" }
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LANGUAGES } from '../src/config.ts';
import { lifeKey } from '../web/js/lifekey.js';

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
  if (!out.lessons.la && !out.short.la && !out.martyrology.la) return null;
  return out;
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const index: Record<string, Record<string, string>> = {};
const seen = new Map<string, string>(); // content → id (a Monastic file that only points to the Roman one shares its life)
let count = 0;
for (const folder of FOLDERS) {
  index[folder] = {};
  const names = new Set<string>();
  for (const dir of [resolve(DO, 'Latin', folder), resolve(LOCAL, 'Latin', folder)])
    if (existsSync(dir)) for (const f of readdirSync(dir)) if (/^\d\d-\d\d.*\.txt$/.test(f)) names.add(f.slice(0, -4));
  for (const name of [...names].sort()) {
    const l = life(folder, name);
    if (!l) continue;
    const json = JSON.stringify(l);
    let id = seen.get(json);
    if (!id) {
      id = `${folder}-${name}`;
      seen.set(json, id);
      writeFileSync(resolve(OUT, `${id}.json`), json);
      count++;
    }
    const k = key(l.title.la);
    if (!index[folder][k]) index[folder][k] = id;
  }
}
writeFileSync(resolve(OUT, 'index.json'), JSON.stringify(index));
console.log(`${count} lives; index: ${FOLDERS.map((f) => `${f} ${Object.keys(index[f]).length}`).join(', ')}`);
