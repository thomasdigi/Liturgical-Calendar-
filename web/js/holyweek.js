// Holy Week in the 1962 and Dominican Masses: the reformed rite of 1955 (the default) or the rite from
// before 1955. Each day from Palm Sunday to Holy Saturday asks which to show.
//  - 1962: the old rite is the Mass of the 1954 version (Divino Afflatu) of the same day.
//  - Dominican (op1962): the old rite as the Dominican Missal of 1939 prints it (web/holyweek/op1939/,
//    the Latin from dominicanrite.com's transcription; the English from Divinum Officium, the
//    Douay-Rheims Bible and this site's own translation).
import { easter } from './easter.js';
import { state } from './state.js';
import { esc, store } from './util.js';
import { t } from './ui.js';

const KEYS = ['Quad6', 'Quad6m', 'Quad6t', 'Quad6w', 'Quad6h', 'Quad6f', 'Quad6s']; // Palm Sunday … Holy Saturday
const DAY = 86_400_000;

/** The versions that offer the old Holy Week. */
export const OLD_HOLY_WEEK = ['1962', 'op1962'];

/** The day's key in Holy Week (1962 and Dominican versions only), or null. */
export function holyWeekKey(date = state.date, version = state.version) {
  if (!OLD_HOLY_WEEK.includes(version) || !date) return null;
  const e = easter(+date.slice(0, 4));
  const n = Math.round((Date.parse(`${e}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / DAY);
  return n >= 1 && n <= 7 ? KEYS[7 - n] : null;
}

/** 'new' (the 1955 reform, as Divinum Officium has it) or 'old' (before 1955). */
export const holyWeekForm = () => (store.get('hwForm', 'new') === 'old' ? 'old' : 'new');
export const setHolyWeekForm = (form) => store.set('hwForm', form === 'old' ? 'old' : 'new');

/** The question asked on each day of Holy Week: which Holy Week to show. */
export function holyWeekChoiceHtml() {
  const form = holyWeekForm();
  const b = (id, label) => `<button type="button" data-hw-form="${id}" aria-pressed="${form === id}">${esc(t(label))}</button>`;
  return `<div class="hw-choice" role="group" aria-label="${esc(t('Which Holy Week?'))}">
    <span class="hw-q">${esc(t('Which Holy Week?'))}</span>
    <span class="seg">${b('new', 'New (1955 reform)')}${b('old', 'Old (before 1955)')}</span>
  </div>`;
}

const cache = new Map();
/** The old rite of the day: { title, source, sections } (sections as in a built part). */
export async function loadOldHolyWeek(key) {
  if (!cache.has(key)) {
    cache.set(key, fetch(`holyweek/op1939/${key}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    }));
  }
  try { return await cache.get(key); } catch (e) { cache.delete(key); throw e; }
}
