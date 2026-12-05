// Printable booklets: the booklet builder (Settings → Print → "Booklet builder", or the menu).
// Choose the days, the texts, the languages and their layout, the paper size and the text size;
// a live preview shows the booklet on pages of that paper; "Print" opens the print dialog
// ("Save as PDF" there makes a PDF). The days are laid out like the e-book's chapters (web/js/epub.js).
import { dayChapter, rangeDates } from './epub.js';
import { comboLabel, inRange, lang, shownLangId, state } from './state.js';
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
.bk .bk-cover { text-align: center; padding-top: 30%; break-after: page; }
.bk .bk-cover .cross { color: #a31d16; font-size: 20pt; margin: 0 0 8pt; }
.bk .bk-cover h1 { font-size: 2em; margin: 0 0 10pt; }
.bk .bk-cover p { margin: 4pt 0; }
.bk .bk-small { font-size: .8em; color: #555; margin-top: 30pt !important; }
.bk .bk-day { break-before: page; }
.bk .bk-day:first-child, .bk .bk-cover + .bk-day { break-before: auto; }
.bk .bk-cover + .bk-day { break-before: page; }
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
.bk.side .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12pt; margin: 0 0 6pt; break-inside: auto; }
.bk.side .pair .la, .bk.side .pair .vn { margin: 0; padding: 0; border: 0; }
.bk .rubric { color: #a31d16; font-style: italic; }
.bk .rubric.cross { font-style: normal; }
.bk.no-rubrics .rubric.instr { display: none; }
.bk .initial { color: #a31d16; font-size: 1.35em; font-weight: 700; }
.bk .verse, .bk .small { color: #a31d16; font-size: .75em; }
.bk .note { color: #555; font-size: .85em; font-style: italic; }
.bk .marker { font-weight: 700; color: #8b1a14; }
.bk .GABC, .bk .GCHANT, .bk button { display: none; }
`;

/** The days a choice covers. */
function datesFor(o) {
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
  const key = JSON.stringify([state.calendar, state.version, date, opts]);
  if (!dayCache.has(key)) dayCache.set(key, dayChapter(date, n, opts).catch((e) => { dayCache.delete(key); throw e; }));
  return dayCache.get(key);
}

/** The booklet's HTML (inside a .bk element) for these options. */
export async function bookletHtml(o, onProgress = () => {}) {
  const dates = datesFor(o);
  if (!dates.length) throw new Error(t('No dates on this site for that range.'));
  const langId = shownLangId();
  const days = [];
  for (const [i, date] of dates.entries()) {
    try { days.push({ date, ...(await chapter(date, i + 1, { langId, contents: o.contents, display: o.display })) }); } catch { /* not on the site */ }
    onProgress(i + 1, dates.length);
  }
  if (!days.length) throw new Error(t('None of these days could be loaded (are you offline?).'));
  const span = dates.length === 1 ? fmtDate(dates[0], 'long') : t('{from} to {to}', { from: fmtDate(dates[0], 'medium'), to: fmtDate(dates.at(-1), 'medium') });
  const whatTitle = t(o.contents === 'mass' ? 'The Mass' : o.contents === 'office' ? 'The Divine Office' : 'The Mass and Divine Office');
  const langs = o.display === 'latin' ? t('Latin') : o.display === 'vernacular' ? lang(langId).label : t('Latin and {lang}', { lang: lang(langId).label });
  const cover = o.cover ? `<div class="bk-cover"><p class="cross">✠</p><h1>${esc(whatTitle)}</h1><p>${esc(span)}</p>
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
  return `@page { size: ${p.w}mm ${p.h}mm; margin: ${p.m}mm; }`;
};

/** Print: the booklet goes into the page (hidden on screen), then the print dialog opens. */
export async function printBookletWith(o, onProgress) {
  const { html, days } = await bookletHtml(o, onProgress);
  let el = $('booklet-print');
  if (!el) {
    el = document.createElement('div');
    el.id = 'booklet-print';
    document.body.append(el);
  }
  el.className = classes(o);
  el.style.setProperty('--bk-size', `${SIZES[o.size] ?? 11}pt`);
  el.innerHTML = html;
  let style = $('booklet-style');
  if (!style) {
    style = document.createElement('style');
    style.id = 'booklet-style';
    document.head.append(style);
  }
  style.textContent = `@media print { ${BOOK_CSS} ${pageCss(o)} }`;
  document.body.classList.add('printing-booklet');
  const done = () => { document.body.classList.remove('printing-booklet'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 150);
  return days;
}

/** The old Settings → Print choices (the coming Sunday, or a week): the builder's defaults otherwise. */
export function printBooklet({ what, contents }, onProgress = () => {}) {
  const o = { ...readOptions(), days: what === 'sunday' ? 'sunday' : 'week', contents };
  return printBookletWith(o, onProgress);
}

// ---------- the builder ----------
const DEFAULTS = { days: 'sunday', from: '', to: '', contents: 'mass', display: 'both', layout: 'side', paper: 'A4', size: 'normal', cover: true, rubrics: true };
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
  };
}
function fillForm(o) {
  for (const k of ['days', 'contents', 'display', 'layout', 'paper', 'size']) $(`bkb-${k}`).value = o[k];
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
  $('bkb-range').hidden = o.days !== 'custom';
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
  const W = p.w * MM, H = p.h * MM, M = p.m * MM;
  const doc = `<!doctype html><html><head><meta charset="utf-8"><style>
    html { background: #e9e6e0; } body { margin: 0; padding: 16px 0; }
    .sheet { box-sizing: border-box; width: ${W}px; min-height: ${H}px; margin: 0 auto; padding: ${M}px; background: #fff;
      box-shadow: 0 1px 6px rgb(0 0 0 / .25);
      background-image: repeating-linear-gradient(to bottom, transparent 0, transparent ${H - 2}px, #c9c3b8 ${H - 2}px, #c9c3b8 ${H}px); }
    ${BOOK_CSS}
  </style></head><body><div class="sheet"><div class="${classes(o)}" style="--bk-size:${SIZES[o.size] ?? 11}pt">${built.html}</div></div></body></html>`;
  const frame = $('bkb-frame');
  frame.style.width = `${W}px`;
  frame.onload = () => {
    if (mine !== previewSeq) return;
    const h = frame.contentDocument?.documentElement.scrollHeight || H;
    frame.style.height = `${h}px`;
    fit();
    const pages = Math.max(1, Math.round((h - 32) / H));
    $('bkb-status').textContent = '';
    const vars = { paper: t(p.label), n: pages, days: built.days };
    $('bkb-pinfo').textContent = built.days === 1
      ? t('{paper} · about {n} pages · 1 day (page breaks in the preview are approximate)', vars)
      : t('{paper} · about {n} pages · {days} days (page breaks in the preview are approximate)', vars);
  };
  frame.srcdoc = doc;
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
  $('bkb-display').querySelector('[value="vernacular"]').textContent = lang(shownLangId()).label;
  $('bkb-display').querySelector('[value="both"]').textContent = t('Latin and {lang}', { lang: lang(shownLangId()).label });
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  trackEvent('feature/booklet-builder');
  preview();
}

export function initBookletBuilder() {
  const dlg = $('booklet-dialog');
  if (!dlg) return;
  const close = () => (dlg.close ? dlg.close() : dlg.removeAttribute('open'));
  $('bkb-close').onclick = close;
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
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
