// A votive Mass or a Mass for the Dead (menu → Votive Masses), built once per version and
// language under data/votive/ (src/votivemass.ts). Shown with the Latin, the translation, or both.
import { config, lang, state } from './state.js';
import { sectionsHtml } from './text.js';
import { $, esc, isoToday, store } from './util.js';
import { t } from './ui.js';
import { adventStart, easter } from './wheel.js';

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

async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

let seq = 0;
export async function renderVotive() {
  const mine = ++seq;
  const id = state.votive === 'bvm' ? bvmForm() : state.votive;
  const entry = config.votiveMasses?.find((m) => m.id === id) ?? config.votiveMasses?.[0];
  const version = config.versions.find((v) => v.id === state.version)?.mass ? state.version : '1962';
  const langId = lang(state.lang).mass ? state.lang : 'en';
  $('votive-title').textContent = state.votive === 'bvm' ? t('Of Our Lady') : t(entry?.label ?? '');
  $('votive-meta').textContent = '';
  const out = $('votive-text');
  out.innerHTML = `<p class="msg">${t('Loading…')}</p>`;
  let data;
  let shown = langId;
  try {
    data = await getJson(`data/votive/${version}/${langId}/${entry.id}.json`);
  } catch {
    try { // not built in this language or version: the 1962 English
      shown = 'en';
      data = await getJson(`data/votive/1962/en/${entry.id}.json`);
    } catch {
      if (mine === seq) out.innerHTML = `<p class="msg">${t('No texts for this day on this site.')}</p>`;
      return;
    }
  }
  if (mine !== seq) return;
  const L = lang(shown);
  $('vt-native').textContent = L.label;
  for (const b of document.querySelectorAll('#vt-langs button')) b.setAttribute('aria-pressed', String(b.dataset.vtlang === display));
  $('votive-meta').innerHTML = `<span lang="la">${esc(data.header.title)}</span> · ${esc(config.versions.find((v) => v.id === version)?.label ?? version)}`;
  out.innerHTML = sectionsHtml({ sections: data.sections }, null, L, false, 'v');
  out.className = `text votive-text ${display === 'both' ? 'both' : `only-${display}`}`;
}

export function initVotive() {
  for (const b of document.querySelectorAll('#vt-langs button')) {
    b.onclick = () => { display = b.dataset.vtlang; store.set('votiveDisplay', display); renderVotive(); };
  }
}
