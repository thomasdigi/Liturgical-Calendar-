// The Ambrosian rite and the Use of Sarum (Rite → Ambrosian, Sarum) on the same page as the other
// rites, with the same controls: Mass or Office, the edition in the Version menu, the language,
// Both / Latin / translation, the layout, the text size, reading mode and Jump to. They have no
// calendar on this site yet, so the date does not choose the text: the Part menu does.
// The texts are in web/js/rites/ (a part is [id, { la, en }, blocks]).
import { $, esc, store } from './util.js';
import { t } from './ui.js';
import { lang, state } from './state.js';

export const BOOK_RITES = ['ambrosian', 'sarum'];
const NAMES = { ambrosian: 'Ambrosian rite', sarum: 'Use of Sarum' };

/** The rite shown as a book now ('' for the day view). */
export const bookOn = () => (state.page === 'day' && BOOK_RITES.includes(state.bookRite) ? state.bookRite : '');

let RITES = null;
export const loadRites = async () => (RITES ??= (await import('./rites/index.js')).RITES);

/** Where the reader is in a rite: { mass: { ed, part }, office: { ed, part } } (remembered). */
const placeOf = (rite) => { try { return JSON.parse(store.get(`book:${rite}`, '{}')) || {}; } catch { return {}; } };
export function setPlace(patch) {
  const rite = state.bookRite, p = placeOf(rite);
  p[mode()] = { ...p[mode()], ...patch };
  store.set(`book:${rite}`, JSON.stringify(p));
}
/** Mass or Office: the Office only where the rite has it here. */
const mode = () => (state.view === 'office' && RITES?.[state.bookRite]?.office.length ? 'office' : 'mass');

/** The edition and part shown now. */
function current() {
  const rite = RITES[state.bookRite];
  const m = mode();
  const p = placeOf(state.bookRite)[m] ?? {};
  const ed = rite[m].find((x) => x.id === p.ed) ?? rite[m][0];
  const parts = ed.parts.filter(([id]) => id !== '§');
  const part = parts.find(([id]) => id === p.part) ?? parts[0];
  return { rite, m, ed, part };
}

/** The Version menu holds the editions, the Calendar menu says there is none yet, the Part menu the parts. */
export function syncBookControls() {
  if (!bookOn() || !RITES) return;
  const { rite, m, ed, part } = current();
  $('version').innerHTML = rite[m].map((x) => `<option value="${x.id}">${esc(x.label)}</option>`).join('');
  $('version').value = ed.id;
  $('calendar').innerHTML = `<option>${esc(t('No calendar yet'))}</option>`;
  const opts = [];
  let open = false;
  for (const [id, name] of ed.parts) {
    if (id === '§') { if (open) opts.push('</optgroup>'); opts.push(`<optgroup label="${esc(name[state.lang] ?? name.en)}">`); open = true; continue; }
    opts.push(`<option value="${esc(id)}">${esc(name.la)}</option>`);
  }
  if (open) opts.push('</optgroup>');
  $('book-part').innerHTML = opts.join('');
  $('book-part').value = part[0];
  document.querySelectorAll('#view button').forEach((b) => {
    if (b.dataset.view === 'office') b.disabled = !rite.office.length;
    b.setAttribute('aria-pressed', String(b.dataset.view === m));
  });
}

/* ---------- the text, as sections like the day's texts ---------- */

const lines = (s) => esc(s).split('\n').map((l) => l.replace(/^(℣\.|℟\.)\s*/, '<span class="rubric">$1</span> ').replace(/✠/g, '<span class="rubric cross">✠</span>'));

/** The blocks of a part as sections: each heading starts one; prayers are its lines, Latin beside the translation. */
function sections(list, L) {
  const out = [];
  let s = null;
  const close = () => {
    if (!s) return;
    const paired = s.la.length > 1 && s.la.length === s.vn.length;
    const col = (a, odd) => (paired ? a.map((x, n) => `<div class="ln" style="--r:${2 * n + odd}">${x}</div>`).join('') : a.join('<br>'));
    const head = s.h ? `<h3><span class="la">${esc(s.h.la)}</span>${s.h.vn && s.h.vn !== s.h.la ? `<span class="vn"> · ${esc(s.h.vn)}</span>` : ''}</h3>` : '';
    const jump = s.h ? ` data-jump="${esc(s.h.la)}"` : '';
    out.push(s.la.length || s.vn.length
      ? `<section id="b${out.length}"${jump}${paired ? ' class="paired"' : ''}>${head}<div class="col la" lang="la">${col(s.la, 2)}</div><div class="col vn" lang="${L.htmlLang}">${col(s.vn, 3)}</div></section>`
      : `<section class="marker" id="b${out.length}"${jump}>${head}</section>`);
    s = null;
  };
  const vnOf = (x) => x[L.id] ?? x[L.id.split('-')[0]] ?? x.en ?? x.la;
  for (const b of list) {
    if (b.h) { close(); s = { h: { la: b.h.la, vn: vnOf(b.h) }, la: [], vn: [] }; continue; }
    s ??= { h: null, la: [], vn: [] };
    if (b.prayer) {
      let a = lines(b.prayer.la ?? ''), v = lines(vnOf(b.prayer) ?? '');
      if (a.length !== v.length) { a = [a.join(' ')]; v = [v.join(' ')]; }
      s.la.push(...a); s.vn.push(...v);
    } else if (b.rubric) {
      // The instructions are in the translation only: in red in both columns, so they show whichever is chosen.
      const r = `<span class="rubric small">${esc(vnOf(b.rubric))}</span>`;
      s.la.push(r); s.vn.push(r);
    } else if (b.html) {
      s.la.push(b.html.la ?? ''); s.vn.push(vnOf(b.html) ?? '');
    }
  }
  close();
  return out.join('');
}

/** Draw the rite's part on the day page. */
export async function renderBook() {
  await loadRites();
  syncBookControls();
  const { m, ed, part } = current();
  const L = lang(state.lang) ?? lang('en');
  $('weekday').textContent = t(NAMES[state.bookRite]);
  $('title').textContent = part[1].la;
  $('rank').textContent = part[1][state.lang] ?? part[1].en ?? '';
  $('swatch').style.background = 'transparent';
  for (const id of ['comm', 'mass-from', 'vespers-note', 'tenebrae-note']) $(id).textContent = '';
  for (const id of ['lifeline', 'fastline', 'novenaline', 'churchline']) $(id).hidden = true;
  $('source-version').textContent = `${ed.source}.`;
  const body = typeof part[2] === 'function'
    ? await part[2]().catch(() => [{ rubric: { en: 'This text could not be loaded. Check your connection.' } }]) : part[2];
  if (!bookOn()) return;
  const langNote = !['en', 'la'].includes(state.lang) && !body.some((b) => (b.prayer ?? b.rubric)?.[state.lang])
    ? `<p class="hint">${esc(t('The texts of this rite are translated into English only.'))}</p>` : '';
  const kal = body.some((b) => b.kal) ? await import('./devotions.js') : null;
  const html = body.some((b) => b.kal)
    ? body.map((b) => (b.kal ? kal.kalTable(b.kal, b.month) : b.h ? `<h3>${esc(b.h.la)}</h3>` : b.rubric ? `<p class="hint">${esc(b.rubric[state.lang] ?? b.rubric.en)}</p>` : '')).join('')
    : sections(body, L);
  $('text').innerHTML = `<h2 class="part-title"><span class="la">${m === 'mass' ? 'Missa' : 'Officium'}</span><span class="vn">${esc(t(m === 'mass' ? 'Mass' : 'Office'))}</span></h2>
    <p class="hint">${esc(ed.source)}. ${esc(t('Only part of this rite is here so far.'))} ${esc(t('There is no calendar for this rite here yet: choose the part.'))}</p>${langNote}${html}`;
  $('text').querySelectorAll('.rubric').forEach((el) => { if (el.textContent.trim().length > 14) el.classList.add('instr'); });
  const jumps = [...$('text').querySelectorAll('section[data-jump]')].map((el) => [el.id, el.dataset.jump]);
  $('jump').innerHTML = `<option value="">${t('Jump to…')}</option>${jumps.map(([id, l]) => `<option value="${id}">${esc(l)}</option>`).join('')}`;
  $('jump').disabled = jumps.length < 2;
}
