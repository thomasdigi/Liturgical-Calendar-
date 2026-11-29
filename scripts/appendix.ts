/**
 * The Breviary appendix (menu → Breviary appendix), from Divinum Officium's own texts:
 *   before and after the Divine Office (horas/<lang>/Psalterium/Common/Prayers.txt, [Ante] [Post]),
 *   preparation for Mass (the antiphon Ne reminiscaris, Psalms 83, 84, 85, 115, 129, and the
 *   vesting prayers, missa/<lang>/Ordo/Ante.txt), thanksgiving after Mass (missa/<lang>/Ordo/Post.txt),
 *   the Seven Penitential Psalms (6, 31, 37, 50, 101, 129, 142) and the Gradual Psalms (119–133).
 * Latin and each language of the app; where Divinum Officium lacks a text in a language, English.
 *
 *   npx tsx scripts/appendix.ts      writes web/js/devotions/appendix/<part>.js (committed)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const WWW = resolve(ROOT, 'vendor/divinum-officium/web/www');
const LANGS = { la: 'Latin', en: 'English', de: 'Deutsch', fr: 'Francais', es: 'Espanol', pt: 'Portugues' } as const;
type Lang = keyof typeof LANGS;
type Text = Record<Lang, string>;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const GLORIA: Text = {
  la: 'Glória Patri, et Fílio, * et Spirítui Sancto.<br>Sicut erat in princípio, et nunc, et semper, * et in sǽcula sæculórum. Amen.',
  en: 'Glory be to the Father, and to the Son, * and to the Holy Ghost.<br>As it was in the beginning, is now, and ever shall be, * world without end. Amen.',
  de: 'Ehre sei dem Vater und dem Sohne * und dem Heiligen Geiste.<br>Wie es war im Anfang, so auch jetzt und allezeit * und in Ewigkeit. Amen.',
  fr: 'Gloire au Père, et au Fils, * et au Saint-Esprit.<br>Comme il était au commencement, maintenant et toujours, * et dans les siècles des siècles. Amen.',
  es: 'Gloria al Padre, y al Hijo, * y al Espíritu Santo.<br>Como era en el principio, ahora y siempre, * por los siglos de los siglos. Amén.',
  pt: 'Glória ao Pai, e ao Filho, * e ao Espírito Santo.<br>Assim como era no princípio, agora e sempre, * e por todos os séculos dos séculos. Amém.',
};
const NE_REMINISCARIS: Text = {
  la: 'Ant. Ne reminiscáris, Dómine, delícta nostra, vel paréntum nostrórum: neque vindíctam sumas de peccátis nostris.',
  en: 'Ant. Remember not, O Lord, our offences, nor those of our parents: and take not revenge on our sins.',
  de: 'Ant. Gedenke nicht, Herr, unserer Vergehen noch der Vergehen unserer Väter, und nimm nicht Rache für unsere Sünden.',
  fr: 'Ant. Ne vous souvenez pas, Seigneur, de nos fautes ni de celles de nos pères, et ne tirez pas vengeance de nos péchés.',
  es: 'Ant. No te acuerdes, Señor, de nuestros delitos ni de los de nuestros padres, ni tomes venganza de nuestros pecados.',
  pt: 'Ant. Não vos lembreis, Senhor, dos nossos delitos nem dos de nossos pais, e não tomeis vingança dos nossos pecados.',
};
const PSALM: Text = { la: 'Psalmus', en: 'Psalm', de: 'Psalm', fr: 'Psaume', es: 'Salmo', pt: 'Salmo' };

/** Divinum Officium's text markup as HTML: ℣. ℟., red rubrics, headings, &Gloria. */
function toHtml(src: string, lang: Lang): { heading?: string; html: string }[] {
  const out: { heading?: string; html: string }[] = [];
  let cur: string[] = [];
  let heading: string | undefined;
  const flush = () => { if (cur.length || heading) out.push({ heading, html: cur.join('<br>') }); cur = []; heading = undefined; };
  const inline = (s: string) => esc(s).replace(/\/:(.*?):\//g, '<span class="rubric">$1</span>');
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^##/.test(line)) { flush(); heading = line.replace(/^#+\s*/, ''); continue; }
    if (/^#/.test(line)) { flush(); heading = line.replace(/^#+\s*/, '').replace(/:\s*$/, ''); continue; }
    if (line === '_') { if (cur.length) cur.push(''); continue; }
    if (line.startsWith('&Gloria')) { cur.push(GLORIA[lang]); continue; }
    if (/^[$&@]/.test(line)) continue; // references to other texts: not used here
    if (line.startsWith('!')) { cur.push(`<span class="rubric">${inline(line.slice(1).trim())}</span>`); continue; }
    const vr = /^([VvRr])\.\s*(.*)$/.exec(line);
    if (vr) {
      const mark = vr[1] === 'V' ? '℣. ' : vr[1] === 'R' ? '℟. ' : '';
      cur.push(`${mark ? `<span class="vr">${mark}</span>` : ''}${inline(vr[2])}`);
      continue;
    }
    cur.push(inline(line).replace(/^Ant\./, '<span class="vr">Ant.</span>'));
  }
  flush();
  return out.filter((b) => b.html || b.heading);
}

function section(file: (folder: string) => string, part?: string): Record<Lang, { heading?: string; html: string }[]> {
  const res = {} as Record<Lang, { heading?: string; html: string }[]>;
  for (const [lang, folder] of Object.entries(LANGS) as [Lang, string][]) {
    let path = file(folder);
    if (!existsSync(path)) path = file('English');
    let src = readFileSync(path, 'utf8');
    if (part) src = new RegExp(`^\\[${part}\\]\\n([\\s\\S]*?)(?=^\\[|$(?![\\s\\S]))`, 'm').exec(src)?.[1] ?? '';
    res[lang] = toHtml(src, lang);
  }
  return res;
}

/** One psalm in every language: its heading and verses (verse numbers small). */
function psalm(n: number) {
  const html = {} as Text;
  for (const [lang, folder] of Object.entries(LANGS) as [Lang, string][]) {
    let path = resolve(WWW, 'horas', folder, `Psalterium/Psalmorum/Psalm${n}.txt`);
    if (!existsSync(path)) { console.warn(`Psalm ${n}: no ${folder}, English used`); path = resolve(WWW, 'horas/English/Psalterium/Psalmorum', `Psalm${n}.txt`); }
    html[lang] = readFileSync(path, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean)
      .map((l) => { const m = /^(\d+):(\d+)([a-z]?)\s+(.*)$/.exec(l); return m ? `<sup>${m[2]}${m[3]}</sup> ${esc(m[4])}` : esc(l); })
      .join('<br>');
  }
  return [{ h: Object.fromEntries(Object.keys(LANGS).map((l) => [l, `${PSALM[l as Lang]} ${n}`])) }, { html }];
}

/** Blocks of a DO section (Latin beside the translation, block by block when they line up). */
function sectionBlocks(s: Record<Lang, { heading?: string; html: string }[]>) {
  const n = s.la.length;
  const aligned = (Object.keys(LANGS) as Lang[]).every((l) => s[l].length === n);
  if (!aligned) { // differently divided: each language whole
    const whole = (l: Lang) => s[l].map((b) => `${b.heading ? `<b>${esc(b.heading)}</b><br>` : ''}${b.html}`).join('<br><br>');
    return [{ html: Object.fromEntries((Object.keys(LANGS) as Lang[]).map((l) => [l, whole(l)])) }];
  }
  const out: unknown[] = [];
  for (let i = 0; i < n; i++) {
    if (s.la[i].heading) out.push({ h: Object.fromEntries((Object.keys(LANGS) as Lang[]).map((l) => [l, s[l][i].heading ?? s.la[i].heading])), small: true });
    if (s.la[i].html) out.push({ html: Object.fromEntries((Object.keys(LANGS) as Lang[]).map((l) => [l, s[l][i].html])) });
  }
  return out;
}

// The antiphon's "Ant." in red, as in the other texts.
for (const l of Object.keys(NE_REMINISCARIS) as Lang[]) NE_REMINISCARIS[l] = NE_REMINISCARIS[l].replace(/^Ant\./, '<span class="vr">Ant.</span>');
const withGloria = (n: number) => [...psalm(n), { html: GLORIA }];
const prayers = (part: string) => section((f) => resolve(WWW, 'horas', f, 'Psalterium/Common/Prayers.txt'), part);

const PARTS = {
  'ante-officium': sectionBlocks(prayers('Ante')),
  'post-officium': sectionBlocks(prayers('Post')),
  praeparatio: [
    { html: NE_REMINISCARIS },
    ...[83, 84, 85, 115, 129].flatMap(withGloria),
    { html: NE_REMINISCARIS },
    ...sectionBlocks(section((f) => resolve(WWW, 'missa', f, 'Ordo/Ante.txt'))),
  ],
  'gratiarum-actio': sectionBlocks(section((f) => resolve(WWW, 'missa', f, 'Ordo/Post.txt'))),
  poenitentiales: [
    { html: NE_REMINISCARIS },
    ...[6, 31, 37, 50, 101, 129, 142].flatMap(withGloria),
    { html: NE_REMINISCARIS },
  ],
  graduales: Array.from({ length: 15 }, (_, i) => psalm(119 + i)).flat(),
};

const dir = resolve(ROOT, 'web/js/devotions/appendix');
mkdirSync(dir, { recursive: true });
for (const [id, blocks] of Object.entries(PARTS)) {
  writeFileSync(resolve(dir, `${id}.js`), `// Written by scripts/appendix.ts from Divinum Officium's texts (MIT License): ${id}.\nexport default ${JSON.stringify(blocks)};\n`);
  console.log(`web/js/devotions/appendix/${id}.js: ${blocks.length} blocks`);
}
