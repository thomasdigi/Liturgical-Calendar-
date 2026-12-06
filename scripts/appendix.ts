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
const OREMUS: Text = { la: 'Orémus.', en: 'Let us pray.', de: 'Lasset uns beten.', fr: 'Prions.', es: 'Oremos.', pt: 'Oremos.' };
const PSALM: Text = { la: 'Psalmus', en: 'Psalm', de: 'Psalm', fr: 'Psaume', es: 'Salmo', pt: 'Salmo' };

/** Divinum Officium's text markup as HTML: ℣. ℟., red rubrics, headings, &Gloria. */
function toHtml(src: string, lang: Lang): { heading?: string; html: string }[] {
  const out: { heading?: string; html: string }[] = [];
  let cur: string[] = [];
  let heading: string | undefined;
  const flush = () => { if (cur.length || heading) out.push({ heading, html: cur.join('<br>') }); cur = []; heading = undefined; };
  const inline = (s: string) => esc(s).replace(/\/:(.*?):\//g, '<span class="rubric">$1</span>');
  let skip = false;
  const lines: string[] = [];
  for (const raw of src.split('\n')) { // "~" at the end of a line joins it to the next
    const l = raw.replace(/\{:[^}]*:\}/g, '').trimEnd();
    if (lines.length && lines[lines.length - 1].endsWith('~') && /^\s*\(/.test(l)) { lines[lines.length - 1] = lines[lines.length - 1].slice(0, -1).trimEnd(); lines.push(l); } // a choice of forms follows: not joined
    else if (lines.length && lines[lines.length - 1].endsWith('~')) lines[lines.length - 1] = `${lines[lines.length - 1].slice(0, -1).trimEnd()} ${l.trim().replace(/^[rv]\.\s*/, '')}`;
    else lines.push(l);
  }
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    // "(sed rubrica … dicitur)": the next line is another use's form (monastic, Cistercian, older): left out.
    if (/^\(sed [^)]*\)$/.test(line)) { skip = true; continue; }
    if (/^\((deinde )?rubrica [^)]*\)$/.test(line)) continue;
    if (skip) { skip = false; continue; }
    if (line === '$Oremus' || line === '$Oremus.') { cur.push(OREMUS[lang]); continue; }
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

const PARTS: Record<string, unknown[]> = {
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

// ---- Texts Divinum Officium has in Latin only: scripts/sources/appendix-own.txt (English: this site's).
const PATER: Record<'la' | 'en', string> = {
  la: '<span class="rubric">Pater noster</span> <span class="rubric">secreto usque ad</span><br><span class="vr">℣. </span>Et ne nos indúcas in tentatiónem.<br><span class="vr">℟. </span>Sed líbera nos a malo.',
  en: '<span class="rubric">Our Father, in silence, as far as</span><br><span class="vr">℣. </span>And lead us not into temptation.<br><span class="vr">℟. </span>But deliver us from evil.',
};
function ownLine(t: string) {
  const vr = /^([VR])\.\s*(.*)$/.exec(t);
  if (vr) return `<span class="vr">${vr[1] === 'V' ? '℣' : '℟'}. </span>${esc(vr[2])}`;
  if (t.startsWith('!')) return `<span class="rubric">${esc(t.slice(1).trim())}</span>`;
  return esc(t).replace(/^Ant\./, '<span class="vr">Ant.</span>');
}
function ownParts(): Record<string, unknown[]> {
  const parts: Record<string, unknown[]> = {};
  let cur: unknown[] = [];
  let para: { la: string[]; en: string[] } = { la: [], en: [] };
  const flush = () => { if (para.la.length) cur.push({ html: { la: para.la.join('<br>'), en: para.en.join('<br>') } }); para = { la: [], en: [] }; };
  for (const raw of readFileSync(resolve(ROOT, 'scripts/sources/appendix-own.txt'), 'utf8').split('\n')) {
    const line = raw.trim();
    if (line.startsWith('== ')) { flush(); cur = parts[line.slice(3).trim()] = []; continue; }
    if (!line) { flush(); continue; }
    if (!Object.keys(parts).length) continue; // the notes at the top of the file
    if (/^#\s/.test(line) && line.includes('|')) { flush(); const [la, en] = line.slice(1).split('|').map((x) => x.trim()); cur.push({ h: { la, en }, small: true }); continue; }
    if (line.startsWith('#')) continue; // a comment
    if (line === '&pater') { flush(); cur.push({ html: PATER }); continue; }
    const ps = /^&psalm (\d+)$/.exec(line);
    if (ps) { flush(); cur.push(...withGloria(+ps[1]).filter((b) => !(b as { h?: unknown }).h)); continue; }
    const [la, en] = line.split('|').map((x) => x.trim());
    if (en === undefined) throw new Error(`appendix-own.txt: no English for: ${line}`);
    para.la.push(ownLine(la));
    para.en.push(ownLine(en));
  }
  flush();
  return parts;
}
const OWN = ownParts();

/** A heading in every language. */
const head = (t: Text) => ({ h: t, small: true });
const ANTIPHONS: [string, Text][] = [
  ['Advent', { la: 'Alma Redemptóris Mater · in Adventu', en: 'Alma Redemptoris Mater · from First Vespers of the First Sunday of Advent until Christmas Eve', de: 'Alma Redemptoris Mater · von der Ersten Vesper des ersten Adventssonntags bis zum Heiligen Abend', fr: 'Alma Redemptoris Mater · des premières Vêpres du premier dimanche de l’Avent à la veille de Noël', es: 'Alma Redemptoris Mater · desde las primeras Vísperas del primer domingo de Adviento hasta la víspera de Navidad', pt: 'Alma Redemptoris Mater · das primeiras Vésperas do primeiro domingo do Advento até à véspera do Natal' }],
  ['Nativiti', { la: 'Alma Redemptóris Mater · a Nativitate usque ad Purificationem', en: 'Alma Redemptoris Mater · from First Vespers of Christmas until 2 February', de: 'Alma Redemptoris Mater · von der Ersten Vesper von Weihnachten bis zum 2. Februar', fr: 'Alma Redemptoris Mater · des premières Vêpres de Noël au 2 février', es: 'Alma Redemptoris Mater · desde las primeras Vísperas de Navidad hasta el 2 de febrero', pt: 'Alma Redemptoris Mater · das primeiras Vésperas do Natal até 2 de fevereiro' }],
  ['Quadragesimae', { la: 'Ave, Regína cælórum · a Purificatione usque ad Feriam IV Hebdomadæ sanctæ', en: 'Ave Regina caelorum · from Compline of 2 February until Wednesday of Holy Week', de: 'Ave Regina caelorum · von der Komplet des 2. Februar bis zum Mittwoch der Karwoche', fr: 'Ave Regina caelorum · des Complies du 2 février au mercredi saint', es: 'Ave Regina caelorum · desde las Completas del 2 de febrero hasta el Miércoles Santo', pt: 'Ave Regina caelorum · das Completas de 2 de fevereiro até à Quarta-feira Santa' }],
  ['Paschalis', { la: 'Regína cæli · Tempore paschali', en: 'Regina caeli · from Easter until None of the Saturday after Pentecost', de: 'Regina caeli · von Ostern bis zur Non des Samstags nach Pfingsten', fr: 'Regina caeli · de Pâques à None du samedi après la Pentecôte', es: 'Regina caeli · desde Pascua hasta Nona del sábado después de Pentecostés', pt: 'Regina caeli · da Páscoa até Noa do sábado depois do Pentecostes' }],
  ['Postpentecost', { la: 'Salve, Regína · a Sanctissima Trinitate usque ad Adventum', en: 'Salve Regina · from First Vespers of Trinity Sunday until Advent', de: 'Salve Regina · von der Ersten Vesper des Dreifaltigkeitssonntags bis zum Advent', fr: 'Salve Regina · des premières Vêpres de la Trinité jusqu’à l’Avent', es: 'Salve Regina · desde las primeras Vísperas de la Trinidad hasta Adviento', pt: 'Salve Regina · das primeiras Vésperas da Trindade até ao Advento' }],
];
const marian = (part: string) => section((f) => resolve(WWW, 'horas', f, 'Psalterium/Mariaant.txt'), part);
const NAMES: Record<string, Text> = {
  veni: { la: 'Veni, Creátor Spíritus', en: 'Veni Creator', de: 'Veni Creator', fr: 'Veni Creator', es: 'Veni Creator', pt: 'Veni Creator' },
  te: { la: 'Te Deum', en: 'Te Deum', de: 'Te Deum', fr: 'Te Deum', es: 'Te Deum', pt: 'Te Deum' },
  anima: { la: 'Ánima Christi', en: 'Anima Christi', de: 'Anima Christi', fr: 'Anima Christi', es: 'Anima Christi', pt: 'Anima Christi' },
};
Object.assign(PARTS, {
  'hymni': [
    head(NAMES.veni), ...sectionBlocks(section((f) => resolve(WWW, 'horas', f, 'Psalterium/Special/Minor Special.txt'), 'Hymnus Pasc7 Tertia')),
    head(NAMES.te), ...sectionBlocks(prayers('Te Deum')),
    head(NAMES.anima), ...OWN['anima-christi'],
  ],
  'antiphonae': ANTIPHONS.flatMap(([part, name]) => [head(name), ...sectionBlocks(marian(part))]),
  'litaniae': sectionBlocks(section((f) => resolve(WWW, 'horas', f, 'Psalterium/Special/Preces.txt'), 'Litania')),
  'benedictio-mensae': OWN['benedictio-mensae'],
  'itinerarium': OWN.itinerarium,
  'commendatio': OWN.commendatio,
});

const dir = resolve(ROOT, 'web/js/devotions/appendix');
mkdirSync(dir, { recursive: true });
for (const [id, blocks] of Object.entries(PARTS)) {
  writeFileSync(resolve(dir, `${id}.js`), `// Written by scripts/appendix.ts from Divinum Officium's texts (MIT License): ${id}.\nexport default ${JSON.stringify(blocks)};\n`);
  console.log(`web/js/devotions/appendix/${id}.js: ${blocks.length} blocks`);
}
