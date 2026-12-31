// "Martyrology" (a button under the day's title): the saints the Roman Martyrology names for this
// day, as read at Prime the day before (the Martyrology is always read for the morrow). Latin and
// the translation, from Divinum Officium's Martyrology. Loaded only when the button is pressed.
import { readPart } from './data.js';
import { lang, shownLangId, state } from './state.js';
import { sectionsHtml } from './text.js';
import { $, esc, shift } from './util.js';
import { t } from './ui.js';

/** Open the Martyrology of the day on screen (also from the Sacristan page). */
export async function openMartyrology() {
  const dlg = $('mart-dialog');
  const body = $('mart-body');
  body.innerHTML = `<p class="msg">${esc(t('Loading…'))}</p>`;
  dlg.showModal();
  const langId = shownLangId();
  try {
    const prime = await readPart(langId, 'prime', shift(state.date, -1));
    const sec = prime.find((s) => /^Martyrolog/i.test(s.heading.latin));
    // Prime is there but without the Martyrology: not read on this day (the Sacred Triduum).
    if (!sec && prime.length) { body.innerHTML = `<p class="msg">${esc(t('The Martyrology is not read for this day.'))}</p>`; return; }
    if (!sec) throw new Error('none');
    // The section without its heading (the dialog has its own) and without the reader's rubric.
    const clean = (h) => h && h.replace(/<p class="note">\{[^}]*\}<\/p>/g, '');
    body.innerHTML = sectionsHtml({ sections: [{ ...sec, latin: clean(sec.latin), vernacular: clean(sec.vernacular), heading: { latin: '', vernacular: '' } }] }, null, lang(langId), false, 'mt');
  } catch {
    body.innerHTML = `<p class="msg">${esc(t('No texts for this day on this site.'))}</p>`;
  }
}

/** Add the button to the line under the title (after "Life of the saint"). */
export function addMartyrologyButton() {
  const line = $('lifeline');
  if (!line || $('mart-btn')) return;
  line.insertAdjacentHTML('beforeend', `<button type="button" class="lifebtn" id="mart-btn">${esc(t('Martyrology'))}</button>`);
  $('mart-btn').onclick = openMartyrology;
}

export function initMartyrology() {
  $('mart-close').onclick = () => $('mart-dialog').close();
  $('rule-close').onclick = () => $('rule-dialog').close();
}

// "Rule of St Benedict": the day's reading from the Rule, read at Prime in the Monastic and
// Cistercian Offices (Divinum Officium divides the Rule over the year; its own Latin and English).
const RULE_VERSIONS = ['m1963', 'm1963b', 'm1930', 'm1617', 'c1951', 'cav'];

export async function openRule() {
  const dlg = $('rule-dialog');
  const body = $('rule-body');
  body.innerHTML = `<p class="msg">${esc(t('Loading…'))}</p>`;
  dlg.showModal();
  const langId = shownLangId();
  try {
    const prime = await readPart(langId, 'prime', state.date);
    const sec = prime.find((s) => /^Regula/i.test(s.heading.latin));
    if (!sec) throw new Error('none');
    body.innerHTML = sectionsHtml({ sections: [{ ...sec, heading: { latin: '', vernacular: '' } }] }, null, lang(langId), false, 'rl');
  } catch {
    body.innerHTML = `<p class="msg">${esc(t('No texts for this day on this site.'))}</p>`;
  }
}

/** The button, on the Monastic and Cistercian versions only. */
export function addRuleButton() {
  const line = $('lifeline');
  if (!line || $('rule-btn') || !RULE_VERSIONS.includes(state.version)) return;
  line.insertAdjacentHTML('beforeend', `<button type="button" class="lifebtn" id="rule-btn">${esc(t('Rule of St Benedict'))}</button>`);
  $('rule-btn').onclick = openRule;
}
