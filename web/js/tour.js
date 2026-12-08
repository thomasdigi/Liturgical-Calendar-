// The tour: on the first visit (and again from Settings), a soft light moves from one part of the
// day page to the next, with a line on what each part is for and how to use it. Some steps ask
// the reader to try the thing; the tour goes on by itself once they have. Back, Next and End tour
// are always there; Escape ends it, the arrow keys move through it.
import { $, esc, store } from './util.js';
import { t } from './ui.js';
import { state } from './state.js';
import { reducedMotion as reduceMotion } from './a11y.js';

const visible = (el) => el && !el.hidden && el.offsetParent !== null && el.getBoundingClientRect().width > 0;
const first = (...sels) => sels.map((s) => document.querySelector(s)).find(visible) ?? null;

/** [target (a function giving the element, or null for a card alone), title, text, {tap, hint, ok}] */
const STEPS = [
  [null, 'The tour', 'A short walk through the app: the day, the Mass and the Office, and where to find the rest. Next moves on; you can leave at any time.'],
  [() => first('.day'), 'The day', 'The feast of the day, its class and its colour, with what is commemorated. Tap the feast’s name for its own page: its dates and its rank in each version.'],
  [() => first('.datenav'), 'Change the day', '‹ and › go a day back or forward; tap the date to choose any day.', { tap: '#next', hint: 'Try it: tap › for tomorrow', ok: 'That is tomorrow. ‹ brings you back, and Today at the top returns to today.' }],
  [() => first('#week'), 'This week', 'The days around this one, with their feasts and colours. Tap a day to open it; “Whole month” shows the month.'],
  [() => first('#page'), 'Day, month or year', 'The month is a calendar of feasts to print as an Ordo; the year shows Easter and the moveable feasts.'],
  [() => first('header.top .settings'), 'Rite, calendar, version, language', 'The rite (Roman, Dominican, Cistercian, Ambrosian, Sarum), the calendar of your country, the version of the books (1962, 1954 and older), and the language beside the Latin.'],
  [() => first('#view'), 'Mass or Office', 'The Mass of the day, or the Hours of the Divine Office.'],
  [() => (state.view === 'mass' ? first('#massmode') : first('#hours')), () => (state.view === 'mass' ? 'The Mass' : 'Choose an Hour'),
    () => (state.view === 'mass' ? 'Propers only gives the parts of the day; Full Mass gives the whole Mass, Low, Sung or Solemn, with the Ordinary.' : 'Matins to Compline. Tap an Hour to pray it; “All” gives every Hour on one page.')],
  [null, 'Who says what', 'In the Mass, P. marks the priest and S. the server, who answers for the people; ℣. is a verse and ℟. its response. In the Office, one praying alone says “Dómine, exáudi oratiónem meam” where a priest or deacon says “Dóminus vobíscum”: Settings → Divine Office chooses which.'],
  [() => first('#text .rule-h'), 'Open a rubric', 'A red heading with a dotted line has its rule: tap it to read the rubric that governs that part, with the book and the numbers.'],
  [() => first('.toolbar'), 'How it is shown', 'Latin and the translation, or one of them; side by side or line under line; Reading mode hides the notes; “Jump to” goes straight to a part. With Latin only, tap a line to see its translation.'],
  [() => first('#appbar-today'), 'Today', 'From any page, back to today.'],
  [() => first('#feasthits', '#q') ?? first('#search-btn'), 'Search', 'Feasts, saints and texts, in Latin or in your language: here it looks for “Agnes”. On a computer, the / key opens it.', { enter: demoSearch, leave: closeSearch }],
  [() => first('#menu-btn'), 'The menu', 'The rest of the app: votive Masses, the saints, devotions, blessings from the Ritual, the rubrics, and the other rites.'],
  [() => first('#settings-btn'), 'Settings', 'Text size and typeface, chant, offline use, the calendar on your phone, printing, and this tour again.'],
];

/** The search step: open the search page and type a word, one letter at a time. */
function demoSearch() {
  if (state.page !== 'search') $('search-btn').click();
  const q = $('q');
  const word = 'Agnes';
  let n = 0;
  const type = () => {
    if (!els || !q) return;
    q.value = word.slice(0, ++n);
    q.dispatchEvent(new Event('input', { bubbles: true }));
    if (n < word.length) setTimeout(type, reduceMotion() ? 0 : 140);
    else setTimeout(() => { scrollTo(0, 0); place(); }, 500); // the feasts and saints found appear as one types
  };
  setTimeout(type, reduceMotion() ? 0 : 400);
}
function closeSearch() {
  if (state.page === 'search') { $('q').value = ''; $('search-btn').click(); }
}

let i = 0;
let shown = [];
let els = null;
let onTarget = null;

const val = (x) => (typeof x === 'function' ? x() : x);

function build() {
  const spot = document.createElement('div'); spot.className = 'tour-spot';
  const block = document.createElement('div'); block.className = 'tour-block';
  const card = document.createElement('div'); card.className = 'tour-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'false'); card.setAttribute('aria-labelledby', 'tour-title');
  document.body.append(block, spot, card);
  if (reduceMotion()) document.body.classList.add('tour-still');
  return { spot, block, card };
}

function place() {
  if (!els) return;
  const [target] = shown[i];
  const el = target ? val(target) : null;
  const { spot, card } = els;
  const vw = innerWidth, vh = innerHeight;
  if (!el) {
    Object.assign(spot.style, { top: `${vh / 2}px`, left: `${vw / 2}px`, width: '0px', height: '0px' });
    card.style.top = `${Math.max(16, vh / 2 - card.offsetHeight / 2)}px`;
    return;
  }
  const r = el.getBoundingClientRect();
  const pad = 6;
  Object.assign(spot.style, { top: `${r.top - pad}px`, left: `${r.left - pad}px`, width: `${r.width + 2 * pad}px`, height: `${r.height + 2 * pad}px` });
  const below = r.bottom + pad + 12;
  const h = card.offsetHeight;
  card.style.top = `${below + h < vh - 8 ? below : Math.max(8, r.top - pad - 12 - h)}px`;
}

function show(n) {
  const before = shown[i]?.[3];
  const next = Math.max(0, Math.min(n, shown.length - 1));
  if (before?.leave && next !== i) before.leave();
  i = next;
  const [target, title, text, opt = {}] = shown[i];
  const el = target ? val(target) : null;
  const { card, block } = els;
  if (onTarget) { onTarget.el.removeEventListener('click', onTarget.fn); onTarget = null; }
  const last = i === shown.length - 1;
  card.innerHTML = `<p class="tour-k">${esc(t('Tour'))} · ${esc(t('{n} of {m}', { n: i + 1, m: shown.length }))}</p>
    <h2 id="tour-title">${esc(t(val(title)))}</h2><p class="tour-text">${esc(t(val(text)))}</p>
    ${opt.tap ? `<p class="tour-try" id="tour-try">${esc(t(opt.hint))}</p>` : ''}
    <p class="tour-dots" aria-hidden="true">${shown.map((_, k) => `<span${k === i ? ' class="on"' : ''}></span>`).join('')}</p>
    <p class="tour-row"><button type="button" class="tour-end">${esc(t('End tour'))}</button><span>${i ? `<button type="button" class="tour-back">${esc(t('Back'))}</button>` : ''}<button type="button" class="tour-next primary">${esc(t(last ? 'Finish' : i ? 'Next' : 'Start the tour'))}</button></span></p>`;
  card.querySelector('.tour-end').onclick = end;
  card.querySelector('.tour-next').onclick = () => (last ? end() : show(i + 1));
  card.querySelector('.tour-back')?.addEventListener('click', () => show(i - 1));
  // A step to try: the light lets that one thing through; once it is used, the tour says so and goes on.
  const tap = opt.tap && document.querySelector(opt.tap);
  block.classList.toggle('open', !!tap);
  if (tap) {
    const fn = () => {
      const tryP = card.querySelector('#tour-try');
      if (tryP) { tryP.textContent = t(opt.ok); tryP.classList.add('done'); }
      setTimeout(() => { if (shown[i]?.[3] === opt) show(i + 1); }, 1600);
    };
    tap.addEventListener('click', fn, { once: true });
    onTarget = { el: tap, fn };
  }
  if (opt.enter) { opt.enter(); setTimeout(() => { scrollTo(0, 0); place(); }, 300); }
  if (el && !opt.enter) el.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
  place();
  setTimeout(place, reduceMotion() ? 0 : 420);
  card.querySelector('.tour-next').focus({ preventScroll: true });
}

function key(e) {
  if (e.key === 'Escape') end();
  else if (e.key === 'ArrowRight' && !e.target.closest('input, select, textarea')) { e.preventDefault(); if (i < shown.length - 1) show(i + 1); }
  else if (e.key === 'ArrowLeft' && !e.target.closest('input, select, textarea')) { e.preventDefault(); if (i) show(i - 1); }
}

/** Start the tour on the day page. */
export function startTour() {
  if (els) end();
  if (state.page !== 'day') window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'day' } }));
  store.set('tourSeen', '1');
  setTimeout(() => {
    i = 0;
    shown = STEPS.filter(([target, , , opt]) => !target || opt?.enter || val(target));
    els = build();
    addEventListener('resize', place);
    addEventListener('scroll', place, { passive: true });
    document.addEventListener('keydown', key, true);
    show(0);
  }, state.page === 'day' ? 0 : 600);
}

function end() {
  if (!els) return;
  shown[i]?.[3]?.leave?.();
  if (onTarget) { onTarget.el.removeEventListener('click', onTarget.fn); onTarget = null; }
  removeEventListener('resize', place);
  removeEventListener('scroll', place);
  document.removeEventListener('keydown', key, true);
  for (const el of Object.values(els)) el.remove();
  document.body.classList.remove('tour-still');
  els = null;
}

/** The first visit: the tour starts once the day is drawn (not over a dialog, not on a shared link to another page). */
export function initTour() {
  $('tour-start')?.addEventListener('click', () => { $('settings-panel').close?.(); startTour(); });
  if (store.get('tourSeen', '') || state.page !== 'day') return;
  setTimeout(() => {
    if (store.get('tourSeen', '') || state.page !== 'day' || document.querySelector('dialog[open]')) return;
    startTour();
  }, 1800);
}
