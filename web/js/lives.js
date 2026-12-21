// "Life of the saint": the day page's button and the pop-up with the lives of the day's saints
// (web/lives/, built by scripts/lives.ts):
//  - the historical lessons of Matins in the Roman, Dominican and Cistercian Breviaries, and the
//    Roman Martyrology (from Divinum Officium's texts);
//  - Alban Butler's Lives of the Saints (January–March and July: the volumes on Project Gutenberg).
// The pop-up chooses the source (a source the saint has no life in is greyed out) and, at the
// bottom, another saint of the day: those of the Sacristan page (the feast, its commemorations,
// the saints canonized after 1960 and the Roman Martyrology of 2004).
import { enWords, lifeKey, sameWord } from './lifekey.js';
import { martyrologySaints, newSaints } from './cumsanctissima.js';
import { shownLangId, state } from './state.js';
import { $, esc } from './util.js';
import { t, uiLang } from './ui.js';

/** The sources, in the order shown. */
const SOURCES = [
  { id: 'roman', label: 'Roman Breviary (Matins)', note: 'The historical lessons of Matins, as given by Divinum Officium.' },
  { id: 'op', label: 'Dominican Breviary (Matins)', note: 'The historical lessons of Matins, as given by Divinum Officium.' },
  { id: 'cist', label: 'Cistercian Breviary (Matins)', note: 'The historical lessons of Matins, as given by Divinum Officium.' },
  { id: 'butler', label: 'Butler’s Lives of the Saints', note: 'Alban Butler, The Lives of the Fathers, Martyrs, and Other Principal Saints (edition of 1895), from Project Gutenberg. Only January to March and July are there.' },
  { id: 'martyrology', label: 'Roman Martyrology', note: 'The Roman Martyrology, as given by Divinum Officium.' },
];
/** The Breviary each version prays: its life is shown first. */
const OWN = { op1962: 'op', c1951: 'cist', cav: 'cist' };

let index = null;
const loadIndex = () => (index ??= fetch('lives/index.json').then((r) => (r.ok ? r.json() : {})).catch(() => { index = null; return {}; }));
let names = null;
const loadNames = () => (names ??= fetch('lives/names.json').then((r) => (r.ok ? r.json() : [])).catch(() => { names = null; return []; }));
const days = new Map();
const loadDay = (md) => {
  if (!days.has(md)) {
    // Only the days that have a file (index.json's "#days"): no request for the others.
    days.set(md, loadIndex().then((idx) => (idx['#days'] && !idx['#days'].split(',').includes(md) ? { ok: false } : fetch(`lives/${md}.json`))).then((r) => (r.ok ? r.json() : []))
      .then((list) => list.map((x, i) => Object.assign(x, { ref: `${md}#${i}` }))) // its place, for the saint's page
      .catch(() => { days.delete(md); return []; }));
  }
  return days.get(md);
};

const has = (o) => !!o && Object.keys(o).length > 0;
/** Whether the saint has a life in this source. */
const available = (saint, id) =>
  !!saint && !saint[id]?.hidden && (id === 'butler' ? !!saint.butler : id === 'martyrology' ? has(saint.martyrology) : !!saint[id] && (has(saint[id].lessons) || has(saint[id].short)));
const hasLife = (saint) => SOURCES.some((s) => available(saint, s.id));
/** The languages a source has the life in. */
const langsOf = (saint, id) =>
  id === 'butler' ? ['en'] : id === 'martyrology' ? Object.keys(saint.martyrology) : [...new Set([...Object.keys(saint[id].lessons), ...Object.keys(saint[id].short)])];

/** The text in the language shown (or its main language), else English, else Latin. */
function pick(obj, latin) {
  if (!obj) return null;
  if (latin) return obj.la ?? null;
  const L = shownLangId();
  return obj[L] ?? obj[L.split('-')[0]] ?? obj.en ?? obj.la ?? null;
}
const isLatin = () => shownLangId().startsWith('la');

/** The saint of the day whose English name is `name` ("Saint Francis Xavier, Jesuit priest…"). */
function byName(saints, name) {
  const words = enWords(name);
  if (!words.length) return null;
  let best = null;
  let bestN = 0;
  for (const s of saints) {
    const theirs = [s.en, s.butler?.title, s.roman?.title.en, s.op?.title.en, s.cist?.title.en].filter(Boolean).flatMap(enWords);
    const has = (w) => theirs.some((y) => sameWord(w, y));
    if (!has(words[0])) continue;
    const n = words.filter(has).length;
    if (n > bestN) [best, bestN] = [s, n];
  }
  // "John the Thaumaturgus" is not "John Damascene": with two names, both must agree.
  return best && (words.length < 2 || bestN >= 2 || enWords(best.en || best.butler?.title || '').length < 2) ? best : null;
}

/** The saint named `name`: among the day's saints, else on another day when only one saint has all of the name's words (two at least). */
async function find(today, name, deep = true) {
  const here = byName(today, name);
  if (here || !deep) return here;
  const words = enWords(name);
  if (words.length < 2) return null;
  const refs = [...new Set((await loadNames()).filter(([w]) => { const theirs = w.split(' '); return words.every((x) => theirs.some((y) => sameWord(x, y))); }).map(([, r]) => r))];
  if (refs.length !== 1) return null;
  const [md, n] = refs[0].split('#');
  return (await loadDay(md))[+n] ?? null;
}

/**
 * The saints of the day, as the pop-up lists them: [{ label, latin, saint }] (`saint` null when
 * there is no life of them). The feast and its commemorations first. With `deep` false, saints
 * of other days are not searched for by name (that needs the list of all names).
 */
export async function daySaints(day, header = day.header, deep = true) {
  const [idx, today] = await Promise.all([loadIndex(), loadDay(day.date.slice(5))]);
  const out = [];
  const seen = new Set();
  const add = (label, latin, saint) => {
    if (saint && seen.has(saint)) return;
    if (saint) seen.add(saint);
    out.push({ label, latin, saint });
  };
  const titles = [header.title, ...header.commemorations, ...(day.ordo?.office?.commemorations ?? []), ...(day.ordo?.mass?.commemorations ?? [])];
  for (const title of [...new Set(titles)]) {
    const ref = idx[lifeKey(title)];
    let saint = null;
    if (ref) {
      const [md, n] = ref.split('#');
      saint = (await loadDay(md))[+n] ?? null;
    }
    if (saint || /(^|\s)(S|Ss|SS|B)\.\s/.test(title)) add(saint?.en || title, !saint?.en, saint);
  }
  // The Sacristan page's saints: canonized after 1960, and the Roman Martyrology (2004).
  const lang = uiLang();
  for (const s of newSaints(day.date)) add(s.name[lang] ?? s.name.en, lang === 'la', await find(today, s.name.en, deep));
  let mart = [];
  try { mart = await martyrologySaints(day.date); } catch { /* offline */ }
  for (const [name] of mart) add(name, false, await find(today, name, deep));
  return out;
}

let seq = 0;
/** The button under the day's title: greyed out when none of the day's saints has a life. */
export async function showLives(day, header) {
  const line = $('lifeline');
  const mine = ++seq;
  line.hidden = false;
  line.innerHTML = `<button type="button" class="lifebtn" id="life-btn" disabled>${esc(t('Life of the saint'))}</button>`;
  // The lives are looked up once the day's text is drawn (they are not needed before the button is pressed).
  await new Promise((go) => (window.requestIdleCallback ?? setTimeout)(go, { timeout: 1500 }));
  if (mine !== seq) return;
  // First without the saints of other days (most days have a life among their own): the whole
  // list is then made only when the button is pressed. Else the search goes on to other days.
  let list = [];
  try { list = await daySaints(day, header, false); } catch { /* offline: the button stays grey */ }
  const quick = list.some((x) => hasLife(x.saint));
  if (!quick) try { list = await daySaints(day, header); } catch { /* offline */ }
  if (mine !== seq) return;
  const btn = $('life-btn');
  // No life of any saint of the day: no button.
  if (!list.some((x) => hasLife(x.saint))) { line.hidden = true; line.innerHTML = ''; return; }
  btn.disabled = false;
  btn.onclick = async () => {
    if (quick) { try { list = await daySaints(day, header); } catch { /* offline: the quick list */ } }
    openLives(list, list.findIndex((x) => hasLife(x.saint)));
  };
}

/** The saint at `ref` ("12-06#0"), or null. */
export async function saintAt(ref) {
  const [md, n] = String(ref).split('#');
  if (!/^\d\d-\d\d$/.test(md)) return null;
  return (await loadDay(md))[+n] ?? null;
}

/** Open the life of one saint (from the saint's page), in the source `src` if given. */
export function openLife(saint, label, src) {
  openLives([{ label, latin: false, saint }], 0, src);
}

let latin = false;
let source = 'roman';
function openLives(list, i, src = '') {
  const dlg = $('life-dialog');
  latin = isLatin();
  source = src;
  // The other saints of the day, at the bottom: only those with a life.
  $('life-other').innerHTML = list.map((x, n) => (hasLife(x.saint)
    ? `<option value="${n}"${x.latin ? ' lang="la"' : ''}>${esc(x.label)}</option>` : '')).join('');
  $('life-other').closest('label, .life-other, div')?.toggleAttribute('hidden', list.filter((x) => hasLife(x.saint)).length < 2);
  $('life-other').value = String(i);
  $('life-other').onchange = () => { source = ''; show(list[+$('life-other').value]); };
  show(list[i]);
  if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
}

/**
 * The Breviaries whose reading is the same as another's are shown once: as the calendar chosen
 * has it (its own Breviary, else the Roman), with the others' translations added.
 */
function merged(saint) {
  if (!saint?.same) return saint;
  const own = OWN[state.version] ?? 'roman';
  const out = { ...saint };
  for (const group of saint.same) {
    const keep = group.includes(own) ? own : group.includes('roman') ? 'roman' : group[0];
    const others = group.filter((id) => id !== keep);
    out[keep] = {
      title: Object.assign({}, ...others.map((id) => saint[id].title), saint[keep].title),
      lessons: Object.assign({}, ...others.map((id) => saint[id].lessons), saint[keep].lessons),
      short: Object.assign({}, ...others.map((id) => saint[id].short), saint[keep].short),
    };
    for (const id of others) out[id] = { hidden: true };
  }
  return out;
}

function show(item) {
  const saint = merged(item.saint);
  if (!available(saint, source)) {
    const own = OWN[state.version] ?? 'roman';
    source = [own, ...SOURCES.map((s) => s.id)].find((id) => available(saint, id));
  }
  // The sources the saint has a life in (the others are not shown); "only in Latin" under it.
  const L = shownLangId();
  $('life-sources').innerHTML = SOURCES.filter((s) => !saint[s.id]?.hidden && available(saint, s.id)).map((s) => {
    const langs = langsOf(saint, s.id);
    const only = isLatin() ? '' : langs.every((l) => l === 'la') ? t('only in Latin')
      : s.id === 'butler' && !L.startsWith('en') ? t('only in English') : '';
    return `<div class="life-src"><button type="button" data-src="${s.id}" aria-pressed="${s.id === source}">${esc(t(s.label))}</button>${only ? `<small>${esc(only)}</small>` : ''}</div>`;
  }).join('');
  $('life-sources').querySelectorAll('[data-src]').forEach((b) => { b.onclick = () => { source = b.dataset.src; show(item); }; });

  const src = SOURCES.find((s) => s.id === source);
  const onlyLatin = langsOf(saint, source).every((l) => l === 'la');
  const useLatin = source !== 'butler' && (latin || onlyLatin);
  const la = useLatin ? ' lang="la"' : '';
  let title;
  let html;
  if (source === 'butler') {
    title = saint.butler.title;
    html = saint.butler.paras.map((p) => `<p>${p}</p>`).join('');
  } else if (source === 'martyrology') {
    title = useLatin ? saint.la || saint.en : saint.en || saint.la;
    html = `<p${la}>${pick(saint.martyrology, useLatin)}</p>`;
  } else {
    const b = saint[source];
    title = (pick(b.title, useLatin) ?? b.title.la).replace(/&amp;/g, '&');
    const lessons = pick(b.lessons, useLatin);
    html = lessons?.length ? lessons.map((p) => `<p${la}>${p}</p>`).join('') : `<p${la}>${pick(b.short, useLatin)}</p>`;
  }
  $('life-title').textContent = title || item.label;
  $('life-title').lang = useLatin ? 'la' : '';
  $('life-body').innerHTML = `${html}<p class="hint">${esc(t(src.note))}</p>`;
  $('life-body').scrollTop = 0;
  // The saint's page (menu → Saints), when not already on it.
  const page = $('life-page');
  page.hidden = !saint.ref || state.page === 'saint';
  page.onclick = () => {
    const dlg = $('life-dialog');
    if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'saint', saint: saint.ref } }));
  };
  // Latin or the language shown (the Breviaries and the Martyrology, when both are there).
  const btn = $('life-lang');
  btn.hidden = isLatin() || source === 'butler' || onlyLatin;
  btn.textContent = latin ? t('Translation') : t('Latin');
  btn.onclick = () => { latin = !latin; show(item); };
}
