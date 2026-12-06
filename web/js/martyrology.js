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
}
