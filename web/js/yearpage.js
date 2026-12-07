// The Year page: the whole liturgical year as a wheel with the moveable feasts marked, and an
// Easter calculator: pick any year and see when Easter, Ash Wednesday, Pentecost… fall.
// Computed (Gregorian Easter), so it works for any year from 1583, not only the dates on the site.
import { computus } from './computus.js';
import { inRange, state } from './state.js';
import { summariesFor } from './data.js';
import { $, COLORS, esc } from './util.js';
import { adventStart, easter, ringSvg, tapToDate } from './wheel.js';
import { fmtDate, t } from './ui.js';

const DAY = 86_400_000;
const add = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** The last Sunday of October (Christ the King, from 1925). */
function lastSundayOfOctober(year) {
  const d = new Date(Date.UTC(year, 9, 31, 12));
  d.setUTCDate(31 - d.getUTCDay());
  return d.toISOString().slice(0, 10);
}

/**
 * The moveable feasts of a (civil) year. `mark`: shown as a number on the wheel.
 * Some feasts only exist in the later calendars: Christ the King (1925), the Sacred Heart (1856).
 */
export function moveableFeasts(year, version = state.version) {
  const E = easter(year);
  const old = ['1570', '1888', '1906', 'm1617'].includes(version);
  const list = [
    { key: 'Septuagesima Sunday', date: add(E, -63), mark: true },
    { key: 'Ash Wednesday', date: add(E, -46), mark: true },
    { key: 'Passion Sunday', date: add(E, -14) },
    { key: 'Palm Sunday', date: add(E, -7) },
    { key: 'Easter Sunday', date: E, mark: true },
    { key: 'Ascension', date: add(E, 39), mark: true },
    { key: 'Pentecost', date: add(E, 49), mark: true },
    { key: 'Trinity Sunday', date: add(E, 56) },
    { key: 'Corpus Christi', date: add(E, 60), mark: true },
    ['1570', 'm1617'].includes(version) ? null : { key: 'Sacred Heart', date: add(E, 68) },
    old ? null : { key: 'Christ the King', date: lastSundayOfOctober(year), mark: true },
    { key: 'First Sunday of Advent', date: adventStart(year), mark: true },
  ].filter(Boolean);
  let n = 0;
  for (const f of list) if (f.mark) f.n = ++n;
  // How many Sundays after Epiphany and after Pentecost this year has.
  const sundaysBetween = (from, to) => { // Sundays strictly after `from` and before `to`
    let n = 0;
    for (let d = add(from, 1); d < to; d = add(d, 1)) if (new Date(`${d}T12:00:00Z`).getUTCDay() === 0) n++;
    return n;
  };
  const epiphanySundays = sundaysBetween(`${year}-01-06`, add(E, -63));
  const pentecostSundays = sundaysBetween(add(E, 49), adventStart(year));
  return { list, epiphanySundays, pentecostSundays };
}

let shownYear = null;

/**
 * Inside the ring, one short line per day: its liturgical colour, and longer for a higher class
 * (from the year indexes, data/<cal>/<ver>/year/YYYY.json; drawn only where the site has them).
 */
let barsSeq = 0;
async function dayBars(year, { start, total }) {
  const mine = ++barsSeq;
  const file = (y) => fetch(`data/${state.calendar}/${state.version}/year/${y}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [a, b] = await Promise.all([file(year - 1), file(year)]);
  if (mine !== barsSeq || (!a && !b)) return;
  const lvl = (rank) => (/\bI\. ?class|Duplex I\b/i.test(rank) ? 1 : /\bII\. ?class|Duplex II\b/i.test(rank) ? 2
    : /\bIII\. ?class|Duplex/i.test(rank) ? 3 : 4);
  const LEN = [0, 13, 9, 6, 3];
  let out = '';
  for (let i = 0; i < total; i++) {
    const d = new Date(start + i * DAY).toISOString().slice(0, 10);
    const day = (d.startsWith(String(year - 1)) ? a : b)?.days?.[d.slice(5)];
    if (!day) continue;
    const ang = ((i + 0.5) / total) * 2 * Math.PI;
    const [r0, r1] = [117, 117 - LEN[lvl(day[1])]];
    const p = (r) => `${(200 + r * Math.sin(ang)).toFixed(1)} ${(200 - r * Math.cos(ang)).toFixed(1)}`;
    out += `<path d="M${p(r0)} L${p(r1)}" stroke="${COLORS[day[2]] ?? COLORS.white}"/>`;
  }
  $('year-svg').insertAdjacentHTML('beforeend', `<g class="y-days" stroke-width="1.6" stroke-linecap="round">${out}</g>`);
  $('year-days-note').hidden = false;
}

export function renderYear(onOpen) {
  const year = shownYear ?? +state.date.slice(0, 4);
  shownYear = year;
  $('year-input').value = String(year);
  const { list, epiphanySundays, pentecostSundays } = moveableFeasts(year);
  // The liturgical year whose Easter is in this year: from Advent of the year before.
  const ring = ringSvg(easter(year), { prefix: 'y', arrow: false, marks: list.filter((f) => f.mark).map((f) => ({ date: f.date, n: f.n })) });
  $('year-svg').innerHTML = ring.svg;
  dayBars(year, ring);
  $('year-num').textContent = String(year);
  $('year-easter').textContent = `${t('Easter Sunday')}: ${fmtDate(easter(year), 'medium')}`;
  $('moveable').innerHTML = list.map((f) => `<li><button type="button" data-date="${f.date}">
      <span class="mv-n">${f.n ?? ''}</span><span class="mv-name">${esc(t(f.key))}</span><span class="mv-date">${esc(fmtDate(f.date, 'medium'))}</span></button></li>`).join('');
  // The computus of the year (web/js/computus.js)
  const c = computus(year);
  $('computus').innerHTML = [
    ['Dominical letter', c.dominical],
    ['Golden number', c.golden],
    ['Epact', c.epact],
    ['Letter of the Martyrology', c.martyrology],
    ['Paschal full moon', fmtDate(c.paschalFullMoon, 'long')],
    ['Solar cycle', c.solarCycle],
    ['Roman indiction', c.indiction],
    ['Sundays after Epiphany', epiphanySundays],
    ['Sundays after Pentecost', pentecostSundays],
  ].map(([k, v]) => `<div><dt>${esc(t(k))}</dt><dd>${esc(String(v))}</dd></div>`).join('');
  renderSeasons(year);
  $('year-sundays').textContent = t('{e} Sundays after Epiphany · {p} Sundays after Pentecost', { e: epiphanySundays, p: pentecostSundays });
  $('year-wheel').onclick = (e) => {
    const d = tapToDate(e, $('year-svg'), ring);
    if (d) onOpen(d);
  };
}

/**
 * The seasons of the liturgical year whose Easter falls in `year`, as the 1960 rubrics define them
 * (Rubricae generales nn. 71–77). Dates are whole days; a season that begins at First Vespers is
 * shown from its first full day.
 */
export function seasons(year) {
  const E = easter(year);
  const advPrev = adventStart(year - 1);
  const advNext = adventStart(year);
  return [
    { key: 'Advent', color: 'violet', from: advPrev, to: `${year - 1}-12-24` },
    { key: 'Christmastide', color: 'white', from: `${year - 1}-12-25`, to: `${year}-01-13` },
    { key: 'Time throughout the year', color: 'green', from: `${year}-01-14`, to: add(E, -64) },
    { key: 'Septuagesima', color: 'violet', from: add(E, -63), to: add(E, -47) },
    { key: 'Lent', color: 'violet', from: add(E, -46), to: add(E, -15) },
    { key: 'Passiontide', color: 'violet', from: add(E, -14), to: add(E, -1) },
    { key: 'Paschaltide', color: 'white', from: E, to: add(E, 55) },
    { key: 'Time throughout the year', color: 'green', from: add(E, 56), to: add(advNext, -1) },
  ];
}

/** When each antiphon of Our Lady is said after Compline (the Psalter of the Breviary). */
export function marianAntiphons(year) {
  const E = easter(year);
  return [
    { key: 'Alma Redemptoris Mater', from: adventStart(year - 1), to: `${year}-02-02` },
    { key: 'Ave Regina caelorum', from: `${year}-02-02`, to: add(E, -4) },
    { key: 'Regina caeli', from: E, to: add(E, 55) },
    { key: 'Salve Regina', from: add(E, 56), to: add(adventStart(year), -1) },
  ];
}

const span = (a, b) => `${fmtDate(a, 'medium')} – ${fmtDate(b, 'medium')}`;
// Feasts of Our Lady: her name or title in the day's title (not the Saturday Office of Our Lady).
const MARIAN = /Mari(æ|ae)|B\. ?M\. ?V|Beat(æ|ae) Virginis|Deiparæ|Immaculat|Assumptione|Annuntiatione|Purificatione|Visitatione|Septem Dolorum|Rosarii|Carmelo|Nivibus|Lourdes|Maternitatis/i;
let bvmSeq = 0;
async function bvmFeasts(year) {
  const mine = ++bvmSeq;
  const out = $('bvm-feasts');
  const dates = [];
  for (let d = `${year}-01-01`; d <= `${year}-12-31`; d = add(d, 1)) dates.push(d);
  const usable = dates.filter(inRange);
  if (!usable.length) { out.innerHTML = `<p class="hint">${esc(t('Not on this site for this year.'))}</p>`; return; }
  const sums = await summariesFor(usable);
  if (mine !== bvmSeq) return;
  // Not saints who bear her name, nor St Joseph, St Anne or the Holy Family ("S. … B.M.V.").
  const ours = (title) => MARIAN.test(title) && !/Sabbato|^S{1,2}\. |^Sanct(æ|ae) Famil/i.test(title);
  // Her feasts, and her feasts that are only commemorated this year (impeded by a Sunday or a feria).
  const feasts = sums.flatMap((s) => !s ? [] : ours(s.title) ? [s]
    : (s.commemorations ?? []).filter(ours).map((c) => ({ ...s, title: c, comm: true })))
    // A feast moved to another day is listed on that day only.
    .filter((f, _, all) => !f.comm || !all.some((g) => !g.comm && g.title === f.title));
  const months = new Map();
  for (const f of feasts) {
    const m = f.date.slice(0, 7);
    if (!months.has(m)) months.set(m, []);
    months.get(m).push(f);
  }
  out.innerHTML = feasts.length ? [...months].map(([m, list]) => `<h3>${esc(fmtDate(`${m}-01`, 'month'))}</h3><ul class="seasons">${list.map((f) =>
    `<li><button type="button" data-date="${f.date}"><span class="dot" style="background:${COLORS[f.color] || 'transparent'}"></span><span class="mv-name"><span lang="la">${esc(f.title)}</span>${f.comm ? ` <small>(${esc(t('Commemoration'))})</small>` : ''}</span><span class="mv-date">${esc(fmtDate(f.date, 'dayMonth'))}</span></button></li>`).join('')}</ul>`).join('')
    + (usable.length < dates.length ? `<p class="hint">${esc(t('Only the dates this site has.'))}</p>` : '')
    : `<p class="hint">${esc(t('Not on this site for this year.'))}</p>`;
}

function renderSeasons(year) {
  const row = (s) => `<li><button type="button" data-date="${s.from}"><span class="dot" style="background:${COLORS[s.color] || 'transparent'}"></span><span class="mv-name">${esc(t(s.key))}</span><span class="mv-date">${esc(span(s.from, s.to))}</span></button></li>`;
  $('seasons').innerHTML = seasons(year).map(row).join('');
  $('marian-ant').innerHTML = marianAntiphons(year).map((a) => row({ ...a, color: '' })).join('');
  bvmFeasts(year);
}

/** The wheel as a stand-alone SVG file: the page's styles written onto each part, so it looks the same anywhere. */
function saveSvg() {
  const live = $('year-svg');
  const copy = live.cloneNode(true);
  const a = [live, ...live.querySelectorAll('*')], b = [copy, ...copy.querySelectorAll('*')];
  const PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'opacity', 'font-family', 'font-size', 'font-weight', 'letter-spacing'];
  a.forEach((el, i) => {
    const cs = getComputedStyle(el);
    b[i].setAttribute('style', PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';'));
    b[i].removeAttribute('class');
  });
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', '800'); copy.setAttribute('height', '800');
  copy.insertAdjacentHTML('afterbegin', `<rect width="400" height="400" fill="${getComputedStyle(document.body).backgroundColor}"/>`);
  const ink = getComputedStyle($('year-num'));
  const yr = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  for (const [k, v] of Object.entries({ x: 200, y: 214, 'text-anchor': 'middle' })) yr.setAttribute(k, String(v));
  Object.assign(yr.style, { fill: ink.color, fontFamily: ink.fontFamily, fontSize: '44px', fontWeight: '600' });
  yr.textContent = String(shownYear);
  copy.append(yr);
  const url = URL.createObjectURL(new Blob([copy.outerHTML], { type: 'image/svg+xml' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `liturgical-year-${shownYear}.svg` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function initYear(onOpen) {
  $('year-svg-save').onclick = (e) => { e.preventDefault(); saveSvg(); };
  const set = (y) => {
    if (!(y >= 1583 && y <= 4099)) return;
    shownYear = y;
    renderYear(onOpen);
  };
  $('year-prev').onclick = () => set(shownYear - 1);
  $('year-next').onclick = () => set(shownYear + 1);
  $('year-input').onchange = (e) => set(Number(e.target.value));
  for (const id of ['moveable', 'seasons', 'marian-ant', 'bvm-feasts']) $(id).addEventListener('click', (e) => {
    const b = e.target.closest('button[data-date]');
    if (b) onOpen(b.dataset.date);
  });
  $('marian-ant-open').onclick = () => window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'devotion', devotion: 'appendix', appendix: 'antiphonae' } }));
}
