/**
 * The saints of each day in the Roman Martyrology (Divinum Officium's Latin Martyrology, the
 * edition of the 1962 books), each with the Common its Mass is taken from and the colour, for the
 * Sacristan page: the Masses "festive in a broader sense" (Rubricae generales Missalis 302 c, 305 b),
 * which the decree Cum sanctissima (2020) also allows on many III class days.
 *
 * The Common is read from the Latin entry itself (Martyr, Bishop, Pope, Doctor, Abbot, Virgin,
 * Widow…), from the words that name the saint, before the account of their life.
 *
 *   npx tsx scripts/martyrology-masses.ts   writes web/js/saints/<MM>.js (committed)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const DIR = resolve(ROOT, 'vendor/divinum-officium/web/www/horas/Latin/Martyrologium');
const OUT = resolve(ROOT, 'web/js/saints');

/** The Commons of the 1962 Missal (codes used by web/js/cumsanctissima.js). */
export type Common =
  | 'pope' // Common of Supreme Pontiffs: Si diligis me (white)
  | 'popem' // the same, for a Pope and Martyr (red)
  | 'mb' // a Martyr Bishop: Statuit / Sacerdotes Dei
  | 'm' // a Martyr not a Bishop: In virtute / Laetabitur iustus
  | 'mm' // several Martyrs: Intret / Salus autem / Sapientiam
  | 'cb' // a Confessor Bishop: Statuit / Sacerdotes tui
  | 'd' // Doctors: In medio
  | 'c' // a Confessor not a Bishop: Os iusti / Iustus ut palma
  | 'a' // Abbots: Os iusti
  | 'cc' // several Confessors (no Common of its own: a Confessor's, the prayers in the plural)
  | 'vm' // a Virgin Martyr: Loquebar / Me exspectaverunt
  | 'v' // a Virgin not a Martyr: Dilexisti / Vultum tuum
  | 'wm' // a Martyr not a Virgin: Me exspectaverunt
  | 'w'; // neither Virgin nor Martyr: Cognovi

/** Without accents and ligatures, lower case: for testing words. */
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/æ/gi, 'ae').replace(/œ/gi, 'oe').replace(/j/g, 'i').toLowerCase();

/**
 * The words that name the saint(s), before the account of their life: up to "qui", "quae",
 * "cujus", a semicolon or a full stop.
 */
function head(entry: string): string {
  // From the first saint named ("…, in persecutione Severi, sanctorum Martyrum…" keeps the names).
  const start = entry.search(/\b(?:sanct|beát|beat|Sanct|Beát|Beat)/);
  if (start > 0) {
    const rest = head(entry.slice(start));
    return `${entry.slice(0, start)}${rest}`;
  }
  const m = /^(.*?)(?:[;.:]|,\s*(?:qui|quæ|quae|quem|quam|quos|quas|quorum|quarum|cujus|cuius|cui|ubi|sub|cum|in persecutione|in persecutióne|tempore|témpore)(?=[\s,]))/i.exec(entry);
  return (m ? m[1] : entry).trim();
}

export function classify(entry: string): Common | null {
  const h = plain(head(entry));
  const all = plain(entry);
  if (entry.startsWith('/:')) return null; // a rubric, not an entry
  // Not a saint's entry: a vigil, a feast of the Lord or of Our Lady, a translation of relics…
  if (/\bcommemoratio\b/.test(h)) return null;
  if (/^(vigilia|festum|in festo|octava|dedicatio|inventio|translatio|apparitio|exaltatio|natalis domini|in nativitate|circumcisio|epiphania)/.test(h)) return null;
  if (/beatae mariae|sanctae mariae|deiparae|dei genitricis|domini nostri/.test(h)) return null;
  // Old Testament saints (prophets, patriarchs…): the Missal has no Common for them.
  if (/propheta|patriarch|machabae|sanctorum innocentium/.test(h)) return null;
  // Several saints: the first word naming them is plural ("sanctorum Martyrum…"), or companions.
  const first = /\b(sancti|sanctae|beati|beatae|sanctorum|sanctarum|beatorum|beatarum)\b/.exec(h)?.[1] ?? '';
  const several = /orum$|arum$/.test(first) || /\bsocior|\bsociis|\bcomitum/.test(h);
  // Female: the first saint named is "sanctae"/"beatae" (or women are named as such).
  const female = /ae$|arum$/.test(first) || (!first && /virginis|viduae|reginae|matronae/.test(h));
  // A martyr: so named, or the entry tells of their death for Christ (passio, gladio, interemptus…).
  // Words about other saints ("…beatum Agapitum martyrem…") are left out by looking at what is
  // said of the subject: "martyr" only as the subject's title or "Martyr migravit", "martyrium consummavit".
  const death = /\b(passio\b|martyrium|martyrio|(?<!ad )martyrii (?:palm|glori|coron|calic|sanguin|triumph|lauream)|palma martyrii|coronam martyrii|corona martyrii|necaverunt|mortem (?:sustinuit|oppetier|subiit)|in carcere[^.;]{0,40}vitam finivit|in flumen|in mare|feris obiect|martyr migravit|martyrio coronat|interempt|suffocat|demers|necat|occis|gladio|decollat|interfect|trucidat|lapidat|crucifix|crucis supplicio|combust|cremat|ignem coniect|in ignem|percuss|iugulat|capite (?:truncat|caes|plexi)|obtruncat|sagittis|usque ad mortem|ad mortem|pro christo occubu|caesi sunt|caesus est|caesa est|passus est|passa est|passi sunt|coronatus est|coronata est|coronati sunt|consummavit|consummarunt|consummaverunt)/;
  const martyr = /martyr/.test(h) || death.test(all.replace(/\bexsilium passus est\b/g, ''));
  if (several) {
    if (martyr) return 'mm';
    if (/virginum/.test(h)) return 'v';
    return 'cc';
  }
  if (female) {
    const virgin = /virgin/.test(h);
    if (martyr) return virgin ? 'vm' : 'wm';
    return virgin ? 'v' : 'w';
  }
  if (/\bpapae\b/.test(h)) return martyr ? 'popem' : 'pope';
  if (/episcop|pontific|archiepiscop/.test(h)) {
    if (martyr) return 'mb';
    return /doctoris/.test(h) ? 'd' : 'cb';
  }
  if (martyr) return 'm';
  if (/doctoris/.test(h)) return 'd';
  if (/abbatis/.test(h)) return 'a';
  return 'c';
}

/** A day's entries: [section name, Latin text], in the order of the Martyrology, as said in 1962. */
function entries(md: string): [string, string][] {
  const file = resolve(DIR, `${md}.txt`);
  if (!existsSync(file)) return [];
  const secs = new Map<string, string>();
  let cur = '';
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\[([^\]]+)\]/.exec(line);
    if (m) { cur = m[1]; secs.set(cur, ''); continue; }
    if (cur) secs.set(cur, (secs.get(cur)! + ' ' + line).trim());
  }
  const order = (secs.get('Martyrologium') ?? '').split(/\s+(?=@|\()/);
  const out: [string, string][] = [];
  let skip = false;
  for (const item of order) {
    const cond = /^\((.*)\)$/.exec(item.trim());
    // A condition: only what is said in the 1960 rubrics is kept.
    if (cond) { skip = !/196|rubricis 1960|innovata|post 1959/i.test(cond[1]) && /rubrica|tempore|dicitur/i.test(cond[1]); continue; }
    const ref = /^@([\w/-]*):(\S+)/.exec(item.trim());
    if (!ref) continue;
    if (skip) { skip = false; continue; }
    const name = ref[2];
    let text = secs.get(name);
    if (ref[1]) {
      const other = resolve(DIR, '..', `${ref[1]}.txt`);
      if (existsSync(other)) {
        const t = readFileSync(other, 'utf8');
        const m = new RegExp(`^\\[${name}\\]\\s*\\n([\\s\\S]*?)(?=^\\[|$(?![\\s\\S]))`, 'm').exec(t);
        text = m?.[1].replace(/\s+/g, ' ').trim();
      }
    }
    if (text) out.push([name, text]);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(OUT, { recursive: true });
  const counts: Record<string, number> = {};
  for (let m = 1; m <= 12; m++) {
    const mm = String(m).padStart(2, '0');
    const days: Record<string, [string, Common][]> = {};
    for (let d = 1; d <= 31; d++) {
      const md = `${mm}-${String(d).padStart(2, '0')}`;
      const list: [string, Common][] = [];
      for (const [, text] of entries(md)) {
        const c = classify(text);
        counts[c ?? 'none'] = (counts[c ?? 'none'] ?? 0) + 1;
        if (!c) continue;
        // Shown: the words naming the saint, without the place (they start with "sancti"…).
        let name = head(text).replace(/^.*?\b(?=(?:natális |deposítio |item |quoque )?(?:sanct|beát|beat|Sanct|Beát))/, '');
        name = name.replace(/^(natális|deposítio|item|quoque)\s+/i, '');
        name = name.charAt(0).toUpperCase() + name.slice(1);
        list.push([name.length > 140 ? `${name.slice(0, 137)}…` : name, c]);
      }
      if (list.length) days[md] = list;
    }
    writeFileSync(resolve(OUT, `${mm}.js`), `// The saints of the Roman Martyrology (1962), with the Common of their Mass. Made by scripts/martyrology-masses.ts.\nexport default ${JSON.stringify(days)};\n`);
  }
  console.log(counts);
}
