// Printable booklets: the booklet builder (Settings → Print → "Booklet builder", or the menu).
// Choose the days, the texts, the languages and their layout, the paper size and the text size;
// a live preview shows the booklet on pages of that paper; "Print" opens the print dialog
// ("Save as PDF" there makes a PDF). The days are laid out like the e-book's chapters (web/js/epub.js).
// The pages are made here, not by the browser (paginate): each day starts a page, a heading stays
// with what follows it, and a long text breaks between its lines, so the preview shows exactly the
// pages that are printed.
import { dayChapter, ordinaryChapter, rangeDates } from './epub.js';
import { comboLabel, config, fullAvailable, inRange, lang, shownDisplay, shownLangId, slavonicOn, state, versionHasMass } from './state.js';
import { $, esc, shift, store } from './util.js';
import { fmtDate, t } from './ui.js';
import { trackEvent } from './analytics.js';

/** The coming Sunday (today, if it's Sunday). */
const comingSunday = (date) => shift(date, (7 - new Date(`${date}T12:00:00Z`).getUTCDay()) % 7);

/** Paper sizes (width × height, mm) and their margins. */
export const PAPERS = {
  A4: { label: 'A4', w: 210, h: 297, m: 16 },
  letter: { label: 'US Letter', w: 215.9, h: 279.4, m: 16 },
  legal: { label: 'US Legal', w: 215.9, h: 355.6, m: 16 },
  A5: { label: 'A5 (half of A4)', w: 148, h: 210, m: 11 },
  'half-letter': { label: 'Half letter', w: 139.7, h: 215.9, m: 11 },
};
const SIZES = { small: 9.5, normal: 11, large: 13 }; // pt

/** The booklet's look, the same on paper and in the preview (everything inside .bk). */
const BOOK_CSS = `
.bk { color: #000; font: var(--bk-size, 11pt)/1.45 "Alegreya", "EB Garamond", Georgia, serif; }
.bk .bk-cover { text-align: center; padding-top: 30%; }
.bk .bk-cover .cross { color: #a31d16; font-size: 20pt; margin: 0 0 8pt; }
.bk .bk-cover h1 { font-size: 2em; margin: 0 0 10pt; }
.bk .bk-cover p { margin: 4pt 0; }
.bk .bk-small { font-size: .8em; color: #555; margin-top: 30pt !important; }
.bk .bk-flow { display: flow-root; }
.bk .bk-flow > :first-child { margin-top: 0; }
.bk h1 { font-size: 1.35em; text-align: center; margin: 0 0 2pt; }
.bk .feast { text-align: center; font-weight: 700; font-size: 1.15em; margin: 0; }
.bk .rank, .bk .com { text-align: center; color: #444; margin: 2pt 0; font-size: .9em; }
.bk h2 { font-size: 1.15em; color: #8b1a14; border-bottom: .6pt solid #999; margin: 14pt 0 4pt; break-after: avoid; }
.bk h2 .vnh { font-size: .8em; font-weight: normal; font-style: italic; color: #555; margin-left: 8pt; }
.bk .orn { text-align: center; color: #a31d16; margin: 2pt 0 6pt; }
.bk h3 { font: 600 .78em sans-serif; text-transform: uppercase; letter-spacing: .06em; color: #8b1a14; margin: 9pt 0 3pt; break-after: avoid; }
.bk h3 .vnh { color: #666; }
.bk .la { margin: 0 0 3pt; }
.bk .vn { margin: 0 0 7pt; padding-left: 7pt; border-left: 1.5pt solid #ccc; color: #222; }
.bk.side .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12pt; margin: 0 0 6pt; align-items: start; }
.bk.side .pair .la, .bk.side .pair .vn { margin: 0; padding: 0; border: 0; }
.bk .rubric { color: #a31d16; font-style: italic; }
.bk .rubric.cross { font-style: normal; }
.bk.no-rubrics .rubric.instr { display: none; }
.bk .initial { color: #a31d16; font-size: 1.35em; font-weight: 700; }
.bk .verse, .bk .small { color: #a31d16; font-size: .75em; }
.bk .verse { vertical-align: .15em; margin-right: 2px; font-family: inherit; }
.bk .note { color: #555; font-size: .85em; font-style: italic; margin: 0 0 4pt; }
.bk .marker { font-weight: 700; color: #8b1a14; }
.bk .GABC, .bk .GCHANT, .bk button { display: none; }
`;

/** A sheet of paper: the margins inside it, the page number at its foot. Exactly the paper's height
 * less a hair, so that the printer never spills a sheet onto a second page. */
const sheetCss = (p) => `
.bk-sheet { box-sizing: border-box; position: relative; width: ${p.w}mm; height: ${p.h - 0.5}mm; padding: ${p.m}mm; overflow: hidden; background: #fff; }
.bk-sheet > .bk { height: 100%; }
.bk-num { position: absolute; left: 0; right: 0; bottom: ${p.m / 2.4}mm; text-align: center; font: 9pt "Alegreya", Georgia, serif; color: #555; }
`;

/** The elements that belong with what follows them: they are never left at the foot of a page. */
const KEEP = 'h1, h2, h3, .feast, .rank, .com, .orn, .marker';

/**
 * The pieces of a text (.la or .vn) a page may end after: each line (up to its line break), and in
 * a long paragraph each sentence (its text is split there, which changes nothing on the page).
 */
function lines(el) {
  const ends = new WeakSet();
  for (const n of [...el.childNodes]) {
    if (n.nodeType !== 3) continue;
    let cur = n;
    for (;;) {
      const m = /[.;:?!][»”’)]?\s+(?=\S)/g;
      m.lastIndex = 60;
      const hit = cur.length > 120 && m.exec(cur.data);
      if (!hit || cur.length - m.lastIndex < 40) break;
      const next = cur.splitText(m.lastIndex);
      ends.add(cur);
      cur = next;
    }
  }
  const out = [[]];
  for (const n of [...el.childNodes]) {
    out.at(-1).push(n);
    if (/^(BR|P|DIV)$/.test(n.nodeName) || (ends.has(n) && n.nextSibling?.nodeName !== 'BR')) out.push([]);
  }
  return out.filter((l) => l.some((n) => n.nodeName !== 'BR' && (n.nodeType !== 3 || n.textContent.trim())));
}

/**
 * Cut a text that runs off the page between two of its lines: what fits stays, the rest is
 * returned (a copy of the element holding the lines that didn't fit), or null if it can't be cut
 * with at least two lines on each side. Side by side, the Latin and the translation are cut
 * separately, so each column fills the page.
 */
function cut(el, fits) {
  const cols = el.classList.contains('pair') ? [...el.children] : [el];
  if (!cols.length || !cols.every((c) => c.matches('.la, .vn'))) return null;
  const all = cols.map(lines);
  const keep = all.map((l) => l.length);
  const rests = cols.map((c) => c.cloneNode(false));
  const move = (i) => { keep[i]--; rests[i].prepend(...all[i][keep[i]]); };
  const undo = () => { cols.forEach((c, i) => c.append(...rests[i].childNodes)); };
  while (!fits()) {
    // From the taller column (it decides the height); no column is left with fewer than two lines.
    const order = cols.length > 1 && cols[1].offsetHeight > cols[0].offsetHeight ? [1, 0] : [...cols.keys()];
    const i = order.find((j) => keep[j] > 2);
    if (i === undefined) { undo(); return null; }
    move(i);
  }
  // No line left alone at the top of the next page.
  for (const i of cols.keys()) {
    if (keep[i] < all[i].length && all[i].length - keep[i] < 2) {
      if (keep[i] <= 2) { undo(); return null; }
      move(i);
    }
  }
  if (rests.every((r) => !r.childNodes.length)) return null;
  if (cols.length === 1) return rests[0];
  const rest = el.cloneNode(false);
  rest.append(...rests);
  return rest;
}

/**
 * Lay the booklet out on pages of the paper (in the document D, as children of `into`):
 * the cover on a page of its own, each day starting a new page.
 */
export function paginate(D, into, html, o) {
  const src = D.createElement('div');
  src.innerHTML = html;
  const blocks = [];
  for (const el of [...src.children]) {
    if (el.classList.contains('bk-cover')) { blocks.push({ el, newPage: true, cover: true }); continue; }
    let first = true;
    const walk = (parent) => {
      for (const c of [...parent.children]) {
        if (c.tagName === 'SECTION') walk(c);
        else { blocks.push({ el: c, newPage: first }); first = false; }
      }
    };
    walk(el);
  }
  const sheets = [];
  let flow;
  const newSheet = (cover) => {
    const sheet = D.createElement('div');
    sheet.className = 'bk-sheet';
    sheet.innerHTML = `<div class="${classes(o)}" style="--bk-size:${SIZES[o.size] ?? 11}pt"><div class="bk-flow"></div></div>`;
    into.append(sheet);
    sheets.push({ sheet, cover });
    flow = sheet.querySelector('.bk-flow');
  };
  let room = 0;
  const fits = () => flow.offsetHeight <= room + 0.5;
  for (const b of blocks) {
    if (!flow || (b.newPage && flow.childElementCount)) newSheet(b.cover);
    if (!room) room = flow.parentElement.clientHeight;
    let el = b.el;
    let moved = false;
    for (;;) {
      flow.append(el);
      if (fits()) break;
      const rest = cut(el, fits);
      if (rest) { newSheet(); el = rest; continue; }
      // It can't be cut here. At the top of a page already: it stays (clipped, if taller than a page).
      if (moved || flow.childElementCount === 1) break;
      el.remove();
      // To the next page, with the headings above it (unless they are all this page has).
      const carry = [];
      for (let last = flow.lastElementChild; last?.matches(KEEP) && carry.length + 1 < flow.childElementCount; last = last.previousElementSibling) carry.unshift(last);
      newSheet();
      flow.append(...carry);
      moved = true;
    }
  }
  // Page numbers (not on the cover).
  let n = 0;
  for (const { sheet, cover } of sheets) {
    if (cover) continue;
    const num = D.createElement('div');
    num.className = 'bk-num';
    num.textContent = String(++n);
    sheet.append(num);
  }
  return sheets.length;
}

/** The fonts of the booklet, loaded before the pages are measured. */
async function fontsReady(D) {
  try {
    await Promise.all(['400', '700', 'italic 400', 'italic 700'].map((w) => D.fonts.load(`${w} 11pt Alegreya`, 'Dóminus')));
    await D.fonts.ready;
  } catch { /* measured with the fallback font */ }
}

/** A document for laying out the pages (the preview's, or a hidden one for printing). */
function frameDoc(o, extra = '') {
  const p = PAPERS[o.paper] ?? PAPERS.A4;
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${new URL('fonts/fonts.css', document.baseURI).href}"><style>
    ${BOOK_CSS} ${sheetCss(p)} ${extra}
  </style></head><body></body></html>`;
}
const loadFrame = (frame, html) => new Promise((res) => { frame.onload = () => res(frame.contentDocument); frame.srcdoc = html; });

/** The Sunday whose full Mass gives the Ordinary: one after Pentecost (with the Gloria, the Creed
 * and the Preface of the Trinity), the first in September, in a year the site has; else the coming Sunday. */
function ordinaryDate() {
  const y = +state.date.slice(0, 4);
  for (const year of [y, y + 1, y - 1]) {
    const d = comingSunday(`${year}-09-01`);
    if (inRange(d)) return d;
  }
  return comingSunday(state.date);
}

/** The days a choice covers. */
function datesFor(o) {
  if (o.contents === 'ordinary') return [ordinaryDate()];
  if (o.days === 'sunday') return [comingSunday(state.date)].filter((d) => inRange(d));
  if (o.days === 'day') return [state.date].filter((d) => inRange(d));
  if (o.days === 'custom' && o.from && o.to && o.from <= o.to) {
    const out = [];
    for (let d = o.from; d <= o.to && out.length < 31; d = shift(d, 1)) if (inRange(d)) out.push(d);
    return out;
  }
  return rangeDates('week');
}

const dayCache = new Map();
async function chapter(date, n, opts) {
  opts = { ...opts, slavonic: slavonicOn() };
  const key = JSON.stringify([state.calendar, state.version, date, opts, opts.slavonic && state.slvMode]);
  if (!dayCache.has(key)) dayCache.set(key, dayChapter(date, n, opts).catch((e) => { dayCache.delete(key); throw e; }));
  return dayCache.get(key);
}

/** The booklet's HTML (inside a .bk element) for these options. */
export async function bookletHtml(o, onProgress = () => {}) {
  const dates = datesFor(o);
  if (!dates.length) throw new Error(t('No dates on this site for that range.'));
  const langId = shownLangId();
  const days = [];
  const ordinary = o.contents === 'ordinary';
  const hours = o.contents !== 'mass' && Array.isArray(o.hours) ? o.hours : undefined;
  if (hours && !hours.length) throw new Error(t('Choose at least one Hour.'));
  for (const [i, date] of dates.entries()) {
    try {
      days.push({ date, ...(ordinary ? await ordinaryChapter(date, { langId, display: o.display })
        : await chapter(date, i + 1, { langId, contents: o.contents, display: o.display, hours })) });
    } catch { /* not on the site */ }
    onProgress(i + 1, dates.length);
  }
  if (!days.length) throw new Error(t('None of these days could be loaded (are you offline?).'));
  const span = dates.length === 1 ? fmtDate(dates[0], 'long') : t('{from} to {to}', { from: fmtDate(dates[0], 'medium'), to: fmtDate(dates.at(-1), 'medium') });
  const whatTitle = t(ordinary ? 'The Ordinary of the Mass' : o.contents === 'mass' ? 'The Mass' : o.contents === 'office' ? 'The Divine Office' : 'The Mass and Divine Office');
  const langs = langNames()[o.display];
  const cover = o.cover ? `<div class="bk-cover"><p class="cross">✠</p><h1>${esc(whatTitle)}</h1>${ordinary ? '' : `<p>${esc(span)}</p>`}
      <p>${esc(comboLabel(state.calendar, state.version))} · ${esc(langs)}</p>
      <p class="bk-small">${t('Texts from Divinum Officium (MIT License).')}</p></div>` : '';
  const doc = new DOMParser().parseFromString(`<div>${cover}${days.map((d) => `<article class="bk-day">${d.html}</article>`).join('')}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  // Crosses upright, as on screen; longer rubrics marked as instructions (they can be left out).
  root.querySelectorAll('.rubric').forEach((r) => {
    if (/^\s*(✠|✙︎?|\+|‡|†)\s*$/.test(r.textContent)) r.classList.add('cross');
    else if (r.classList.contains('small') || r.textContent.trim().length > 14) r.classList.add('instr');
  });
  // Side by side: each Latin paragraph beside its translation.
  if (o.display === 'both' && o.layout === 'side') {
    root.querySelectorAll('.la + .vn').forEach((vn) => {
      const la = vn.previousElementSibling;
      const pair = doc.createElement('div');
      pair.className = 'pair';
      la.before(pair);
      pair.append(la, vn);
    });
  }
  return { html: root.innerHTML, days: days.length };
}

const classes = (o) => ['bk', o.display === 'both' && o.layout === 'side' ? 'side' : '', o.rubrics ? '' : 'no-rubrics'].filter(Boolean).join(' ');
const pageCss = (o) => {
  const p = PAPERS[o.paper] ?? PAPERS.A4;
  return `@page { size: ${p.w}mm ${p.h}mm; margin: 0; }`;
};

/** Print: the pages are laid out (in a hidden frame), go into the page (hidden on screen), then the print dialog opens. */
export async function printBookletWith(o, onProgress) {
  const { html, days } = await bookletHtml(o, onProgress);
  const p = PAPERS[o.paper] ?? PAPERS.A4;
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = `position: fixed; left: -20000px; top: 0; width: ${p.w * MM + 40}px; height: 400px; border: 0;`;
  document.body.append(frame);
  let pages;
  try {
    const D = await loadFrame(frame, frameDoc(o));
    await fontsReady(D);
    paginate(D, D.body, html, o);
    pages = D.body.innerHTML;
  } finally {
    frame.remove();
  }
  let el = $('booklet-print');
  if (!el) {
    el = document.createElement('div');
    el.id = 'booklet-print';
    document.body.append(el);
  }
  el.innerHTML = pages;
  let style = $('booklet-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'booklet-style';
    document.head.append(style);
  }
  style.textContent = `@media print { ${BOOK_CSS} ${sheetCss(p)} ${pageCss(o)} .bk-sheet { break-after: page; } .bk-sheet:last-child { break-after: auto; } }`;
  document.body.classList.add('printing-booklet');
  const done = () => { document.body.classList.remove('printing-booklet'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 150);
  return days;
}

/** The old Settings → Print choices (the coming Sunday, or a week): the builder's defaults otherwise. */
export function printBooklet({ what, contents }, onProgress = () => {}) {
  const o = { ...readOptions(), days: what === 'sunday' ? 'sunday' : 'week', contents };
  if (slavonicOn()) o.display = shownDisplay(); // in Slavonic: the languages on screen
  return printBookletWith(o, onProgress);
}

/** The names of the Languages choices: in Slavonic the first column is the Slavonic, the second the Latin or the language chosen. */
function langNames() {
  const L = lang(shownLangId()).label;
  if (!slavonicOn()) return { latin: t('Latin'), vernacular: L, both: t('Latin and {lang}', { lang: L }) };
  const second = state.slvMode === 'latin';
  return { latin: t('Slavonic'), vernacular: second ? t('Latin') : L, both: second ? t('Slavonic and Latin') : t('Slavonic and {language}', { language: L }) };
}

// ---------- the builder ----------
const DEFAULTS = { days: 'sunday', from: '', to: '', contents: 'mass', display: 'both', layout: 'side', paper: 'A4', size: 'normal', cover: true, rubrics: true, hours: null };
function readOptions() {
  let saved = {};
  try { saved = JSON.parse(store.get('bookletOptions', '{}')) || {}; } catch { saved = {}; }
  return { ...DEFAULTS, ...saved, from: '', to: '' };
}
function formOptions() {
  return {
    days: $('bkb-days').value, from: $('bkb-from').value, to: $('bkb-to').value,
    contents: $('bkb-contents').value, display: $('bkb-display').value, layout: $('bkb-layout').value,
    paper: $('bkb-paper').value, size: $('bkb-size').value, cover: $('bkb-cover').checked, rubrics: $('bkb-rubrics').checked,
    hours: [...$('bkb-hours').querySelectorAll('input:checked')].map((i) => i.value),
  };
}
/** The Hours to choose from: a box for each, all ticked unless the reader chose fewer before. */
function fillHours(chosen) {
  $('bkb-hours-list').innerHTML = config.hours.map((h) => `<label class="bkb-check"><input type="checkbox" value="${h.id}"${!chosen || chosen.includes(h.id) ? ' checked' : ''}> <span>${esc(t(h.label))}</span></label>`).join('');
}
function fillForm(o) {
  for (const k of ['days', 'contents', 'display', 'layout', 'paper', 'size']) $(`bkb-${k}`).value = o[k];
  fillHours(o.hours);
  $('bkb-cover').checked = o.cover;
  $('bkb-rubrics').checked = o.rubrics;
  $('bkb-from').value = o.from || state.date;
  $('bkb-to').value = o.to || shift(state.date, 6);
}

const MM = 96 / 25.4; // CSS pixels in a millimetre
let previewSeq = 0;
let timer = 0;
/** Draw the preview: the booklet on sheets of the chosen paper, scaled to fit. */
async function preview() {
  const mine = ++previewSeq;
  const o = formOptions();
  $('bkb-range').hidden = o.days !== 'custom' || o.contents === 'ordinary';
  $('bkb-days-field').hidden = o.contents === 'ordinary';
  $('bkb-hours').hidden = o.contents !== 'office' && o.contents !== 'both';
  $('bkb-layout-field').hidden = o.display !== 'both';
  const { days, from, to, ...keep } = o;
  store.set('bookletOptions', JSON.stringify({ ...keep, days: days === 'custom' ? 'week' : days }));
  $('bkb-status').textContent = t('Gathering the texts…');
  let built;
  try {
    built = await bookletHtml(o, (done, total) => { if (mine === previewSeq) $('bkb-status').textContent = t('Gathering the texts: day {done} of {total}…', { done, total }); });
  } catch (e) {
    if (mine !== previewSeq) return;
    $('bkb-status').textContent = e.message;
    $('bkb-frame').srcdoc = '';
    return;
  }
  if (mine !== previewSeq) return;
  const p = PAPERS[o.paper] ?? PAPERS.A4;
  const W = p.w * MM;
  $('bkb-status').textContent = t('Laying out the pages…');
  const frame = $('bkb-frame');
  frame.style.width = `${W + 32}px`;
  const D = await loadFrame(frame, frameDoc(o, `html { background: #e9e6e0; } body { margin: 0; padding: 16px; }
    .bk-sheet { margin: 0 auto 16px; box-shadow: 0 1px 6px rgb(0 0 0 / .25); }`));
  if (mine !== previewSeq) return;
  await fontsReady(D);
  if (mine !== previewSeq) return;
  const pages = paginate(D, D.body, built.html, o);
  frame.style.height = `${D.documentElement.scrollHeight}px`;
  fit();
  $('bkb-status').textContent = '';
  const vars = { paper: t(p.label), n: pages, days: built.days };
  $('bkb-pinfo').textContent = pages === 1 ? t('{paper} · 1 page · 1 day', vars)
    : built.days === 1 ? t('{paper} · {n} pages · 1 day', vars) : t('{paper} · {n} pages · {days} days', vars);
}
/** Scale the preview to the width of its pane. */
function fit() {
  const frame = $('bkb-frame');
  const wrap = $('bkb-pwrap');
  const W = parseFloat(frame.style.width) || 1;
  const s = Math.min(1, (wrap.clientWidth - 8) / W);
  frame.style.transform = `scale(${s})`;
  frame.style.transformOrigin = 'top left';
  wrap.style.height = `${(parseFloat(frame.style.height) || 0) * s}px`;
}
const schedule = () => { clearTimeout(timer); timer = setTimeout(preview, 250); };

export function openBookletBuilder() {
  const dlg = $('booklet-dialog');
  fillForm(readOptions());
  for (const [k, v] of Object.entries(langNames())) $('bkb-display').querySelector(`[value="${k}"]`).textContent = v;
  // First the question: the Mass, the Office or the Ordinary? (The Texts choice can change it afterwards.)
  // The reader's last answer comes first.
  $('bkb-ask').hidden = false;
  $('bkb-body').hidden = true;
  const ask = $('bkb-ask-btns');
  const last = ask.querySelector(`[data-contents="${store.get('bookletFirst', 'mass')}"]`);
  if (last) ask.prepend(last);
  ask.querySelector('[data-contents="mass"]').disabled = !versionHasMass();
  ask.querySelector('[data-contents="ordinary"]').disabled = !versionHasMass() || !fullAvailable();
  $('bkb-contents').querySelector('[value="ordinary"]').disabled = !versionHasMass() || !fullAvailable();
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  trackEvent('feature/booklet-builder');
}

export function initBookletBuilder() {
  const dlg = $('booklet-dialog');
  if (!dlg) return;
  const close = () => (dlg.close ? dlg.close() : dlg.removeAttribute('open'));
  $('bkb-close').onclick = close;
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  $('bkb-ask').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-contents]');
    if (!btn) return;
    $('bkb-contents').value = btn.dataset.contents;
    store.set('bookletFirst', btn.dataset.contents);
    $('bkb-ask').hidden = true;
    $('bkb-body').hidden = false;
    preview();
  });
  $('bkb-form').addEventListener('input', schedule);
  $('bkb-form').addEventListener('change', schedule);
  $('bkb-form').addEventListener('submit', (e) => e.preventDefault());
  window.addEventListener('resize', () => { if (dlg.open) fit(); });
  $('bkb-print').onclick = async () => {
    const o = formOptions();
    $('bkb-print').disabled = true;
    try {
      trackEvent(`print/booklet-builder-${o.paper}`);
      close();
      await printBookletWith(o);
    } catch (e) {
      if (dlg.showModal) dlg.showModal();
      $('bkb-status').textContent = e.message;
    } finally {
      $('bkb-print').disabled = false;
    }
  };
}
