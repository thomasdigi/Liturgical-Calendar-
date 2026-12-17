// A votive Mass or a Mass for the Dead (menu → Votive Masses), built once per version and
// language under data/votive/ (src/votivemass.ts). Shown with the Latin, the translation, or both.
import { config, lang, state } from './state.js';
import { sectionsHtml } from './text.js';
import { $, esc, isoToday, store } from './util.js';
import { t } from './ui.js';
import { adventStart, easter } from './wheel.js';
import { votiveSeason } from './easter.js';

let display = store.get('votiveDisplay', 'both'); // 'latin' | 'vernacular' | 'both'

const add = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** Our Lady's votive Mass: its form for the season of `today`. */
export function bvmForm(today = isoToday()) {
  const y = +today.slice(0, 4);
  const e = easter(y);
  if (today >= adventStart(y) && today < `${y}-12-25`) return 'bvm-advent';
  if (today >= `${y}-12-25` || today <= `${y}-02-02`) return 'bvm-christmas';
  if (today < e) return 'bvm-lent';
  if (today <= add(e, 55)) return 'bvm-easter';
  return 'bvm-pentecost';
}

const SEASON_LABEL = { sept: 'Septuagesima to Easter', pasc: 'Eastertide' };

async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

let seq = 0;
// The prayers for various needs of the 1962 Missal (Orationes diversae): one page, web/votive/orationes-diversae.json
// (scripts/py/orationes.py).
const ORATIONES = 'Prayers for various needs (Orationes diversae)';
/** The list of votive Masses (the page the menu opens). */
const LIST = [
  ['Votive Masses of the week', ['trinity', 'angels', 'joseph', 'peter-paul', 'apostles', 'apostle', 'holy-ghost', 'eucharist', 'high-priest', 'cross', 'passion', 'sacred-heart', 'bvm', 'immaculate-heart']],
  ['Votive Masses for various needs', ['eligendo', 'pope', 'bishop', 'sponsis', 'wedding-anniversary', 'profession', 'profession-sisters', 'vocations', 'vocations-keep', 'vocations-religious', 'propaganda', 'defence', 'unity', 'war', 'peace', 'pestilence', 'forgiveness', 'pilgrims', 'sick', 'good-death', 'necessity', 'thanksgiving', 'orationes']],
  ['Masses of the Saints (the Commons)', ['c2', 'c2-1', 'c2a', 'c2a-1', 'c2b', 'c2p', 'c3', 'c3a', 'c3a-1', 'c3b', 'c3p', 'c4', 'c4-1', 'c4a', 'c4b', 'c5', 'c5-1', 'c5a', 'c5b', 'c6', 'c6-1', 'c6a', 'c6a-1', 'c6b', 'c7', 'c7a', 'c7b', 'c8']],
  ['Masses for the Dead', ['obitus', 'anniversary', 'requiem', 'souls-1', 'souls-2', 'souls-3']],
];
/** When each Mass for the dead may be said, by the 1960 rubrics (the same rules as the Sacristan page). */
function deadIntro() {
  const li = (a, n) => `<li>${esc(t(a))} <span class="rule-n">n. ${n}</span></li>`;
  return `<div class="vt-intro"><p>${esc(t('When they may be said, by the 1962 rubrics:'))}</p><ul>
    ${li('Funeral Mass: any day except the highest days of the year, holy days of obligation, the dedication and titular of that church, the feast of the town’s patron, and the titular and founder of its order.', '406')}
    ${li('On the day of death or burial: on days of the II, III and IV class, not on Sundays.', '411')}
    ${li('Anniversary, and the 3rd, 7th and 30th day: on days of the III and IV class, or the next free day.', '416–419')}
    ${li('The daily Mass for the dead: on ferias of the IV class outside Christmastide; in the eight days after All Souls, also on days of the III class.', '422–423')}
    </ul><p>${esc(t('The Sacristan page shows which of these today allows.'))}</p></div>`;
}

/** The rules for the votive Masses for various needs (1962 Missal). */
function needsIntro() {
  return `<div class="vt-intro"><p>${esc(t('Said for a need, on days the rubrics allow. No Creed; no Gloria, except in the Nuptial Mass and the Masses of religious profession, which the Missal gives with the Gloria.'))}</p></div>`;
}

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** The rules for the votive Masses of the week (1962 Missal). */
function weekIntro() {
  return `<div class="vt-intro"><p>${esc(t('They may be said on any free day; the Missal gives each a day of the week. Votive Masses of the IV class: no Gloria, except the Angels and Our Lady on Saturday, and no Creed.'))} <span class="rule-n">n. 389</span></p></div>`;
}

function renderList() {
  $('votive-title').textContent = t('Votive Masses');
  $('votive-meta').textContent = '';
  $('votive-text').innerHTML = '';
  $('vt-langs').hidden = true;
  $('votive-back-p').hidden = true;
  const label = (id) => (id === 'bvm' ? t('Of Our Lady') : id === 'orationes' ? t(ORATIONES) : t(config.votiveMasses?.find((m) => m.id === id)?.label ?? id));
  // The day of the week the Missal gives each votive Mass of the week (Our Lady: Saturday).
  const day = (id) => { const d = id === 'bvm' ? 6 : config.votiveMasses?.find((m) => m.id === id)?.day; return d ? t(DAYS[d]) : ''; };
  const name = (id) => (day(id) ? `<span class="vt-name">${esc(label(id))}<small>${esc(day(id))}</small></span>` : esc(label(id)));
  $('votive-list').innerHTML = LIST.map(([head, ids]) => `<h2>${esc(t(head))}</h2>${head === 'Masses for the Dead' ? deadIntro() : ''}${head === 'Votive Masses of the week' ? weekIntro() : ''}${head === 'Votive Masses for various needs' ? needsIntro() : ''}<ul>${ids.map((id) =>
    `<li><button type="button" data-open-votive="${id}">${name(id)}<span aria-hidden="true">›</span></button></li>`).join('')}</ul>`).join('');
}

export async function renderVotive() {
  const mine = ++seq;
  if (!state.votive) return renderList();
  $('votive-list').innerHTML = '';
  $('vt-langs').hidden = false;
  if (state.votive === 'orationes') return renderOrationes(mine);
  const id = state.votive === 'bvm' ? bvmForm() : state.votive;
  const entry = config.votiveMasses?.find((m) => m.id === id) ?? config.votiveMasses?.[0];
  $('votive-back-p').hidden = id.startsWith('first-');
  const first = id.startsWith('first-'); // the feast's Mass, in the 1962 Missal
  const version = !first && config.versions.find((v) => v.id === state.version)?.mass ? state.version : '1962';
  const langId = lang(state.lang).mass ? state.lang : 'en';
  $('votive-title').textContent = state.votive === 'bvm' ? t('Of Our Lady') : t(entry?.label ?? '');
  $('votive-meta').textContent = '';
  const out = $('votive-text');
  out.innerHTML = `<p class="msg">${t('Loading…')}</p>`;
  let data;
  let shown = langId;
  // The form for the season of the day shown (the votive Masses and the Commons have one for
  // Septuagesima to Easter and one for Eastertide); else the form of the rest of the year.
  const season = votiveSeason(state.date);
  const tries = [[version, langId], ['1962', 'en']].flatMap(([v, l]) => [...(season ? [[v, l, `${entry.id}.${season}`]] : []), [v, l, entry.id]]);
  for (const [v, l, f] of tries) {
    try { data = await getJson(`data/votive/${v}/${l}/${f}.json`); shown = l; break; } catch { /* the next */ }
  }
  if (!data) {
    if (mine === seq) out.innerHTML = `<p class="msg">${t('No texts for this day on this site.')}</p>`;
    return;
  }
  if (mine !== seq) return;
  const L = lang(shown);
  $('vt-native').textContent = L.label;
  for (const b of document.querySelectorAll('#vt-langs button')) b.setAttribute('aria-pressed', String(b.dataset.vtlang === display));
  const form = data.season ? ` · ${esc(t('Form for {season} ({date})', { season: t(SEASON_LABEL[data.season]), date: state.date }))}` : '';
  $('votive-meta').innerHTML = `<span lang="la">${esc(data.header.title)}</span> · ${esc(config.versions.find((v) => v.id === version)?.label ?? version)}${form}`;
  out.innerHTML = sectionsHtml({ sections: data.sections }, null, L, false, 'v');
  out.className = `text votive-text ${display === 'both' ? 'both' : `only-${display}`}`;
}

async function renderOrationes(mine) {
  $('votive-back-p').hidden = false;
  $('votive-title').textContent = t(ORATIONES);
  $('votive-meta').textContent = '';
  const out = $('votive-text');
  out.innerHTML = `<p class="msg">${t('Loading…')}</p>`;
  let data;
  try { data = await getJson('votive/orationes-diversae.json'); } catch { /* below */ }
  if (mine !== seq) return;
  if (!data) { out.innerHTML = `<p class="msg">${t('No texts for this day on this site.')}</p>`; return; }
  const L = lang('en');
  $('vt-native').textContent = L.label;
  for (const b of document.querySelectorAll('#vt-langs button')) b.setAttribute('aria-pressed', String(b.dataset.vtlang === display));
  $('votive-meta').innerHTML = `<span lang="la">${esc(data.header.title)}</span> · ${esc(t('Roman Missal, 1962'))}`;
  out.innerHTML = sectionsHtml({ sections: data.sections }, null, L, false, 'v');
  out.className = `text votive-text ${display === 'both' ? 'both' : `only-${display}`}`;
}

export function initVotive(open) {
  // A Mass from the list; the back button returns to the list.
  $('votive-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-votive]');
    if (b) open(b.dataset.openVotive);
  });
  $('votive-back').onclick = () => open('');
  for (const b of document.querySelectorAll('#vt-langs button')) {
    b.onclick = () => { display = b.dataset.vtlang; store.set('votiveDisplay', display); renderVotive(); };
  }
}
