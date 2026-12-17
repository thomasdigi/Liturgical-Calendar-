// "Jump to…" at the top (Settings → Appearance, off by default): once the controls have scrolled
// away, the existing "Jump to…" menu stays at the top of the screen and names the part being read.
// No new button: it is the same menu, only kept in reach.
import { $, store } from './util.js';
import { state } from './state.js';
import { t } from './ui.js';

const on = () => !!$('jump-pin') && store.get('jumpPin', 'off') === 'on'; // the setting was taken out of Settings
let frame = 0;

/** The part being read: the last section with a name whose top has passed the top of the screen. */
function current(top) {
  let name = '';
  for (const el of $('text').querySelectorAll('section[data-jump]')) {
    if (el.getBoundingClientRect().top > top + 90) break;
    name = el.dataset.jump;
  }
  return name;
}

function update() {
  frame = 0;
  const jump = $('jump');
  const first = jump?.options[0];
  if (!first) return;
  const label = jump.closest('label');
  const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar')) || 0;
  // Float once the menu's own place in the controls has gone above the top of the screen.
  const home = (label.parentElement.getBoundingClientRect().bottom);
  const float = on() && state.page === 'day' && !jump.disabled && home < top;
  document.body.classList.toggle('jump-float', float);
  const name = float ? current(top) : '';
  first.textContent = name || t('Jump to…');
}

export function initJumpBar() {
  const box = $('jump-pin');
  if (box) {
    box.checked = on();
    box.onchange = () => { store.set('jumpPin', box.checked ? 'on' : 'off'); update(); };
  }
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  window.addEventListener('resize', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
}
