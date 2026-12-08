// Tap for the translation: with the Latin alone shown, tapping a line of the text shows its
// translation just below it for a short while (tap again, or anywhere else, to hide it).
// No button: the translation is already on the page, only hidden (see style.css, data-display).
import { $ } from './util.js';

const SHOW_FOR = 12_000; // ms
let open = null; // { box, timer }

function close() {
  if (!open) return;
  clearTimeout(open.timer);
  open.box.remove();
  open = null;
}

/** The translation of what was tapped: the matching line when the lines are paired, else the whole passage. */
function translationOf(target) {
  const col = target.closest('.col.la');
  const sec = col?.closest('section');
  const vn = sec?.querySelector(':scope > .col.vn');
  if (!vn || !vn.textContent.trim()) return null;
  const line = target.closest('.ln');
  if (line && sec.classList.contains('paired')) {
    const n = [...col.querySelectorAll(':scope > .ln')].indexOf(line);
    const other = vn.querySelectorAll(':scope > .ln')[n];
    if (other && other.textContent.trim()) return { after: line, html: other.innerHTML, lang: vn.lang, dir: vn.dir };
  }
  return { after: col, html: vn.innerHTML, lang: vn.lang, dir: vn.dir };
}

export function initPeek() {
  $('text').addEventListener('click', (e) => {
    if (document.body.dataset.display !== 'latin') return close();
    // Leave buttons, links and chant alone, and a tap that ends a text selection.
    if (e.target.closest('button, a, input, select, .peek, .gabc, [class*="chant"]') || String(getSelection?.() ?? '')) return close();
    const found = translationOf(e.target);
    const same = open && found && open.after === found.after;
    close();
    if (!found || same) return;
    const box = document.createElement('div');
    box.className = 'peek';
    box.lang = found.lang;
    if (found.dir) box.dir = found.dir;
    box.innerHTML = found.html;
    found.after.after(box);
    open = { box, after: found.after, timer: setTimeout(close, SHOW_FOR) };
  });
  // A new page, a new day or another display: nothing stays open.
  new MutationObserver(() => { if (open && !open.box.isConnected) close(); }).observe($('text'), { childList: true });
}
