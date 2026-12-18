// Texts the 1909 Dominican rules need that dominicanrite.com's 14 months lack (see DOMINICAN-OLD.md).
// First part: the Sundays after the Octave of Epiphany, which in 2027–2050 are always impeded by a feast and so are
// only commemorated (antiphon at Benedictus and Magnificat, and the prayer).
// The Dominican count is one behind the Roman: Dominican Sunday n post Octavam = Roman Sunday n+1 after Epiphany
// (1909 Breviary, vol. 1, p. 289 ff.). Latin and English from Divinum Officium (Tempora/Epi{n+1}-0), with its
// "rubrica praedicatorum" changes; Sunday I from the site itself (2027-01-17).
//   npx tsx scripts/op1909extra.ts  → sources/dominican-old/op1909/extra.json (second part: the titles listed in
//   sources/dominican-old/op1909/commemorations.json)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { office1909 } from '../src/op1909rules.ts';

const DO = 'vendor/divinum-officium/web/www/horas';
function sectionsOf(file: string): Record<string, string> {
  const out: Record<string, string> = {};
  let key = '';
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\[([^\]]+)\]/);
    if (m) { key = m[1]; out[key] = ''; continue; }
    if (key) out[key] += line + '\n';
  }
  return out;
}
/** A section's text, following "@:Key" references and the Dominican ("praedicatorum") variant, if any. */
function get(sec: Record<string, string>, key: string): string {
  const body = sec[key] ?? sec[key + '_'] ?? '';
  const lines = body.split('\n');
  const op = lines.findIndex((l) => /praedicatorum/.test(l));
  const use = op >= 0 ? lines.slice(op + 1) : lines;
  let text = use.find((l) => l.trim() && !l.startsWith('$') && !l.startsWith('(')) ?? '';
  const ref = text.match(/^@:([^:]+)(?::s\/(.+?)\/(.*?)\/)?$/);
  if (ref) {
    text = get(sec, ref[1]);
    if (ref[2]) text = text.replace(new RegExp(ref[2]), ref[3].replace(/\\\*/g, '*'));
  }
  return text.trim();
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const out: Record<string, unknown> = {};
for (let n = 1; n <= 5; n++) {
  const la = sectionsOf(`${DO}/Latin/Tempora/Epi${n + 1}-0.txt`);
  const en = sectionsOf(`${DO}/English/Tempora/Epi${n + 1}-0.txt`);
  const pick = (s: Record<string, string>) => ({ benedictus: get(s, 'Ant 2'), magnificat: get(s, 'Ant 3'), oratio: get(s, 'Oratio') });
  out[`Dominica ${ROMAN[n]} post Octavam Epiphaniae`] = { la: pick(la), en: pick(en), source: `Divinum Officium Tempora/Epi${n + 1}-0` };
}
// Sunday I as the site gives it (the Dominican text reads "matre ejus").
(out['Dominica I post Octavam Epiphaniae'] as { la: { benedictus: string } }).la.benedictus = 'Núptiæ factæ sunt * in Cana Galilǽæ: et erat ibi Jesus cum María matre ejus.';

// Second part: the saints and days the 1909 rules commemorate where the 14 months give no text (a commemoration on a
// date of another year). Divinum Officium: the Dominican file (SanctiOP, TemporaOP) where there is one, else the Roman;
// the Commons the same way. Lauds: Ant 2 and Versum 2; Vespers: Ant 3 (else Ant 1) and Versum 3 (else Versum 1).
type Secs = Record<string, string>;
const cache = new Map<string, Secs>();
/** A file's sections, with a leading "@Path" (the whole file of another) laid under them. */
function file(lang: string, path: string): Secs | null {
  const key = `${lang}/${path}`;
  if (cache.has(key)) return cache.get(key)!;
  let text = '';
  try { text = readFileSync(`${DO}/${lang}/${path}.txt`, 'utf8'); } catch { return null; }
  if (!text.trim()) return null;
  // the file it is laid over: its own first line "@Path", else the Latin file's (the English files often omit it)
  const at = (t: string) => { const f = t.split('\n')[0].trim(); return /^@[A-Za-z]/.test(f) && !f.includes(':') ? f.slice(1) : ''; };
  let over = at(text);
  if (!over && lang !== 'Latin') { try { over = at(readFileSync(`${DO}/Latin/${path}.txt`, 'utf8')); } catch { /* none */ } }
  const base = over ? file(lang, over) ?? {} : {};
  const own: Secs = {};
  let k = '';
  for (const line of text.split('\n')) {
    const m = line.match(/^\[([^\]]+)\]\s*(\(.*\))?\s*$/);
    if (m) { k = m[2] ? '' : m[1]; if (k) own[k] = ''; continue; } // a section for one rubric only is skipped
    if (k) own[k] += line + '\n';
  }
  const out = { ...base, ...own };
  cache.set(key, out);
  return out;
}
/** A section's lines (no rubric lines), following "@Path:Key" and "@:Key" references. */
function sect(lang: string, path: string, key: string, depth = 0): string[] {
  const f = file(lang, path);
  const body = f?.[key];
  if (body == null || depth > 5) return [];
  const lines = body.split('\n').filter((l) => l.trim() && !/^[$&(]/.test(l) && !/^!/.test(l));
  // "@Path:Key:n s/a/b/": Path (empty: this file), Key (empty or none: the same key), line n, a substitution
  const ref = lines[0]?.match(/^@([^:]*)(?::([^:]*))?(?::(.*))?$/);
  if (ref) {
    let got = sect(lang, ref[1] || path, ref[2] || key, depth + 1);
    const rest = ref[3] ?? '', n = rest.match(/^(\d+)/)?.[1], sub = rest.match(/s\/(.+?)\/(.*?)\/g?/);
    if (n) got = got.slice(+n - 1, +n);
    return sub ? got.map((l) => l.replace(new RegExp(sub[1]), sub[2])) : got;
  }
  return lines;
}
/** The Common a file points to ("vide C2b", "ex C4a"). */
const commonOf = (lang: string, path: string) => {
  const rule = (file(lang, path)?.Rule ?? '') + (file(lang, path)?.Rank ?? '');
  const c = rule.match(/(?:vide|ex) (C\w+)/)?.[1];
  return c ? [`CommuneOP/${c}`, `Commune/${c}`] : [];
};
function pick(lang: string, paths: string[], keys: string[]): string[] {
  for (const k of keys) for (const p of paths) { const l = sect(lang, p, k); if (l.length) return l; }
  return [];
}
const norm = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/æ|ǽ/g, 'ae').replace(/œ/g, 'oe');
const SKIP = new Set(['sancti', 'beati', 'virgi', 'martyr', 'confe', 'episc', 'eccle', 'docto', 'papae', 'presb', 'vidua', 'mart', 'conf', 'ordin', 'diaco', 'exorc', 'presb', 'sacer', 'abbat', 'episc', 'socio', 'praed']);
const namesOf = (t: string) => (norm(t).match(/[a-z]{5,}/g) ?? []).map((w) => w.slice(0, 5)).filter((w) => !SKIP.has(w));
/** Days of the season and feasts whose file is known; the saints are found by the names in their title. */
const FIXED: Record<string, string> = {
  'Memoria de SS. Sacramento (Feria quinta)': 'Tempora/Pent01-4', 'Dominica III post Pascha': 'Tempora/Pasc3-0',
  'Dominica infra Octavam Ascensionis': 'Tempora/Pasc6-0', 'Dominica infra Octavam Corporis Christi': 'Tempora/Pent02-0',
  'Dominica infra Octavam Nativitatis': 'Tempora/Nat1-0', 'Epiphania Domini': 'Sancti/01-06',
  'Octava S. Stephani Protomartyris': 'Sancti/01-02', 'Septem Dolorum B. Mariæ V.': 'Sancti/09-15',
  'Immaculati Cordis B. Mariæ V.': 'Sancti/08-22',
};
const RN: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12, XIII: 13, XIV: 14, XV: 15, XVI: 16, XVII: 17, XVIII: 18, XIX: 19, XX: 20, XXI: 21, XXII: 22, XXIII: 23, XXIV: 24 };
const WD: Record<string, number> = { Dominica: 0, Secunda: 1, Tertia: 2, Quarta: 3, Quinta: 4, Sexta: 5, Sabbato: 6 };
/** A day of the season's file in Divinum Officium. The Dominican Sunday n after the Octave of Trinity is the Roman
 *  Sunday n+2 after Pentecost (Trinity, then the Sunday within the Octave of Corpus Christi); a feria takes its
 *  Sunday's prayer. */
function temporaFile(t: string): string {
  const wd = WD[t.match(/^(?:Feria )?(\w+)/)?.[1] ?? ''] ?? -1;
  let m = t.match(/Hebdomadam (\w+) in Quadragesima/) ?? t.match(/^Dominica (\w+) in Quadragesima/);
  if (m && wd >= 0) return `Tempora/Quad${RN[m[1]]}-${wd}`;
  if (/Passionis/.test(t) && wd >= 0) return `Tempora/Quad5-${wd}`;
  m = t.match(/Hebdomadam (\w+) Adventus/) ?? t.match(/^Dominica (\w+) Adventus/);
  if (m && wd >= 0) return `Tempora/Adv${RN[m[1]]}-${wd}`;
  m = t.match(/^Dominica (\w+) post Pascha/);
  if (m) return `Tempora/Pasc${RN[m[1]]}-0`;
  if (/^Dominica in Albis/.test(t)) return 'Tempora/Pasc1-0';
  m = t.match(/(\w+) post Octavam Trinitatis/);
  if (m && RN[m[1]]) return `Tempora/Pent${String(RN[m[1]] + 2).padStart(2, '0')}-0`;
  return '';
}
const index: [string, string][] = [];
for (const dir of ['SanctiOP', 'Sancti']) for (const f of readdirSync(`${DO}/Latin/${dir}`)) {
  if (!/^\d\d-\d\d[a-z]*\.txt$/.test(f)) continue;
  const o = (file('Latin', `${dir}/${f.slice(0, -4)}`)?.Officium ?? '').split('\n')[0];
  if (o) index.push([`${dir}/${f.slice(0, -4)}`, norm(o)]);
}
// the titles, each with a date it was commemorated on (the saint's file is looked for near it)
const titles: Record<string, string> = JSON.parse(readFileSync(process.argv[2] ?? 'sources/dominican-old/op1909/commemorations.json', 'utf8'));
const near = (f: string, date: string) => {
  const md = f.match(/(\d\d)-(\d\d)/);
  if (!md) return false;
  const t = Date.UTC(2028, +md[1] - 1, +md[2]), d = Date.UTC(2028, +date.slice(5, 7) - 1, +date.slice(8, 10));
  return Math.abs(t - d) <= 2 * 864e5;
};
const saints: Record<string, unknown> = {};
const vr = (lines: string[]) => lines.map((l) => l.replace(/^V\. /, '℣. ').replace(/^R\. /, '℟. '));
for (const [t, seen] of Object.entries(titles)) {
  let path = FIXED[t] ?? temporaFile(t);
  if (!path) {
    const ns = namesOf(t);
    if (!ns.length || /^(Anniversarium|Dies infra|Commemor|In Ecclesiis|Octava Dedic|Festivitas)/.test(t)) continue;
    const all = index.filter(([, o]) => ns.every((n) => o.includes(n)));
    path = (all.find(([f]) => near(f, seen)) ?? (all.length === 1 ? all[0] : undefined))?.[0] ?? '';
    if (!path) { console.error('not found:', t); continue; }
  }
  const one = (lang: string) => {
    const paths = [path, path.replace(/^Sancti\//, 'SanctiOP/').replace(/^Tempora\//, 'TemporaOP/'), ...commonOf('Latin', path)];
    const ps = [...new Set([paths[1], paths[0], ...paths.slice(2)])].filter((p) => file(lang, p));
    const name = (sect(lang, path, 'Name')[0] ?? sect('Latin', path, 'Name')[0] ?? '').trim();
    const N = (x: string) => (name ? x.replace(/\bN\. et N\./g, name).replace(/\bN\.(?= |,|:|$)/g, name) : x);
    const oratio = N(pick(lang, ps, ['Oratio']).join(' ').trim());
    return {
      lauds: { ant: N(pick(lang, ps, ['Ant 2']).join(' ')), v: vr(pick(lang, ps, ['Versum 2'])), oratio },
      vespers: { ant: N(pick(lang, ps, ['Ant 3', 'Ant 1']).join(' ')), v: vr(pick(lang, ps, ['Versum 3', 'Versum 1'])), oratio },
    };
  };
  const la = one('Latin'), en = one('English');
  // where the English of Divinum Officium lacks a part, the Latin stands (as in the rest of this version)
  for (const h of ['lauds', 'vespers'] as const) {
    if (!en[h].ant) en[h].ant = la[h].ant;
    if (!en[h].v.length) en[h].v = la[h].v;
    if (!en[h].oratio) en[h].oratio = la[h].oratio;
  }
  // the Thursday memory is said outside Eastertide: without the Alleluia of Corpus Christi
  if (/Sacramento/.test(t)) for (const x of [la, en]) for (const h of [x.lauds, x.vespers]) {
    const cut = (y: string) => y.replace(/,? allel[uú][ij]a\.?/gi, '.').replace(/\.\./g, '.');
    h.ant = cut(h.ant); h.v = h.v.map(cut);
  }
  if (!la.lauds.ant || !la.vespers.ant || !la.lauds.oratio || /(^|\W)N\.(\W|$)|@/.test(JSON.stringify(la))) { console.error('incomplete:', t, path); continue; }
  saints[t] = { la, en, source: `Divinum Officium ${path}` };
}

// Third part: the days of the season that no day of the 14 months matches (their Office is built from a day of the same
// kind, src/opold.ts): their own prayer and the antiphons of the Benedictus and Magnificat, where Divinum Officium has
// them for that day (a feria after Trinity: the Sunday's prayer only).
const seasonDays: Record<string, unknown> = {};
for (let tt = Date.UTC(2027, 11, 1); tt < Date.UTC(2041, 0, 1); tt += 864e5) {
  const o = office1909(new Date(tt).toISOString().slice(0, 10));
  if (o.kind === 'feast' || seasonDays[o.title]) continue;
  const path = temporaFile(o.title);
  if (!path || !file('Latin', path)) continue;
  const green = /post Octavam Trinitatis/.test(o.title) && !/^Dominica/.test(o.title);
  const one = (lang: string) => {
    const ps = [path.replace(/^Tempora\//, 'TemporaOP/'), path].filter((p) => file(lang, p));
    const oratio = pick(lang, ps, ['Oratio', 'Oratio 2']).join(' ').trim(); // a feria of Lent: Oratio 2 by day, Oratio 3 at Vespers
    return { oratio, oratioVesperis: pick(lang, ps, ['Oratio 3']).join(' ').trim() || oratio, benedictus: green ? '' : pick(lang, ps, ['Ant 2']).join(' '), magnificat: green ? '' : pick(lang, ps, ['Ant 3']).join(' ') };
  };
  const la = one('Latin'), en = one('English');
  if (!la.oratio || /@/.test(JSON.stringify(la))) continue;
  for (const k of ['oratio', 'oratioVesperis', 'benedictus', 'magnificat'] as const) if (!en[k]) en[k] = la[k];
  seasonDays[o.title] = { la, en, source: `Divinum Officium ${path}` };
}
writeFileSync('sources/dominican-old/op1909/extra.json', JSON.stringify({ sundaysAfterEpiphany: out, saints, days: seasonDays }, null, 1) + '\n');
console.log(Object.keys(seasonDays).length, 'days of the season');
console.log(Object.keys(saints).length, 'commemorations from Divinum Officium');
