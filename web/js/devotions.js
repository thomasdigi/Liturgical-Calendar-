// The devotions' pages (menu → Devotions): Via Petri, the Angelus (or Regina Caeli), the Chaplet
// of Divine Mercy. The prayers in Latin, in the language of the app, or both side by side (the
// switch at the top, remembered). Instructions are always in the language of the app.
// Each devotion can add a reminder to the phone's calendar (web/js/angelus.js makes the file).
import { $, esc, isoToday, store } from './util.js';
import { fmtDate, t, uiLang, UI_LANGS } from './ui.js';
import { adventStart, easter, seasonName } from './wheel.js';
import { renderChant } from './chant.js';
import { downloadIcs, weeklyIcs } from './angelus.js';
import { trackEvent } from './analytics.js';
import { state } from './state.js';

/** The devotions that have their page (the others are still to come). */
export const BUILT = new Set(['via-petri', 'angelus', 'mercy', 'rosary', 'stations', 'appendix', 'ritual', 'rubrics-mass', 'rubrics-office', 'rubrics-op-mass', 'rubrics-monastic', 'rubrics-office-old', 'rite-ambrosian', 'rite-sarum', 'rite-slavonic', 'kalendar-op']);

let mode = store.get('devotionLang', 'both'); // 'la' | 'native' | 'both'
const native = () => uiLang(); // the app's language (en, de, fr, es, pt, or la)

/* ---------- drawing a text ---------- */

/** Lines of a prayer, with ℣. and ℟. in red. */
const lines = (s) => esc(s).split('\n').map((l) => l.replace(/^(℣\.|℟\.)/, '<span class="vr">$1</span>').replace(/✠/g, '<span class="vr">✠</span>')).join('<br>');

/** Ready-made HTML (Divinum Officium's texts, web/js/devotions/appendix/), in the chosen language(s). */
function pairHtml(text, tag = 'div', cls = '') {
  const lang = native();
  const one = (l) => `<${tag} class="${cls}" lang="${l}">${text[l] ?? text.en}</${tag}>`;
  if (mode === 'la' || lang === 'la') return one('la');
  if (mode === 'native' || text.la === text[lang]) return one(mode === 'native' ? lang : 'la');
  return `<div class="dv-pair">${one('la')}${one(lang)}</div>`;
}

/** A text in the chosen language(s): Latin, the app's language, or the two side by side. */
function pair(text, tag = 'div', cls = '') {
  const lang = native();
  const one = (l) => `<${tag} class="${cls}" lang="${l}">${lines(text[l] ?? text.en)}</${tag}>`;
  if (mode === 'la' || lang === 'la') return one('la');
  if (mode === 'native' || text.la === text[lang]) return one(mode === 'native' ? lang : 'la'); // (a Latin name kept in every language: once)
  return `<div class="dv-pair">${one('la')}${one(lang)}</div>`;
}

const pick = (text) => text[native()] ?? text.en;
const fill = (s, vars = {}) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

/* ---------- the blocks of a devotion ---------- */

const BOOKS = {
  Matthew: { la: 'Matthaeus', en: 'Matthew', de: 'Matthäus', fr: 'Matthieu', es: 'Mateo', pt: 'Mateus' },
  Luke: { la: 'Lucas', en: 'Luke', de: 'Lukas', fr: 'Luc', es: 'Lucas', pt: 'Lucas' },
  John: { la: 'Ioannes', en: 'John', de: 'Johannes', fr: 'Jean', es: 'Juan', pt: 'João' },
  'I Peter': { la: 'I Petri', en: '1 Peter', de: '1 Petrus', fr: '1 Pierre', es: '1 Pedro', pt: '1 Pedro' },
  Mark: { la: 'Marcus', en: 'Mark', de: 'Markus', fr: 'Marc', es: 'Marcos', pt: 'Marcos' },
  Psalms: { la: 'Psalmus', en: 'Psalm', de: 'Psalm', fr: 'Psaume', es: 'Salmo', pt: 'Salmo' },
  'Revelation of John': { la: 'Apocalypsis', en: 'Apocalypse', de: 'Offenbarung', fr: 'Apocalypse', es: 'Apocalipsis', pt: 'Apocalipse' },
  Acts: { la: 'Actus Apostolorum', en: 'Acts', de: 'Apostelgeschichte', fr: 'Actes des Apôtres', es: 'Hechos de los Apóstoles', pt: 'Atos dos Apóstolos' },
};
const refText = (r, l) => `${BOOKS[r.book][l] ?? r.book} ${r.ch}${l === 'en' ? ':' : ', '}${r.v1}${r.v2 !== r.v1 ? `–${r.v2}` : ''}`;

function reading(id, R) {
  const r = R.REFS[id];
  const col = (l) => `<div class="dv-reading" lang="${l}"><p class="dv-ref">${esc(refText(r, l))}</p><p>${
    R.READINGS[id][l].map(([v, s]) => `<sup>${v}</sup>${esc(s)}`).join(' ')}</p></div>`;
  const lang = native();
  if (mode === 'la' || lang === 'la') return col('la');
  if (mode === 'native') return col(lang);
  return `<div class="dv-pair">${col('la')}${col(lang)}</div>`;
}

async function blocks(list, T) {
  const R = list.some((b) => b.reading || b.sources) ? await import('./devotions/readings.js') : null;
  return list.map((b) => {
    if (b.h) return pair(b.h, b.small ? 'h3' : 'h2', b.station ? 'dv-station' : '');
    if (b.html) return pairHtml(b.html, 'p', 'dv-prayer');
    if (b.rubric) return `<p class="dv-rubric">${esc(pick(b.rubric))}</p>`;
    if (b.prayer) return pair(b.prayer, 'p', 'dv-prayer');
    if (b.kal) return `<table class="kal-op"><tbody>${kalRows(b.kal, b.month)}</tbody></table>`;
    if (b.reading) return reading(b.reading, R);
    if (b.prayers) return b.prayers.map((k) => { const [name, text] = T.COMMON[k]; return `<details class="dv-fold"><summary>${esc(pick(name))}</summary>${pair(text, 'p', 'dv-prayer')}</details>`; }).join('');
    if (b.sources) {
      const l = native();
      const used = l === 'la' || mode === 'la' ? ['la'] : mode === 'native' ? [l] : ['la', l];
      return `<p class="dv-sources">${esc(t('Scripture'))}: ${used.map((x) => esc(R.SOURCES[x])).join(' · ')}</p>`;
    }
    return '';
  }).join('');
}

/* ---------- the pages ---------- */

/**
 * The Breviary appendix: the list of its parts, or one part (with a button back to the list).
 * The parts are Divinum Officium's texts, prepared by scripts/appendix.ts.
 */
async function appendixPage(T) {
  const part = state.appendix;
  const entry = T.APPENDIX.find(([id]) => id === part);
  $('dv-langs').hidden = !entry || uiLang() === 'la';
  if (!entry) return partList(T.APPENDIX);
  const { default: list } = await import(`./devotions/appendix/${part}.js`);
  return `<p class="feast-back"><button type="button" data-appendix="">‹ ${esc(t('Breviary appendix'))}</button></p>
    ${pair(entry[1], 'h2', 'ap-title')}${await blocks(list, T)}`;
}

/** On a rite's page, a part's button names only the part: add the Mass or Office and the edition. */
const riteLink = (a) => (!current.startsWith('rite-') || a.includes(':') ? a : `${riteState().m}:${riteState().e ?? ''}:${a}`);

const partList = (parts) => `<ul class="votive-list appendix-list">${parts.map(([id, name]) =>
  `<li><button type="button" data-appendix="${id}"><span class="ap-name">${esc(pick(name))}<i lang="la">${esc(name.la)}</i></span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>`;
// A list split into sections: an entry ['§', name] starts a new section with that heading.
function groupedList(parts) {
  if (!parts.some(([id]) => id === '§')) return partList(parts);
  const groups = [];
  for (const x of parts) {
    if (x[0] === '§') groups.push([x[1], []]);
    else (groups.at(-1) ?? groups[groups.push([null, []]) - 1])[1].push(x);
  }
  return `<div class="votive-list">${groups.map(([name, list]) => `${name ? `<h2>${esc(pick(name))}</h2>` : ''}${partList(list)}`).join('')}</div>`;
}

/**
 * Blessings from the Roman Ritual (web/js/devotions/ritual.js): the list, or one blessing.
 * Latin and English only: in another language, the English is shown beside the Latin.
 */
async function ritualPage(T) {
  const { RITUAL } = await import('./devotions/ritual.js');
  const entry = RITUAL.find(([id]) => id === state.appendix);
  $('dv-langs').hidden = !entry || uiLang() === 'la';
  const englishOnly = id !== 'rite-slavonic' && !['en', 'la'].includes(uiLang()) ? `<p class="hint rb-lang">${esc(t('The blessings are translated into English only.'))}</p>` : '';
  if (!entry) return `<p class="hint">${esc(t('From the Roman Ritual (1962). The ✠ marks where the priest makes the sign of the cross.'))}</p>${englishOnly}${partList(RITUAL)}`;
  return `<p class="feast-back"><button type="button" data-appendix="">‹ ${esc(t('Blessings from the Ritual'))}</button></p>${englishOnly}
    ${pair(entry[1], 'h2', 'ap-title')}${await blocks(entry[2], T)}`;
}

/**
 * The Ambrosian rite and the Use of Sarum (the Rite choice at the top): the Mass or the Office,
 * from one of the rite's editions, as a list of parts or one part. state.appendix is
 * 'mode:edition:part' ('' = the Mass of the first edition). The rubrics are in English only.
 */
const riteState = () => { const [m, e, p] = (state.appendix || '').split(':'); return { m: m === 'office' ? 'office' : 'mass', e, p }; };
async function ritePage(id, T) {
  const { RITES } = await import('./rites/index.js');
  const rite = RITES[id.slice(5)];
  const { e, p } = riteState();
  const m = rite[riteState().m].length ? riteState().m : 'mass'; // (the Slavonic rite has no Office here)
  const eds = rite[m];
  const ed = eds.find((x) => x.id === e) ?? eds[0];
  const entry = ed.parts.find(([pid]) => pid === p);
  $('dv-langs').hidden = !entry || uiLang() === 'la';
  const englishOnly = !['en', 'la'].includes(uiLang()) ? `<p class="hint rb-lang">${esc(t('The texts of this rite are translated into English only.'))}</p>` : '';
  const seg = (attr, list, on) => `<div class="seg rite-seg" role="group">${list.map(([v, label]) => `<button type="button" ${attr}="${v}" aria-pressed="${v === on}">${esc(label)}</button>`).join('')}</div>`;
  const rites = [['roman', t('Roman')], ['dominican', t('Dominican')], ['cistercian', t('Cistercian')], ['ambrosian', t('Ambrosian')], ['sarum', 'Sarum'], ['slavonic', t('Slavonic')]];
  const top = `<p class="rite-edition"><label class="select"><span>${esc(t('Rite'))}</span><select data-rite-select>${rites.map(([v, l]) => `<option value="${v}"${v === id.slice(5) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label></p>
    ${rite.office.length ? seg('data-rite-mode', [['mass', t('Mass')], ['office', t('Office')]], m) : ''}
    <p class="rite-edition"><label class="select"><span>${esc(t('Edition'))}</span><select data-edition>${eds.map((x) => `<option value="${x.id}"${x === ed ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</select></label></p>
    <p class="hint">${esc(ed.source)}. ${esc(t('Only part of this rite is here so far.'))}</p>${englishOnly}`;
  if (!entry) return `${top}${groupedList(ed.parts)}`;
  // A long book (the Ambrosian Proper) loads each part only when it is opened.
  const body = typeof entry[2] === 'function' ? await entry[2]().catch(() => [{ rubric: { en: 'This text could not be loaded. Check your connection.' } }]) : entry[2];
  return `<p class="feast-back"><button type="button" data-appendix="${m}:${ed.id}:">‹ ${esc(t(m === 'mass' ? 'Mass' : 'Office'))}</button></p>${englishOnly}
    ${pair(entry[1], 'h2', 'ap-title')}${await blocks(body, T)}`;
}

/**
 * The Dominican calendar before 1955 (menu → Rubrics, in the Dominican rite): the fixed feasts of
 * each month with their ranks as printed (devotions/kalendar-op.js). One month at a time.
 */
const OP_RANKS = [
  ['Totum Duplex I / II classis', 'The greatest feasts, of the first or second class.'],
  ['Totum Duplex', 'A feast of the highest rank below the feasts of class.'],
  ['Duplex', 'A double feast.'],
  ['Semiduplex', 'A semidouble feast.'],
  ['Simplex', 'A simple feast.'],
  ['Novem Lectiones / Tres Lectiones', 'A feast with nine lessons at Matins, or with three.'],
  ['Memoria', 'Commemorated only, in the Office of another feast or day.'],
  ['Vigilia, Octava', 'A vigil, or the octave day of a feast.'],
];
// The rows of one month (MM) of a calendar { MMDD: [[title, rank, note]] }; today's are marked.
function kalRows(K, m) {
  const today = isoToday().slice(5).replace('-', '');
  return Object.keys(K).filter((d) => d.startsWith(m)).sort().map((d) => K[d].map(([title, rank, note], i) =>
    `<tr${d === today ? ' class="kal-today"' : ''}><td class="kal-d">${i ? '' : +d.slice(2)}</td><td><span lang="la"${['Memoria', 'Commem.'].includes(rank) ? ' class="kal-mem"' : ''}>${esc(title)}</span>${note ? `<span class="kal-note">${esc(t(note))}</span>` : ''}</td><td class="kal-r" lang="la">${esc(rank)}</td></tr>`).join('')).join('');
}
async function kalendarPage() {
  $('dv-langs').hidden = true;
  const { KALENDAR_OP_1954: K } = await import('./devotions/kalendar-op.js');
  const today = isoToday();
  const m = /^(0[1-9]|1[0-2])$/.test(state.appendix || '') ? state.appendix : today.slice(5, 7);
  const name = (mm) => fmtDate(`2001-${mm}`, 'month');
  const mm = (n) => String(((n + 11) % 12) + 1).padStart(2, '0');
  const rows = kalRows(K, m);
  return `<p class="hint">${esc(t('The fixed feasts of the Dominican calendar before the changes of 1955: the Missale O.P. of 1939 with the feasts added up to 1954. Easter and the moveable feasts are not shown.'))}</p>
    <p class="rb-nav"><button type="button" data-kal="${mm(+m - 1)}">‹ ${esc(name(mm(+m - 1)))}</button><button type="button" data-kal="${mm(+m + 1)}">${esc(name(mm(+m + 1)))} ›</button></p>
    <h2 class="rb-doc">${esc(name(m))}</h2>
    <table class="kal-op"><tbody>${rows}</tbody></table>
    <details class="kal-key"><summary>${esc(t('The ranks'))}</summary><dl>${OP_RANKS.map(([r, d]) => `<dt lang="la">${esc(r)}</dt><dd>${esc(t(d))}</dd>`).join('')}</dl></details>
    <p class="cnote-foot">${esc(t('List of feasts as transcribed by dominicanrite.com from the Missale O.P. (1939), pp. 14–22, and its supplements; still to be checked against the Missal.'))}</p>`;
}

/**
 * The rubrics (menu → Rubrics): the documents and their chapters, or one chapter (with a button
 * back to the list). Mass: the General Rubrics and those of the Missal; Office: the General
 * Rubrics and those of the Breviary: Divinum Officium's English translation (scripts/rubrics.ts).
 * The Dominican Missal's and the Monastic Breviary's: in Latin, with English headings
 * (scripts/rubrics-latin.ts). Which are offered depends on the version (rubricsFor in state.js).
 */
const RUBRIC_DOCS = {
  'rubrics-mass': ['general', 'missal'], 'rubrics-office': ['general', 'breviary'],
  'rubrics-op-mass': ['op-missal'], 'rubrics-monastic': ['monastic'],
  // Before 1955: in 1954 and 1939, the changes of 1911 with the General Rubrics they change; in 1906 and 1570, those alone.
  get 'rubrics-office-old'() { return ['1954', '1939'].includes(state.version) ? ['breviary-additiones', 'breviary-rubricae'] : ['breviary-rubricae']; },
};
const RUBRIC_NAMES = { 'rubrics-mass': 'Mass rubrics', 'rubrics-office': 'Office rubrics', 'rubrics-op-mass': 'Dominican Mass rubrics', 'rubrics-monastic': 'Monastic Office rubrics', 'rubrics-office-old': 'Office rubrics (before 1955)' };
async function rubricsPage(id) {
  $('dv-langs').hidden = true;
  const docs = await Promise.all(RUBRIC_DOCS[id].map(async (d) => (await import(`./devotions/rubrics/${d}.js`)).default));
  const [docId, chId] = (state.appendix || '').split(':');
  const doc = docs.find((d) => d.id === docId);
  const ch = doc?.chapters.find((c) => c.id === chId);
  const latin = docs.every((d) => d.lang === 'la');
  const englishOnly = !latin && uiLang() !== 'en' ? `<p class="hint rb-lang">${esc(t('The rubrics are given in English, the translation in Divinum Officium.'))}</p>` : '';
  const name = (c) => (c.latin ? `${esc(c.title)}<span class="rb-h-la" lang="la">${esc(c.latin)}</span>` : esc(c.title));
  if (!ch) {
    return `${englishOnly}${docs.map((d) => `<h2 class="rb-doc">${esc(t(d.title))}<i lang="la">${esc(d.latin)}${d.numbers ? ` · ${esc(t('nn. {n}', { n: d.numbers }))}` : ''}</i></h2>
      <ul class="votive-list appendix-list">${d.chapters.map((c) =>
        `<li><button type="button" data-rubric="${d.id}:${c.id}"><span class="ap-name" lang="en">${name(c)}</span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>`).join('')}
      <p class="cnote-foot">${latin ? docs.map((d) => esc(t(d.note))).join(' ')
        : esc(t('The 1960 rubrics (Code of Rubrics), in the English translation of Divinum Officium (from Seasoltz, The New Liturgy, 1966).'))}</p>`;
  }
  const i = doc.chapters.indexOf(ch);
  const nav = (c, label) => (c ? `<button type="button" data-rubric="${doc.id}:${c.id}">${label}</button>` : '<span></span>');
  return `<p class="feast-back"><button type="button" data-rubric="">‹ ${esc(t(RUBRIC_NAMES[id]))}</button></p>
    ${englishOnly}<p class="rb-from">${esc(t(doc.title))}</p>
    <article class="rubrics-text" lang="${doc.lang === 'la' ? 'la' : 'en'}"><h2 lang="en">${name(ch)}</h2>${ch.html}</article>
    <p class="rb-nav">${nav(doc.chapters[i - 1], `‹ ${esc(t('Previous'))}`)}${nav(doc.chapters[i + 1], `${esc(t('Next'))} ›`)}</p>`;
}

/** Eastertide for the Regina Caeli: Easter Sunday to the Saturday after Pentecost. */
function eastertide(today = isoToday()) {
  const e = new Date(`${easter(+today.slice(0, 4))}T00:00:00Z`);
  const end = new Date(e.getTime() + 55 * 864e5).toISOString().slice(0, 10);
  return today >= e.toISOString().slice(0, 10) && today <= end;
}

/** The Marian antiphon of the season: Alma Redemptoris Mater from Advent to the Purification,
 * Ave Regina caelorum to Holy Week, Regina caeli in Eastertide, Salve Regina after Pentecost. */
export function marianSeason(today = isoToday()) {
  const y = +today.slice(0, 4);
  if (eastertide(today)) return 'regina';
  if (today >= adventStart(y) || today <= `${y}-02-02`) return 'alma';
  if (today < easter(y)) return 'ave';
  return 'salve';
}
const ANTIPHON_NAMES = { alma: 'Alma Redemptoris Mater', ave: 'Ave Regina caelorum', regina: 'Regina caeli', salve: 'Salve Regina' };

let chantOn = store.get('angelusChant', 'off') === 'on';
let tone = store.get('chantTone', 'simple');

/** The Angelus, or in Eastertide the Regina Caeli; with the chant of the season's antiphon. */
async function angelusPage(T) {
  const easterNow = eastertide();
  const prayers = easterNow
    ? [{ rubric: T.EASTERTIDE_NOW }, { h: T.ANGELUS_NAMES.regina }, ...T.REGINA_CAELI]
    : [{ h: T.ANGELUS_NAMES.angelus }, ...T.ANGELUS];
  const text = await blocks([{ rubric: T.ANGELUS_RUBRIC }, ...prayers], T);
  const which = marianSeason();
  let chant = '';
  if (chantOn) {
    const { ANTIPHONS } = await import('./devotions/antiphons.js');
    chant = `<div class="dv-chant">
      <div class="seg dv-tones" role="group" aria-label="${esc(t('Chant'))}">
        <button type="button" data-tone="simple" aria-pressed="${tone === 'simple'}">${esc(t('Simple tone'))}</button>
        <button type="button" data-tone="solemn" aria-pressed="${tone === 'solemn'}">${esc(t('Solemn tone'))}</button>
      </div>
      <h2 lang="la">${ANTIPHON_NAMES[which]}</h2>
      ${which === 'regina' ? '' : `<p class="dv-rubric">${esc(t('The Marian antiphon of this season (the Angelus itself is not sung).'))}</p>`}
      <pre class="GABC" lang="la">${esc(ANTIPHONS[which][tone])}</pre>
    </div>`;
  }
  return `<p class="dv-chant-btn"><button type="button" data-chant aria-pressed="${chantOn}">♪ ${esc(t('Chant'))}</button></p>${chant}${chantOn && which === 'regina' ? '' : text}`;
}

/* ---------- the Chaplet and the Rosary: prayer by prayer, on the beads ---------- */

const steps = { mercy: 0, rosary: 0 };
for (const k of Object.keys(steps)) steps[k] = Math.max(0, +store.get(`${k}Step`, '0') || 0);
// Mysteries chosen by hand count for that day only; otherwise today's (by the real date, not the
// day open in the calendar).
const picked = (() => { try { return JSON.parse(store.get('rosarySet', '{}')) || {}; } catch { return {}; } })();
let rosarySet = picked.day === isoToday() ? picked.set : '';

/** The day's mysteries (traditional days; the season for Sundays). */
const todaysSet = (T) => T.mysteriesFor(new Date().getDay(), seasonName(isoToday()));
const setNow = (T) => (rosarySet in T.MYSTERIES ? rosarySet : todaysSet(T));
const stepsOf = (id, T) => (id === 'mercy' ? T.mercySteps() : T.rosarySteps(setNow(T)));

function guidePage(id, T, R) {
  const list = stepsOf(id, T);
  if (steps[id] >= list.length) steps[id] = 0;
  const at = steps[id];
  const s = list[at];
  const [label, vars] = s.label;
  // The beads: each step's beads together (a prayer said ten times lights its ten beads).
  let prevDecade = 0, prevClosing = false;
  const beads = list.map((x, i) => {
    const gap = (x.decade && x.decade !== prevDecade) || (x.closing && !prevClosing) ? ' gap' : '';
    if (x.beads.length) { prevDecade = x.decade ?? prevDecade; prevClosing = !!x.closing; }
    const name = `${fill(pick(x.label[0]), x.label[1])}: ${pick(x.name)}`;
    return x.beads.map((b, k) => `<button type="button" class="bead ${b}${i === at ? ' now' : ''}${i < at ? ' done' : ''}${k === 0 ? gap : ''}" data-step="${i}" aria-label="${esc(name)}"${i === at && k === 0 ? ' aria-current="step"' : ''}></button>`).join('');
  }).join('');
  const last = at === list.length - 1;
  const intro = id === 'mercy' ? T.MERCY_LABELS.intro : T.ROSARY_LABELS.intro;
  const sets = id === 'rosary'
    ? `<div class="seg dv-sets" role="group" aria-label="${esc(t('Mysteries'))}">${Object.entries(T.MYSTERIES).map(([k, v]) =>
      `<button type="button" data-set="${k}" aria-pressed="${k === setNow(T)}">${esc(pick(v.name))}</button>`).join('')}</div>` : '';
  return `<p class="dv-rubric">${esc(pick(intro))}</p>${sets}
    <div class="mercy-card${s.count ? ' many' : ''}" aria-live="polite">
      <p class="mercy-where">${esc(fill(pick(label), vars))}</p>
      ${s.text.la.startsWith(s.name.la) ? '' : pair(s.name, 'h2', 'mercy-name')}
      ${s.note ? `<p class="dv-note">${esc(pick(s.note))}</p>` : ''}
      ${s.fruit ? `<p class="dv-note dv-fruit">${esc(pick(T.ROSARY_LABELS.fruit))}: ${esc(pick(s.fruit))}</p>` : ''}
      ${s.reading && R ? reading(s.reading, R) : ''}
      ${s.count ? `<p class="dv-times"><span class="dv-count">×${s.count}</span> ${esc(fill(pick(T.TIMES), { count: s.count }))}</p>` : ''}
      ${pair(s.text, 'p', 'dv-prayer')}
    </div>
    <div class="mercy-nav">
      <button type="button" id="mercy-back"${at === 0 ? ' disabled' : ''}>‹ ${esc(t('Back'))}</button>
      <button type="button" id="mercy-next" class="primary">${esc(last ? t('Start again') : t('Next'))}${last ? '' : ' ›'}</button>
    </div>
    <div class="mercy-beads" role="group" aria-label="${esc(t('Beads'))}">${beads}</div>`;
}

function goStep(n, T) {
  const list = stepsOf(current, T);
  steps[current] = (n + list.length) % list.length;
  store.set(`${current}Step`, String(steps[current]));
  draw();
  document.querySelector('.mercy-card')?.scrollIntoView({ block: 'nearest' });
}

/* ---------- the reminder (the phone's calendar) ---------- */

const REMINDER_DEFAULT = { mercy: '15:00', 'via-petri': '20:00', rosary: '19:00' };
const DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

function syncReminder(id) {
  const box = $('devotion-reminder');
  box.hidden = !(id in REMINDER_DEFAULT);
  if (box.hidden) return;
  const saved = JSON.parse(store.get(`reminder:${id}`, 'null') ?? 'null') ?? { time: REMINDER_DEFAULT[id], days: DAYS };
  $('dv-time').value = saved.time;
  // Monday to Sunday, named in the language of the app (1 January 2024 was a Monday).
  const fmt = new Intl.DateTimeFormat(UI_LANGS.find((l) => l.id === uiLang())?.locale ?? 'en-US', { weekday: 'short', timeZone: 'UTC' });
  $('dv-days').innerHTML = `<legend>${esc(t('Days'))}</legend>${DAYS.map((d, i) =>
    `<label class="check day"><input type="checkbox" value="${d}"${saved.days.includes(d) ? ' checked' : ''}> ${esc(fmt.format(new Date(Date.UTC(2024, 0, 1 + i))))}</label>`).join('')}`;
}

export function initDevotions() {
  for (const b of document.querySelectorAll('#dv-langs button')) {
    b.onclick = () => { mode = b.dataset.dvlang; store.set('devotionLang', mode); draw(); };
  }
  $('dv-add').onclick = () => {
    const id = current;
    const time = $('dv-time').value || REMINDER_DEFAULT[id];
    const days = [...document.querySelectorAll('#dv-days input:checked')].map((i) => i.value);
    if (!days.length) return;
    store.set(`reminder:${id}`, JSON.stringify({ time, days }));
    const title = id === 'mercy' ? t('Divine Mercy') : id === 'rosary' ? t('Rosary') : 'Via Petri';
    trackEvent(`feature/reminder/${id}`);
    downloadIcs(weeklyIcs({ id, title, note: title, time, days }), `${id}.ics`);
  };
  $('devotion-body').addEventListener('click', (e) => {
    const T = texts;
    if (!T) return;
    const bead = e.target.closest('.bead');
    if (bead) return goStep(+bead.dataset.step, T);
    if (e.target.closest('#mercy-next')) return goStep(steps[current] + 1, T);
    if (e.target.closest('#mercy-back')) return goStep(steps[current] - 1, T);
    if (e.target.closest('[data-chant]')) { chantOn = !chantOn; store.set('angelusChant', chantOn ? 'on' : 'off'); if (chantOn) trackEvent('feature/angelus-chant'); return draw(); }
    const toneBtn = e.target.closest('[data-tone]');
    if (toneBtn) { tone = toneBtn.dataset.tone; store.set('chantTone', tone); return draw(); }
    const ap = e.target.closest('[data-appendix]');
    if (ap) { window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'devotion', devotion: current === 'ritual' || current.startsWith('rite-') ? current : 'appendix', appendix: riteLink(ap.dataset.appendix) } })); return; }
    const rm = e.target.closest('[data-rite-mode]');
    if (rm) { window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'devotion', devotion: current, appendix: `${rm.dataset.riteMode}::` } })); return; }
    const kal = e.target.closest('[data-kal]');
    if (kal) { window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'devotion', devotion: current, appendix: kal.dataset.kal } })); return; }
    const rb = e.target.closest('[data-rubric]');
    if (rb) { window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'devotion', devotion: current, appendix: rb.dataset.rubric } })); window.scrollTo(0, 0); return; }
    const set = e.target.closest('[data-set]');
    if (set) { rosarySet = set.dataset.set === todaysSet(T) ? '' : set.dataset.set; store.set('rosarySet', JSON.stringify({ set: rosarySet, day: isoToday() })); draw(); }
  });
  $('devotion-body').addEventListener('change', (e) => {
    if (e.target.matches('[data-rite-select]')) {
      const r = e.target.value;
      if (!['ambrosian', 'sarum', 'slavonic'].includes(r)) { window.dispatchEvent(new CustomEvent('open-rite', { detail: r })); return; }
      window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'devotion', devotion: `rite-${r}`, appendix: `${riteState().m}::` } }));
      return;
    }
    if (!e.target.matches('[data-edition]')) return;
    window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'devotion', devotion: current, appendix: `${riteState().m}:${e.target.value}:` } }));
  });
  document.addEventListener('keydown', (e) => {
    if (!(current in steps) || $('devotion').hidden || e.target.closest('input, select, textarea')) return;
    if (e.key === 'ArrowRight') goStep(steps[current] + 1, texts);
    if (e.key === 'ArrowLeft') goStep(steps[current] - 1, texts);
  });
}

let current = '';
let texts = null;
let drawSeq = 0;

/** Draw the devotion `id` (or, for one not built yet, say so). */
export async function renderDevotionBody(id) {
  current = id;
  return draw();
}

async function draw() {
  const id = current;
  const seq = ++drawSeq;
  const built = BUILT.has(id);
  $('dv-langs').hidden = !built || uiLang() === 'la';
  syncReminder(id);
  const body = $('devotion-body');
  if (!built) { body.innerHTML = ''; return; }
  const nat = UI_LANGS.find((l) => l.id === uiLang());
  $('dv-native').textContent = nat?.label ?? 'English';
  $('dv-native').lang = nat?.id ?? 'en';
  for (const b of document.querySelectorAll('#dv-langs button')) b.setAttribute('aria-pressed', String(b.dataset.dvlang === mode));
  texts ??= await import('./devotions/texts.js');
  const T = texts;
  const html = id === 'via-petri' ? await blocks(T.VIA_PETRI, T) : id === 'angelus' ? await angelusPage(T)
    : id === 'stations' ? await blocks(T.STATIONS_OF_THE_CROSS, T) : id === 'appendix' ? await appendixPage(T) : id === 'ritual' ? await ritualPage(T) : id.startsWith('rubrics') ? await rubricsPage(id) : id.startsWith('rite-') ? await ritePage(id, T) : id === 'kalendar-op' ? await kalendarPage() : guidePage(id, T, id === 'rosary' ? await import('./devotions/readings.js') : null);
  if (seq !== drawSeq) return;
  body.innerHTML = html;
  body.dataset.devotion = id;
  body.classList.toggle('both', mode === 'both' && uiLang() !== 'la');
  if (body.querySelector('.GABC')) await renderChant(body);
}
