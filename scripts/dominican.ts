/**
 * The Dominican Mass (version op1962) from Divinum Officium's Dominican Breviary.
 *
 * Divinum Officium has the Dominican calendar (Tabulae/Kalendaria/OP1962.txt) and Breviary
 * (horas/Latin/SanctiOP, CommuneOP), and its Mass follows them; but its Dominican Commons take their Mass texts from the wrong Common (a confessor's from a bishop's, a virgin's
 * from a martyr's). This writes, into texts/ (see texts/README.md):
 *
 *  - horas/Latin/CommuneOP/<Cx>.txt: the Mass texts of the Roman Common of the same number, where
 *    the Dominican Common takes them from another Common; and its collect, where it has none;
 *  - horas/Latin/SanctiOP/<day>.txt: a collect with the saint's name where the Breviary gives only
 *    the Common's (which prints "N."), and for two feasts the Mass of another feast (MASS_OF).
 *    For this version Divinum Officium's Mass reads the saint's day from these Breviary files.
 *
 *  - and, from sources/dominican-missal/ (written by hand from the Saint Dominic Missal, 1959), the
 *    Dominican Missal's texts where they differ from the Roman (see texts/README.md).
 *
 * Run: npx tsx scripts/dominican.ts   (it only writes the files listed above; run it again after
 * updating Divinum Officium, and check the result with `git diff texts/`).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const WWW = resolve(ROOT, 'vendor/divinum-officium/web/www');
const TEXTS = resolve(ROOT, 'texts');
const HORAS = resolve(WWW, 'horas/Latin');
const MISSA = resolve(WWW, 'missa/Latin');

/** The Mass's own sections (the collect is handled apart). */
const MASS = ['Introitus', 'Lectio', 'Graduale', 'GradualeP', 'Tractus', 'Sequentia', 'Evangelium', 'Offertorium', 'Secreta', 'Communio', 'Postcommunio'];

/** The saint's name (genitive) for the Common's "N.", where the Breviary has no collect of its own. */
const NAMES: Record<string, string> = {
  '01-15OP': 'Francísci',
  '01-18OP': 'Margarítæ',
  '02-13OP': 'Catharínæ',
  '02-14OP': 'Jordánis',
  '02-15OP': 'Henríci',
  '02-17OP': 'Regináldi',
  '03-01OP': 'Albíni',
  '03-20OP': 'Ambrósii',
  '04-20OP': 'Agnétis',
  '05-13OP': 'Imeldæ',
  '10-31OP': 'Quintíni',
  '11-13OP': 'Bríctii',
  '12-01OP': 'Joánnis',
  '12-20OP': 'Domínici',
};

/**
 * Names for the Commons' other prayers (the Secret, the Postcommunion), which print "N." without
 * one: Divinum Officium's [Name] section (Latin in the genitive, as its own files have it).
 */
const MORE_NAMES: Record<string, [string, string]> = {
  '02-06OP': ['Vedásti et Amándi', 'Vedast and Amand'], '06-08OP': ['Medárdi', 'Medard'], '06-10OP': ['Joánnis', 'John'],
  '06-22OP': ['Innocéntii', 'Innocent'], '07-07OP': ['Benedícti', 'Benedict'], '07-13OP': ['Jacóbi', 'James'],
  '08-27OP': ['Rufi', 'Rufus'], '10-02cc': ['Leodegárii', 'Leodegar'],
};

/** Collects written out where the Common's can't take the names (two saints) or there is no Common. */
const COLLECTS: Record<string, string> = {
  // Two bishops: the Common of a Confessor Bishop, in the plural.
  '02-06OP': 'Da, quǽsumus, omnípotens Deus: ut beatórum Confessórum tuórum atque Pontíficum Vedásti et Amándi veneránda solémnitas, et devotiónem nobis áugeat et salútem.\n$Per Dominum',
  // The Crown of Thorns (Missale Romanum, Missæ pro aliquibus locis).
  '04-24OP': 'Præsta, quǽsumus, omnípotens Deus: ut, qui in memóriam passiónis Dómini nostri Jesu Christi corónam ejus spíneam venerámur in terris; ab ipso glória et honóre coronári mereámur in cœlis.\n$Qui tecum',
  // The Translation of St Dominic: his own collect.
  '05-24OP': '@Sancti/08-04:Oratio:s/ tui / tui, Patris nostri, /',
};

/** The same in English: the names, and the collects written out. */
const ENGLISH_NAMES: Record<string, string> = {
  '01-15OP': 'Francis', '01-18OP': 'Margaret', '02-13OP': 'Catherine', '02-14OP': 'Jordan', '02-15OP': 'Henry',
  '02-17OP': 'Reginald', '03-01OP': 'Albinus', '03-20OP': 'Ambrose', '04-20OP': 'Agnes', '05-13OP': 'Imelda',
  '10-31OP': 'Quentin', '11-13OP': 'Brice', '12-01OP': 'John', '12-20OP': 'Dominic',
};
const ENGLISH_COLLECTS: Record<string, string> = {
  '02-06OP': 'Grant, we beseech thee, almighty God, that the venerable feast of thy blessed Confessors and Bishops Vedast and Amand may increase our devotion and promote our salvation.\n$Per Dominum',
  '04-24OP': 'Grant, we beseech thee, almighty God, that we who on earth venerate the crown of thorns of our Lord Jesus Christ in memory of his Passion, may deserve to be crowned by him with glory and honour in heaven.\n$Qui tecum',
};
/** The Dominican Common of a Martyr has a collect of its own (the Roman Common's in English is another). */
const ENGLISH_COMMON: Record<string, string> = {
  C2a: 'Be attentive, O Lord, to our supplications: that we, who know ourselves guilty by our iniquity, may be delivered by the intercession of blessed N., thy Martyr.\n$Per Dominum',
};

/** Feasts whose Mass is another feast's: the Translation of St Dominic, the Crown of Thorns (the Mass of the Holy Cross). */
const MASS_OF: Record<string, string> = { '05-24OP': 'Sancti/08-04', '04-24OP': 'Sancti/09-14' }; // in missa/Latin

/**
 * Dominican Commons whose collect comes from a Common of another kind (a confessor's from a
 * bishop's, a virgin's from a martyr's): they take the Roman Common's, which the Dominican
 * Breviary shares. The others keep the Dominican collect they inherit.
 */
const FIX_COLLECT = ['C5', 'C6a', 'C6b', 'C7a'];

type Sections = Map<string, string[]>;
function sections(file: string): { head: string; s: Sections } {
  const s: Sections = new Map();
  let cur = '';
  const head: string[] = [];
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\[([^\]]+)\](.*)$/.exec(line);
    if (m) { cur = m[2].trim() ? '' : m[1]; if (cur) s.set(cur, []); continue; }
    if (cur) s.get(cur)!.push(line);
    else if (!s.size) head.push(line);
  }
  for (const [k, v] of s) { while (v.length && !v.at(-1)!.trim()) v.pop(); s.set(k, v); }
  return { head: head.find((l) => l.startsWith('@')) ?? '', s };
}

/**
 * A section's text, following Divinum Officium's references: "@file:section:s/a/b/", "@file::s/a/b/"
 * (the same section), and a file's first line "@file" (the sections it lacks come from there).
 * Paths are of the Breviary (horas/Latin); a Dominican Common we change (FIX_COLLECT) reads as the Roman.
 */
function resolveSection(path: string, name: string, base = HORAS): string[] | null {
  if (path.startsWith('CommuneOP/') && FIX_COLLECT.includes(path.slice(10)) && name === 'Oratio') path = `Commune/${path.slice(10)}`;
  const file = resolve(base, `${path}.txt`);
  if (!existsSync(file)) return null;
  const { head, s } = sections(file);
  const lines = s.get(name);
  if (!lines) return head ? resolveSection(head.slice(1), name, base) : null;
  const ref = lines.length === 1 && /^@([^:]+)(?::([^:]*))?(?::(.*))?$/.exec(lines[0].trim());
  if (!ref) return lines;
  let text = (resolveSection(ref[1], ref[2] || name, base) ?? []).join('\n');
  for (const sub of (ref[3] ?? '').trim().match(/s\/(?:\\.|[^/])*\/(?:\\.|[^/])*\//g) ?? []) {
    const [, a, b] = /^s\/((?:\\.|[^/])*)\/((?:\\.|[^/])*)\/$/.exec(sub)!;
    text = text.replace(new RegExp(a), b);
  }
  return text.split('\n');
}

/** Every section of a file as it is written, conditional ones ("[Oratio] (communi …)") included. */
function rawBlocks(file: string): [{ line: string; name: string }, string[]][] {
  const out: [{ line: string; name: string }, string[]][] = [];
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\[([^\]]+)\]/.exec(line);
    if (m) out.push([{ line, name: m[1] }, []]);
    else if (out.length) out.at(-1)![1].push(line);
  }
  for (const [, lines] of out) while (lines.length && !lines.at(-1)!.trim()) lines.pop();
  return out;
}

/** The file of the Breviary that has a section itself, following the files' first lines ("@file"). */
function owner(path: string, name: string): string | null {
  const file = resolve(HORAS, `${path}.txt`);
  if (!existsSync(file)) return null;
  const { head, s } = sections(file);
  return s.has(name) ? path : head ? owner(head.slice(1), name) : null;
}

/** A section of a Mass file (missa/Latin), its references read in the Breviary's Commons. */
function massSection(path: string, name: string): string[] {
  const lines = sections(resolve(MISSA, `${path}.txt`)).s.get(name) ?? [];
  const ref = lines.length === 1 && /^@(Commune\/[^:]+)(?::(.*))?$/.exec(lines[0].trim());
  return ref ? resolveSection(ref[1], ref[2] || name) ?? lines : lines;
}

const out = new Map<string, string>();
const write = (rel: string, text: string) => out.set(rel, text.trimEnd() + '\n');
const block = (name: string, lines: string[] | string) => `[${name}]\n${Array.isArray(lines) ? lines.join('\n') : lines}\n`;

// 1. The Dominican Commons: Mass texts (and the collect) from the Roman Common of the same number.
for (const f of readdirSync(resolve(HORAS, 'CommuneOP')).filter((x) => /^C[\w-]+\.txt$/.test(x))) {
  const code = f.replace(/\.txt$/, '');
  const roman = resolve(HORAS, 'Commune', f);
  if (!existsSync(roman) || code.startsWith('C12')) continue; // C12*: the Little Office
  const op = sections(resolve(HORAS, 'CommuneOP', f));
  if (op.head === `@Commune/${code}`) continue; // already the Roman Common's
  const add: string[] = [];
  if (FIX_COLLECT.includes(code) && !op.s.has('Oratio')) add.push(block('Oratio', `@${owner(`Commune/${code}`, 'Oratio')}:Oratio`));
  // A reference to the Roman Common that has the text itself (each language then reads its own).
  for (const name of MASS) {
    const at = !op.s.has(name) && owner(`Commune/${code}`, name);
    // A Roman text that is itself a reference to a Mass file the Breviary lacks (C10b's Lesson and
    // Gospel, "@Sancti/12-25m2"): written out, from the Missal, in Latin and English, since the
    // Office too reads it (the Gospel at Prime) and cannot follow that reference.
    const ref = at ? /^@((?:Sancti|Tempora)\/[^:\s]+)$/.exec((sections(resolve(HORAS, `${at}.txt`)).s.get(name) ?? [])[0]?.trim() ?? '') : null;
    if (ref && !existsSync(resolve(HORAS, `${ref[1]}.txt`))) {
      add.push(block(name, sections(resolve(MISSA, `${ref[1]}.txt`)).s.get(name) ?? []));
      const en = sections(resolve(WWW, 'missa/English', `${ref[1]}.txt`)).s.get(name);
      if (en) write(`horas/English/CommuneOP/${f}`, [out.get(`horas/English/CommuneOP/${f}`) ?? '', block(name, en)].join('\n'));
    } else if (at) add.push(block(name, `@${at}:${name}`));
  }
  if (add.length) write(`horas/Latin/CommuneOP/${f}`, add.join('\n'));
}

// The Commons the Dominican Breviary doesn't have (a Pope's, …): the Mass finds no texts there
// ("Introitus missing!"), so the Roman Common's Mass texts are named here.
for (const f of readdirSync(resolve(HORAS, 'Commune')).filter((x) => /^C[\w-]+\.txt$/.test(x))) {
  const op = resolve(HORAS, 'CommuneOP', f);
  if (existsSync(op) && readFileSync(op, 'utf8').trim()) continue;
  // The Mass's texts only (and the collects, some of which are the Mass's alone, "(communi Summorum
  // Pontificum)"), as the Roman file has them, conditions included; those it takes from another
  // Common, by reference.
  const code = f.slice(0, -4);
  const raw = rawBlocks(resolve(HORAS, 'Commune', f)).filter(([h]) => [...MASS, 'Oratio'].includes(h.name));
  const have = new Set(raw.map(([h]) => h.name));
  const add = [...raw.map(([h, lines]) => `${h.line}\n${lines.join('\n')}\n`),
    // (Our Lady's Commons: their rules too, for the Gloria and the preface of Our Lady; the
    // others' rules would change the Office's psalms.)
    ...[...MASS, 'Oratio', ...(code.startsWith('C10') ? ['Rule'] : [])].filter((n) => !have.has(n)).flatMap((n) => { const at = owner(`Commune/${code}`, n); return at ? [block(n, `@${at}:${n}`)] : []; })];
  if (add.length) write(`horas/Latin/CommuneOP/${f}`, add.join('\n'));
}

// 2. The Dominican feasts. For this version Divinum Officium's Mass reads the feast from the
// Breviary's file (horas/Latin/SanctiOP), so the Mass's texts go there too.
for (const day of [...new Set([...Object.keys(NAMES), ...Object.keys(COLLECTS), ...Object.keys(MASS_OF)])].sort()) {
  const { s } = sections(resolve(HORAS, 'SanctiOP', `${day}.txt`));
  const of = MASS_OF[day];
  const ofMass = of ? sections(resolve(MISSA, `${of}.txt`)).s : null;
  const common = /^(?:vide|ex)\s+(C\S+)/.exec(((s.get('Rank') ?? [])[0] ?? '').split(';;')[3]?.trim() ?? '')?.[1];
  const named = NAMES[day] && common && resolveSection(`CommuneOP/${common}`, 'Oratio');
  const collect = COLLECTS[day] ?? (named ? named.join('\n').replace(/^v\. /, '').replace('N.', NAMES[day]) : '');
  const text = [
    !s.has('Oratio') && collect ? block('Oratio', collect) : '',
    // The Mass of the Holy Cross has the preface of the Cross.
    ...(ofMass?.get('Rule') ?? []).some((l) => /^Prefatio=/.test(l))
      ? [block('Rule', [...(s.get('Rule') ?? []), ...ofMass!.get('Rule')!.filter((l) => /^Prefatio=/.test(l))])] : [],
    // Written out: references here would be read in the Breviary's files.
    ...(of ? MASS.filter((n) => ofMass!.has(n)).map((n) => block(n, massSection(of, n))) : []),
  ].filter(Boolean);
  if (text.length) write(`horas/Latin/SanctiOP/${day}.txt`, text.join('\n'));
  const english = ENGLISH_COLLECTS[day] ?? (ENGLISH_NAMES[day] && common
    ? (ENGLISH_COMMON[common] ?? resolveSection(`Commune/${common}`, 'Oratio', resolve(WWW, 'horas/English'))?.join('\n') ?? '')
      .replace(/^v\. /, '').replace('N.', ENGLISH_NAMES[day]) : '');
  if (!s.has('Oratio') && english) write(`horas/English/SanctiOP/${day}.txt`, block('Oratio', english));
}

// 3. Feasts the Dominican Breviary has in a file of its own (St Thomas, St Dominic, …): their Mass
// texts are not read from the Roman Missal's file of the day, so they are added here as references
// to it (in the Mass, "@Sancti/…" is the Missal's file), with its Mass rules (three Masses, the Creed).
// The same for the Dominican Breviary's Proper of the Season (TemporaOP: Eastertide, …).
for (const [dir, roman] of [['SanctiOP', 'Sancti'], ['TemporaOP', 'Tempora']]) for (const f of readdirSync(resolve(HORAS, dir)).filter((x) => x.endsWith('.txt'))) {
  const day = f.slice(0, -4);
  const missa = resolve(MISSA, roman, f);
  // (An empty file is one LocalTexts.pm put there for a file of ours: not Divinum Officium's.)
  if (!readFileSync(resolve(HORAS, dir, f), 'utf8').trim()) continue;
  if (!existsSync(missa) || !readFileSync(missa, 'utf8').trim()) continue;
  const op = sections(resolve(HORAS, dir, f));
  // A Breviary file that starts with the Roman one ("@Sancti/12-25") has its Mass texts from it,
  // but not its Mass rules (three Masses at Christmas) when it has rules of its own.
  const same = op.head.startsWith(`@${roman}/`);
  if (same && !op.s.has('Rule')) continue;
  const m = sections(missa).s;
  const add = same ? [] : [...MASS, 'Name'].filter((n) => m.has(n) && !op.s.has(n)).map((n) => block(n, `@${roman}/${day}:${n}`));
  // (A file without rules of its own takes its first line's: those are kept.)
  const own = resolveSection(`${dir}/${day}`, 'Rule') ?? [];
  const rules = (m.get('Rule') ?? []).filter((l) => /^(multiple\d|celebranda.*|Credo\w*|Prefatio=.*)$/.test(l.trim()) && !own.includes(l));
  if (rules.length) add.unshift(block('Rule', [...own, ...rules]));
  // No collect at all (the Common's prints "N."): the Roman one of the day, the same in this Breviary.
  if (dir === 'SanctiOP' && !same && !op.s.has('Oratio') && !op.head && existsSync(resolve(HORAS, 'Sancti', f)) && sections(resolve(HORAS, 'Sancti', f)).s.has('Oratio')) add.unshift(block('Oratio', `@Sancti/${day}:Oratio`));
  if (!add.length) continue;
  const rel = `horas/Latin/${dir}/${f}`;
  write(rel, [out.get(rel) ?? '', ...add].filter(Boolean).join('\n'));
}

// 4. The saints' names ([Name]), Latin and English, where the Breviary's file has none.
const allNames: Record<string, [string, string]> = { ...MORE_NAMES };
for (const [day, la] of Object.entries(NAMES)) allNames[day] = [la, ENGLISH_NAMES[day]];
for (const [day, [la, en]] of Object.entries(allNames)) {
  if (sections(resolve(HORAS, 'SanctiOP', `${day}.txt`)).s.has('Name')) continue;
  for (const [lang, name] of [['Latin', la], ['English', en]]) {
    const rel = `horas/${lang}/SanctiOP/${day}.txt`;
    // (An English file here may hold a translation made by hand: kept.)
    const disk = resolve(TEXTS, rel);
    const prev = out.get(rel) ?? (lang === 'English' && existsSync(disk) ? readFileSync(disk, 'utf8').replace(/\[Name\]\n[^\n]*\n?/, '').trim() : '');
    write(rel, [prev, block('Name', name)].filter(Boolean).join('\n'));
  }
}

// 5. Holy Thursday and Good Friday: the Breviary's collect there points to "Oratio Matutinum" of
// the day, which the Mass reads in the Missal's file; there it is the Mass's collect, "Deus, a quo
// et Judas" (also the prayer after the first lesson on Good Friday).
write('missa/Latin/Tempora/Quad6-4.txt', block('Oratio Matutinum', '@Tempora/Quad6-4:Oratio'));

// 6. Days of several Masses (Christmas, All Souls): Divinum Officium looks for "<day>m1.txt" next to
// the Breviary's file, in the Missal's folder (it must exist there) and reads it as a Breviary file:
// both are given, each pointing to the Missal's Mass.
for (const f of readdirSync(resolve(MISSA, 'Sancti')).filter((x) => /^\d\d-\d\dm\d\.txt$/.test(x))) {
  if (!existsSync(resolve(HORAS, 'SanctiOP', f.replace(/m\d\.txt$/, '.txt')))) continue;
  for (const kind of ['horas', 'missa']) write(`${kind}/Latin/SanctiOP/${f}`, `@Sancti/${f.slice(0, -4)}`);
}

// 7. The Dominican Missal's own texts, where they differ from the Roman Missal's (from the Saint
// Dominic Missal, 1959): sources/dominican-missal/<language>/<SanctiOP|TemporaOP>/<day>.txt, their
// sections put in place of the ones above. A line "@@<path>:<section>" stands for that section of
// Divinum Officium's Missal (missa/<language>/<path>.txt), or of these files for "SanctiOP/…".
const DM = resolve(ROOT, 'sources/dominican-missal');
const dmSection = (lang: string, path: string, name: string): string[] => {
  if (/^(Sancti|Tempora)OP\//.test(path)) return expand(lang, sections(resolve(DM, lang, `${path}.txt`)).s.get(name) ?? []);
  return resolveSection(path, name, resolve(WWW, 'missa', lang)) ?? (lang === 'Latin' ? [] : dmSection('Latin', path, name));
};
const expand = (lang: string, lines: string[]): string[] => lines.flatMap((l) => {
  // "@@<path>:<section>:head": only what comes before its Alleluia (a Gradual without its verse).
  const m = /^@@([^:]+):([^:]+)(:head)?$/.exec(l.trim());
  if (!m) return [l];
  const text = dmSection(lang, m[1], m[2]);
  if (!m[3]) return text;
  const joined = text.join('\n');
  const at = joined.search(/Allel[uú][ij]a/i);
  return (at < 0 ? joined : joined.slice(0, at)).trimEnd().split('\n');
});
/** A file's text with these sections in place of its own of the same name (the others kept). */
function merge(text: string, add: [string, string[]][]): string {
  const blocks: [string, string[]][] = [['', []]];
  for (const line of text.split('\n')) {
    if (/^\[[^\]]+\]/.test(line)) blocks.push([line, []]);
    else blocks.at(-1)![1].push(line);
  }
  for (const [name, lines] of add) {
    const at = blocks.find(([h]) => h === `[${name}]`);
    if (at) at[1] = [...lines, ''];
    else blocks.push([`[${name}]`, [...lines, '']]);
  }
  return blocks.map(([h, lines]) => [h, ...lines].filter((l, i) => i || h).join('\n').trimEnd()).filter(Boolean).join('\n\n');
}
for (const lang of readdirSync(DM)) for (const dir of ['SanctiOP', 'TemporaOP']) {
  if (!existsSync(resolve(DM, lang, dir))) continue;
  for (const f of readdirSync(resolve(DM, lang, dir)).filter((x) => x.endsWith('.txt'))) {
    const add = [...sections(resolve(DM, lang, dir, f)).s].map(([name, lines]): [string, string[]] => [name, expand(lang, lines)]);
    // (The days of several Masses are read from the Missal's folder too: see 6.)
    for (const kind of /m\d\.txt$/.test(f) ? ['horas', 'missa'] : ['horas']) {
      const rel = `${kind}/${lang}/${dir}/${f}`;
      const disk = resolve(TEXTS, rel);
      const prev = out.get(rel) ?? (lang !== 'Latin' && existsSync(disk) ? readFileSync(disk, 'utf8') : '')
        ?? '';
      // A day the Dominican Breviary has no file for (Divinum Officium's is missing, or the empty
      // one LocalTexts.pm puts there for ours): ours would be the whole day, so it starts from the
      // Roman day's file ("@Tempora/Pent22-0"), as Divinum Officium reads it without ours.
      const own = resolve(WWW, 'horas/Latin', dir, f);
      // (Never a reference to a Roman file that is not in this folder: in the Breviary, the
      // Christmas and All Souls Masses have none, and the Office, following "@Sancti/12-25m2" to
      // read a Gospel at Prime, found nothing, "Sancti/12-25m2:Evangelium is missing!".)
      const roman = resolve(WWW, kind, 'Latin', dir.replace(/OP$/, ''), f);
      const base = existsSync(roman) && (/m\d\.txt$/.test(f) || !existsSync(own) || !statSync(own).size) ? `@${dir.replace(/OP$/, '')}/${f.slice(0, -4)}` : '';
      write(rel, merge(base && !prev.startsWith('@') ? `${base}\n\n${prev}`.trimEnd() : prev, add));
    }
  }
}

for (const [rel, text] of out) {
  const file = resolve(TEXTS, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}
console.log(`${out.size} files written to texts/`);
