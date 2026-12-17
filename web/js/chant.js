// Gregorian chant: draws the GABC chant notation in a part as musical notation (SVG), using
// exsurge (MIT License; shipped with Divinum Officium), loaded only when chant is shown.

// The player (web/js/chantplay.js) is loaded with the first chant drawn.
let player = null;
import { isGospelCanticle, splitPsalm, versesHtml } from './psalmtext.js';
import { t } from './ui.js';
import { store } from './util.js';

/** Settings → Chant: the psalm tones in notes (default), or the first verse in notes and the rest as text. */
export const psalmNotes = () => store.get('psalmNotes', 'on') !== 'off';

let loading = null;
function loadExsurge() {
  if (window.exsurge) return Promise.resolve(window.exsurge);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'vendor/exsurge.js';
    s.onload = () => (window.exsurge ? resolve(window.exsurge) : reject(new Error('exsurge did not load')));
    s.onerror = () => reject(new Error('Could not load the chant notation (vendor/exsurge.js)'));
    document.head.append(s);
  });
  return loading;
}

/** Header lines of a GABC source ("name:…;", "initial-style:0;"), before "%%". */
function header(src) {
  const out = {};
  const head = src.includes('%%') ? src.split('%%')[0] : '';
  for (const line of head.split('\n')) {
    const m = /^\s*([\w-]+)\s*:\s*(.*?);?\s*$/.exec(line);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

function draw(ex, src, source, target) {
  const h = header(src);
  const ctxt = new ex.ChantContext();
  // Single quotes only: the font goes into SVG attributes.
  ctxt.lyricTextFont = (getComputedStyle(document.body).fontFamily || 'Georgia, serif').replace(/"/g, "'");
  ctxt.lyricTextSize *= 1.15;
  ctxt.dropCapTextFont = ctxt.lyricTextFont;
  ctxt.annotationTextFont = ctxt.lyricTextFont;
  ctxt.spaceBetweenSystems = 0;
  const dropCap = h['initial-style'] !== '0';
  const mapping = ex.Gabc.createMappingsFromSource(ctxt, src);
  const score = new ex.ChantScore(ctxt, mapping, dropCap);
  if (dropCap && h.annotation) score.annotation = new ex.Annotation(ctxt, h.annotation);
  return new Promise((resolve) => {
    score.performLayoutAsync(ctxt, () => {
      // The column's width (the target may be empty or still narrow from an earlier layout).
      const width = source.parentElement.clientWidth || target.clientWidth;
      lastWidth = width;
      score.layoutChantLines(ctxt, Math.max(200, width), () => {
        target.innerHTML = score.createSvg(ctxt);
        resolve(score);
      });
    });
  });
}

/** Draw every chant inside `root`. Returns false if the notation couldn't be loaded. */
export async function renderChant(root) {
  player?.stopChant(); // a new page: stop any chant playing
  const sources = [...root.querySelectorAll('.GABC')];
  if (!sources.length) return true;
  let ex;
  try {
    [ex, player] = await Promise.all([loadExsurge(), player ?? import('./chantplay.js')]);
  } catch {
    return false;
  }
  for (const source of sources) {
    let target = source.nextElementSibling;
    if (!target?.classList.contains('GCHANT')) {
      target = document.createElement('div');
      target.className = 'GCHANT';
      source.after(target);
    }
    // Psalm tones as text: the first verse in notes, the others marked for singing.
    let src = source.textContent;
    const after = target.nextElementSibling?.classList.contains('ps-text') ? target.nextElementSibling : null;
    const split = psalmNotes() ? null : splitPsalm(src);
    if (split) src = split.first;
    try {
      const score = await draw(ex, src, source, target);
      source.hidden = true; // the notation replaces the GABC text
      player.addPlayer(source, target, score, {
        play: t('Listen'), stop: t('Stop'), speed: t('Speed'), loop: t('Repeat'), first: t('The first note'),
      });
    } catch {
      source.hidden = false; // couldn't draw this one: leave the text
      continue;
    }
    if (split) {
      const box = after || document.createElement('div');
      box.className = 'ps-text';
      box.lang = 'la';
      box.innerHTML = versesHtml(split.verses);
      if (!after) target.after(box);
      if (isGospelCanticle(source.textContent)) box.dataset.canticle = '1';
    } else after?.remove();
  }
  const texts = [...root.querySelectorAll('.ps-text')];
  root.querySelectorAll('.ps-key').forEach((k) => k.remove());
  if (texts.length) {
    const key = document.createElement('p');
    key.className = 'ps-key';
    key.innerHTML = `${t('The psalms: the first verse in notes, the others as text marked for singing.')} `
      + `<b>${t('Bold')}</b>: ${t('the accented syllables')}; <i>${t('italics')}</i>: ${t('the preparatory syllables')}; `
      + `†: ${t('the flex (the voice drops after the last accent before it)')}; *: ${t('the pause in the middle')}.`
      + (texts.some((x) => x.querySelector('.ps-brace')) ? ` <span class="ps-brace"><b>fú</b><b>e</b></span>ro: ${t('a line over two bold syllables: the notes of the accent are divided between them.')}` : '')
      + (texts.some((x) => x.dataset.canticle) ? ` ${t('In the Benedictus, Magnificat and Nunc dimittis every verse begins with the intonation.')}` : '')
      + ` <button type="button" class="linklike" id="ps-notes-on">${t('Show the notes of the psalms')}</button>`;
    // Before the first psalm's player bar (bar, GABC source, drawing, text).
    const drawing = texts[0].previousElementSibling;
    const src0 = drawing?.previousElementSibling;
    const bar = src0?.previousElementSibling?.classList.contains('chantplay') ? src0.previousElementSibling : src0;
    (bar || texts[0]).before(key);
    key.querySelector('#ps-notes-on').onclick = () => window.dispatchEvent(new CustomEvent('psalm-notes', { detail: true }));
  }
  return true;
}

/**
 * Redraw the chant whenever the room for it changes: turning the phone, resizing the window,
 * or a change of layout. (It is drawn to fit the width it has when drawn.)
 */
let resizeTimer = null;
let lastWidth = 0;
function watchWidth() {
  const text = document.getElementById('text');
  if (!text || !window.ResizeObserver) return;
  new ResizeObserver(() => {
    const col = text.querySelector('.GCHANT')?.parentElement;
    const w = col ? col.clientWidth : 0;
    if (!w || Math.abs(w - lastWidth) < 20) return;
    lastWidth = w;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => renderChant(text), 200);
  }).observe(text);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchWidth);
else watchWidth();
