// Settings → My church: the titular (patron) of one's church and the anniversary of its dedication.
// Both are feasts of the I class in that church (1960 rubrics, table of liturgical days). The app
// does not rebuild the Office around them: on their day a quiet line under the feast names them,
// with the Mass of their Common; when the day is already of the I class, it says to check where the
// local feast goes (it is moved).
import { config, state } from './state.js';
import { $, esc, store } from './util.js';
import { t } from './ui.js';

const get = () => { try { return JSON.parse(store.get('myChurch', '{}')) || {}; } catch { return {}; } };
const md = (iso) => (/^\d{4}-\d\d-\d\d$/.test(iso || '') ? iso.slice(5) : '');

/** The Masses a titular may take: Our Lady, St Joseph, and the Commons. */
const masses = () => [['', t('Its own Mass (in the Missal)')], ['bvm', t('Of Our Lady')], ['joseph', t('Of St Joseph')],
  ...(config?.votiveMasses || []).filter((m) => m.group === 'commons').map((m) => [m.id, t(m.label)])];

/** The line under the day's feast, if today is the titular or the dedication of the reader's church. */
export function renderChurch(date, today) {
  const line = $('churchline');
  const c = get();
  const items = [];
  const high = /\bI\. ?classis|Duplex I\b/i.test(today?.rank || '');
  const open = (id, label) => `<button type="button" class="linkbtn" data-church-mass="${id}">${esc(label)}</button>`;
  if (c.name && md(c.date) === date.slice(5)) {
    const m = masses().find(([id]) => id === (c.mass || ''));
    items.push(`<span>⛪ ${esc(t('In your church: the feast of the titular, {name} (I class, if the church is consecrated or solemnly blessed; Gloria and Creed).', { name: c.name }))}${c.mass ? ` ${esc(t('Mass:'))} ${open(c.mass, m?.[1] ?? c.mass)}` : ''}</span>`);
  }
  if (md(c.dedication) === date.slice(5)) {
    items.push(`<span>⛪ ${esc(t('In your church: the anniversary of its dedication (I class, if the church is consecrated; Gloria and Creed).'))} ${esc(t('Mass:'))} ${open('c8', t('Dedication of a Church: Terribilis'))}</span>`);
  }
  if (items.length && high) items.push(`<span class="church-check">${esc(t('Today is already a day of the I class: check the rules of precedence, which may move your feast to another day.'))}</span>`);
  line.hidden = !items.length;
  line.innerHTML = items.join('');
}

/** Settings → My church. */
export function initChurch(rerender) {
  const draw = () => {
    const c = get();
    $('church-name').value = c.name || '';
    $('church-date').value = c.date || '';
    $('church-ded').value = c.dedication || '';
    $('church-mass').innerHTML = masses().map(([id, label]) => `<option value="${id}"${(c.mass || '') === id ? ' selected' : ''}>${esc(label)}</option>`).join('');
  };
  const save = () => {
    store.set('myChurch', JSON.stringify({ name: $('church-name').value.trim(), date: $('church-date').value, mass: $('church-mass').value, dedication: $('church-ded').value }));
    rerender();
  };
  for (const id of ['church-name', 'church-date', 'church-mass', 'church-ded']) $(id).onchange = save;
  $('churchline').addEventListener('click', (e) => {
    const b = e.target.closest('[data-church-mass]');
    if (b) window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'votive', votive: b.dataset.churchMass } }));
  });
  draw();
  return draw;
}
