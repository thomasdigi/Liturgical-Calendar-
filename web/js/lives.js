// "Life of the saint": the day page's button and the pop-up with the saint's life, from the
// historical lessons of the Breviary and the Roman Martyrology (web/lives/, built by scripts/lives.ts
// from Divinum Officium's texts).
import { lifeKey } from './lifekey.js';
import { shownLangId, state } from './state.js';
import { $, esc } from './util.js';
import { t } from './ui.js';

/** The Proper of the Saints each version uses (the Roman one is searched too). */
const FOLDER = { op1962: 'SanctiOP', m1963: 'SanctiM', c1951: 'SanctiCist', cav: 'SanctiCist' };

let index = null;
const loadIndex = () => (index ??= fetch('lives/index.json').then((r) => (r.ok ? r.json() : {})).catch(() => { index = null; return {}; }));
const lives = new Map();
const loadLife = (id) => {
  if (!lives.has(id)) lives.set(id, fetch(`lives/${id}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { lives.delete(id); throw e; }));
  return lives.get(id);
};

/** The lives for the day's feast and its commemorations: [{ id, title }]. */
export async function livesFor(day, header = day.header) {
  const idx = await loadIndex();
  const folders = [FOLDER[day.version], 'Sancti'].filter(Boolean);
  const titles = [header.title, ...header.commemorations, ...(day.ordo?.office?.commemorations ?? []), ...(day.ordo?.mass?.commemorations ?? [])];
  const out = [];
  for (const title of titles) {
    const k = lifeKey(title);
    const id = folders.map((f) => idx[f]?.[k]).find(Boolean);
    if (id && !out.some((x) => x.id === id)) out.push({ id, title });
  }
  return out;
}

/** The text in the language shown (or its main language), else English, else Latin. */
function pick(obj, latin) {
  if (!obj) return null;
  if (latin) return obj.la ?? null;
  const L = shownLangId();
  return obj[L] ?? obj[L.split('-')[0]] ?? obj.en ?? obj.la ?? null;
}
const isLatin = () => shownLangId().startsWith('la');
const isSaint = (title) => /(^|\s)(S|Ss|SS|B|Bb)\.|Sanct|Beat/.test(title) && !/^(In )?(Octava|Vigilia|Dedicatione)/i.test(title);

/** "S. Petri Chrysologi Episcopi Confessoris et Ecclesiæ Doctoris" → "S. Petri Chrysologi". */
const shortName = (title) =>
  title.replace(/^Commemoratio\s+/i, '')
    .replace(/,?\s+(Episcop|Pap|Confessor|Virgin|Martyr|Mártyr|Abbat|Vidu|Presbyter|Reg[ií]s|Imperator|Ecclesi|Doctor|Apostol|Evangelist|Diacon|Ordinis|Fundator|Protomartyr|Matris|Patris|Sponsi|Pœnitent|Pœniténtis)\S*.*$/i, '')
    .trim();

let seq = 0;
/** Shows the buttons under the day's title (none when the day has no saint with a life). */
export async function showLives(day, header) {
  const line = $('lifeline');
  const mine = ++seq;
  line.hidden = true;
  line.innerHTML = '';
  let found = [];
  try { found = await livesFor(day, header); } catch { /* offline: no button */ }
  if (mine !== seq || !found.length) return;
  line.innerHTML = found.map((f, i) => {
    const label = isSaint(f.title) ? t('Life of the saint') : t('History of the feast');
    const who = found.length > 1 || lifeKey(f.title) !== lifeKey(header.title) ? `: <span lang="la">${esc(shortName(f.title))}</span>` : '';
    return `<button type="button" class="lifebtn" data-life="${i}">${esc(label)}${who}</button>`;
  }).join('');
  line.hidden = false;
  line.querySelectorAll('[data-life]').forEach((b) => { b.onclick = () => openLife(found[+b.dataset.life].id); });
}

let latin = false;
async function openLife(id) {
  const dlg = $('life-dialog');
  latin = isLatin();
  $('life-title').textContent = t('Loading…');
  $('life-body').innerHTML = '';
  $('life-lang').hidden = true;
  if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
  let life;
  try { life = await loadLife(id); } catch {
    $('life-title').textContent = t('Life of the saint');
    $('life-body').innerHTML = `<p>${esc(t('Could not load this life. Check your connection and try again.'))}</p>`;
    return;
  }
  const draw = () => {
    const title = pick(life.title, latin) ?? life.title.la;
    $('life-title').textContent = title.replace(/&amp;/g, '&');
    $('life-title').lang = latin || !pick(life.title) || title === life.title.la ? 'la' : '';
    const lessons = pick(life.lessons, latin);
    const short = pick(life.short, latin);
    const mart = pick(life.martyrology, latin);
    const lang = latin ? ' lang="la"' : '';
    let html = '';
    if (lessons?.length) html += `<h3>${esc(t('From the Breviary'))}</h3>${lessons.map((p) => `<p${lang}>${p}</p>`).join('')}`;
    else if (short) html += `<h3>${esc(t('From the Breviary'))}</h3><p${lang}>${short}</p>`;
    if (mart) html += `<h3>${esc(t('Martyrology'))}</h3><p${lang}>${mart}</p>`;
    html += `<p class="hint">${esc(t('From the historical lessons of the Roman Breviary (Matins) and the Roman Martyrology, as given by Divinum Officium.'))}</p>`;
    $('life-body').innerHTML = html;
    $('life-body').scrollTop = 0;
    // Switch between Latin and the language shown.
    const btn = $('life-lang');
    btn.hidden = isLatin();
    btn.textContent = latin ? t('Translation') : t('Latin');
    btn.onclick = () => { latin = !latin; draw(); };
  };
  draw();
}
