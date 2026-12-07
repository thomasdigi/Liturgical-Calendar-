// The saints (menu → Saints): an index of every saint with a life in the app, and a page for each.
//  - The index: search, month, kind (martyr, virgin…), in alphabetical order (web/lives/saints.json,
//    made by tools/saints-index.mjs from web/lives/).
//  - A saint's page: the feast's date, rank and colour in each version, or the day it is
//    commemorated (read from the year indexes, as the feast pages are: Divinum Officium's
//    calendars); the Roman Martyrology; the lives (in the pop-up); the day's Office and Mass.
// A saint is found in a calendar by the Latin title of the feast. Where no version keeps it under
// that title, the page says so; it never guesses from a name alone.
import { getJson } from './data.js';
import { config, shownLangId, state } from './state.js';
import { $, COLOR_NAMES, COLORS, esc } from './util.js';
import { norm } from './feasts.js';
import { fmtDate, t, uiLang } from './ui.js';
import { openLife, saintAt } from './lives.js';

const KINDS = [
  ['martyr', 'Martyrs'], ['virgin', 'Virgins'], ['pope', 'Popes'], ['bishop', 'Bishops'], ['doctor', 'Doctors of the Church'],
  ['apostle', 'Apostles'], ['abbot', 'Abbots and abbesses'], ['priest', 'Priests'], ['confessor', 'Confessors'], ['widow', 'Widows'],
];
const SOURCE_LABELS = {
  roman: 'Roman Breviary (Matins)', op: 'Dominican Breviary (Matins)', cist: 'Cistercian Breviary (Matins)',
  butler: 'Butler’s Lives of the Saints', martyrology: 'Roman Martyrology',
};

let list = null;
const loadList = () => (list ??= fetch('lives/saints.json').then((r) => (r.ok ? r.json() : [])).catch(() => { list = null; return []; }));

/** The name in the app's language, else English, else Latin. */
const nameOf = ([, la, names]) => names[uiLang()] ?? names.en ?? la;
/** The name without "S." / "St." / "Saint" for sorting and its letter. */
const sortKey = (name) => norm(name).replace(/^(saints?|sts?|ss|s|san|santa|santo|sao|sainte?|hl|bl|blessed|beati?|b)\s+/, '');
const dateOf = (ref) => ref.slice(0, 5);
const dayLabel = (md) => (md.endsWith('-00') ? t('Moveable') : fmtDate(`2026-${md}`, 'dayMonth'));

// ---------- the index ----------
let query = '';
let month = '';
let kind = '';

export async function renderSaints() {
  const box = $('saints-list');
  if (!list) box.innerHTML = `<p class="msg">${t('Loading…')}</p>`;
  const all = await loadList();
  // The filters (built once; their labels follow the app's language when it changes).
  const m = $('saints-month');
  m.innerHTML = `<option value="">${esc(t('All months'))}</option>`
    + Array.from({ length: 12 }, (_, i) => { const mm = String(i + 1).padStart(2, '0'); return `<option value="${mm}">${esc(fmtDate(`2026-${mm}-01`, 'month'))}</option>`; }).join('');
  m.value = month;
  const k = $('saints-kind');
  k.innerHTML = `<option value="">${esc(t('All saints'))}</option>` + KINDS.map(([id, label]) => `<option value="${id}">${esc(t(label))}</option>`).join('');
  k.value = kind;
  $('saints-q').value = query;
  draw(all);
}

function draw(all) {
  const q = norm(query);
  const rows = all
    .filter((s) => (!month || s[0].startsWith(month)) && (!kind || s[3].includes(kind))
      && (!q || norm([s[1], ...Object.values(s[2])].join(' ')).includes(q)))
    .map((s) => ({ s, name: nameOf(s), key: sortKey(nameOf(s)) }))
    .sort((a, b) => a.key.localeCompare(b.key) || a.s[0].localeCompare(b.s[0]));
  $('saints-count').textContent = t('{n} saints', { n: rows.length });
  if (!rows.length) { $('saints-list').innerHTML = `<p class="msg">${t('No saint found.')}</p>`; $('saints-az').innerHTML = ''; return; }
  // Grouped by letter, with the letters at the top to jump to.
  const groups = new Map();
  for (const r of rows) {
    const L = (r.key[0] || '#').toUpperCase();
    if (!groups.has(L)) groups.set(L, []);
    groups.get(L).push(r);
  }
  $('saints-az').innerHTML = [...groups.keys()].map((L) => `<a href="#saints-${L}">${L}</a>`).join('');
  $('saints-list').innerHTML = [...groups].map(([L, rs]) => `<h2 id="saints-${L}">${L}</h2><ul class="saints-ul">${rs.map(({ s, name }) => {
    const latin = s[1] && s[1] !== name ? `<span class="saint-la" lang="la">${esc(s[1])}</span>` : '';
    return `<li><button type="button" data-saint="${s[0]}"><span class="saint-name"${name === s[1] ? ' lang="la"' : ''}>${esc(name)}</span>${latin}<span class="saint-day">${esc(dayLabel(dateOf(s[0])))}</span></button></li>`;
  }).join('')}</ul>`).join('');
}

export function initSaints() {
  let timer = 0;
  $('saints-q').addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => { query = $('saints-q').value.trim(); draw(await loadList()); }, 150);
  });
  $('saints-month').onchange = async () => { month = $('saints-month').value; draw(await loadList()); };
  $('saints-kind').onchange = async () => { kind = $('saints-kind').value; draw(await loadList()); };
  $('saints-list').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-saint]');
    if (b) window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'saint', saint: b.dataset.saint } }));
  });
  $('saint-back').onclick = () => window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'saints' } }));
  $('saint-body').addEventListener('click', (e) => {
    const life = e.target.closest('button[data-life]');
    if (life) { openSaintLife(life.dataset.life); return; }
    const d = e.target.closest('button[data-date]');
    if (d) window.dispatchEvent(new CustomEvent('open-day', { detail: { date: d.dataset.date } }));
  });
}

// ---------- a saint's page ----------
let shown = null; // { saint, name }
function openSaintLife(src) {
  if (shown) openLife(shown.saint, shown.name, src);
}

const yearFile = (ver, year) => getJson(`data/${state.calendar}/${ver}/year/${year}.json`).catch(() => null);
const swatch = (c) => `<span class="swatch" style="background:${COLORS[c] || 'transparent'}"></span> ${esc(COLOR_NAMES[c] ? t(COLOR_NAMES[c]) : c)}`;

/** The Latin titles the saint's feast has in the Breviaries (as the calendars name it). */
function titlesOf(saint) {
  return [...new Set([saint.la, saint.roman?.title?.la, saint.op?.title?.la, saint.cist?.title?.la].filter(Boolean).map(norm))];
}

/** Days between two "MM-DD" dates, the short way round the year. */
const apart = (a, b) => {
  const d = Math.abs(Date.parse(`2026-${a}T12:00Z`) - Date.parse(`2026-${b}T12:00Z`)) / 864e5;
  return Math.min(d, 365 - d);
};
/** A transferred feast is moved by days or weeks (Holy Week and Easter can push one about a month). */
const FAR = 35;

/**
 * Where the feast is in a version's year: { date, entry } kept that day; { comm } commemorated
 * on that day; or null. Matched only by the feast's own Latin title, and the nearest day to the
 * saint's own date (an octave day or another feast with the same title is not taken for it).
 */
function findIn(file, titles, year, md) {
  if (!file) return undefined;
  const near = (list) => list
    .filter(([k]) => md.endsWith('-00') || apart(k, md) <= FAR)
    .sort(([a], [b]) => (md.endsWith('-00') ? 0 : apart(a, md) - apart(b, md)))[0];
  const days = Object.entries(file.days);
  const kept = near(days.filter(([, e]) => titles.includes(norm(e[0]))));
  if (kept) return { date: `${year}-${kept[0]}`, entry: kept[1] };
  const comm = near(days.filter(([, e]) => e[3]?.some((c) => titles.includes(norm(c)))));
  if (comm) return { comm: `${year}-${comm[0]}`, entry: comm[1] };
  return null;
}

export async function renderSaint() {
  const ref = state.saint;
  const body = $('saint-body');
  body.innerHTML = `<p class="msg">${t('Loading…')}</p>`;
  const [saint, all] = await Promise.all([saintAt(ref), loadList()]);
  if (ref !== state.saint) return;
  if (!saint) {
    $('saint-title').textContent = '';
    $('saint-date').textContent = '';
    $('saint-latin').textContent = '';
    body.innerHTML = `<p class="msg">${t('No saint found.')}</p>`;
    return;
  }
  const row = all.find((s) => s[0] === ref);
  const name = row ? nameOf(row) : saint.en || saint.la || saint.butler?.title || '';
  shown = { saint, name };
  const md = dateOf(ref);
  $('saint-date').textContent = dayLabel(md);
  $('saint-title').textContent = name;
  $('saint-title').lang = name === saint.la ? 'la' : '';
  $('saint-latin').textContent = saint.la && saint.la !== name ? saint.la : '';

  // In the calendar: each version's date, rank and colour (this year), from its own calendar.
  const titles = titlesOf(saint);
  const year = +state.date.slice(0, 4);
  const versions = config.calendars.find((c) => c.id === state.calendar)?.versions ?? [state.version];
  const label = (v) => t(config.versions.find((x) => x.id === v)?.label ?? v);
  let calendar = '';
  let thisYear = null; // the day to open, in the version chosen
  if (titles.length) {
    const files = await Promise.all(versions.map((v) => yearFile(v, year)));
    const next = await Promise.all(versions.map((v) => yearFile(v, year + 1)));
    if (ref !== state.saint) return;
    const dateButton = (d) => `<button type="button" class="feast-date" data-date="${d}">${esc(fmtDate(d, 'medium'))}</button>`;
    const rows = versions.map((v, i) => {
      const f = findIn(files[i], titles, year, md);
      const cur = v === state.version ? ' class="current"' : '';
      if (f === undefined) return `<tr${cur}><th scope="row">${esc(label(v))}</th><td colspan="3" class="cnote">${t('Not on this site')}</td></tr>`;
      if (!f) {
        // Not this year: perhaps impeded by a higher day. Next year's calendar tells; else "check".
        const g = findIn(next[i], titles, year + 1, md);
        const why = g?.date ? `${t('Not kept in {year}: a higher day falls on it.', { year })} ${dateButton(g.date)}`
          : g?.comm ? `${t('Not kept in {year}: a higher day falls on it.', { year })} ${t('Commemorated, on:')} ${dateButton(g.comm)}`
            : t('Not in this calendar’s list for {years}. Check: on a day of Lent or Advent, or a vigil, a saint may be commemorated only in the day’s Lauds and Mass, which this list does not show, or kept under another title.', { years: `${year}–${year + 1}` });
        return `<tr${cur}><th scope="row">${esc(label(v))}</th><td colspan="3" class="cnote">${why}</td></tr>`;
      }
      if (v === state.version) thisYear = f.date || f.comm;
      if (f.date) return `<tr${cur}><th scope="row">${esc(label(v))}</th><td>${dateButton(f.date)}</td><td>${esc(f.entry[1])}</td><td>${swatch(f.entry[2])}</td></tr>`;
      return `<tr${cur}><th scope="row">${esc(label(v))}</th><td>${dateButton(f.comm)}</td><td colspan="2"><span class="cnote">${t('Commemorated, on:')}</span> <span lang="la">${esc(f.entry[0])}</span></td></tr>`;
    }).join('');
    calendar = `<section class="ccard"><h2>${t('In the calendar, {year}', { year })}</h2>
      <div class="table-scroll"><table class="versions-table">
        <thead><tr><th scope="col">${t('Version')}</th><th scope="col">${t('Date')}</th><th scope="col">${t('Rank')}</th><th scope="col">${t('Liturgical colour')}</th></tr></thead>
        <tbody>${rows}</tbody></table></div>
      <p class="cnote">${t('From each version’s own calendar, where the feast has this Latin title. A feast moved by a higher one this year is shown on the day it is kept, or as commemorated.')}</p></section>`;
  }

  // The Roman Martyrology: the Latin and its translation.
  const mart = saint.martyrology ?? {};
  const L = shownLangId().split('-')[0];
  const tr = L !== 'la' ? (mart[L] ?? mart.en) : null;
  const martyrology = mart.la || tr ? `<section class="ccard"><h2>${t('Roman Martyrology')}</h2>
    ${mart.la ? `<p lang="la">${mart.la}</p>` : ''}${tr ? `<p class="saint-tr">${tr}</p>` : ''}</section>` : '';

  // The lives: a button for each source the saint has one in (the others are not shown).
  const has = (o) => !!o && Object.keys(o).length > 0;
  const srcs = ['roman', 'op', 'cist', 'butler'].filter((id) => (id === 'butler' ? !!saint.butler : !!saint[id] && (has(saint[id].lessons) || has(saint[id].short))));
  const lives = srcs.length ? `<section class="ccard"><h2>${t('Life')}</h2><p class="saint-lives">${srcs.map((id) => `<button type="button" class="feast-date" data-life="${id}">${esc(t(SOURCE_LABELS[id]))}</button>`).join(' ')}</p></section>` : '';

  // The day's Office and Mass: this year's day in the version chosen (else the day of the month).
  const open = thisYear || (md.endsWith('-00') ? null : `${year}-${md}`);
  const day = open ? `<p class="saint-open"><button type="button" class="feast-date" data-date="${open}">${esc(t('The Office and Mass of {date}', { date: fmtDate(open, 'medium') }))}</button></p>` : '';

  body.innerHTML = day + calendar + martyrology + lives;
}
