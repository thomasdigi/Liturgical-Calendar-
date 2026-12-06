// Bookmarks and sharing: two quiet buttons under the title of the Mass or Hour on screen.
// The star keeps this Mass or Hour (date, calendar, version, language) in a list in this browser,
// opened from the menu ("Bookmarks", shown once there is one). Share sends its link.
import { $, esc, store } from './util.js';
import { t } from './ui.js';

const KEY = 'bookmarks';
const list = () => { try { return JSON.parse(store.get(KEY, '[]')) || []; } catch { return []; } };
const save = (l) => { store.set(KEY, JSON.stringify(l)); showMenuItem(); };
/** The page on screen as a link (the address bar holds every choice). */
const here = () => location.search;
const same = (q) => (b) => b.q === q;

const STAR = (on) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const SHARE = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4 4 4M6 12v7h12v-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** The two buttons, for under the part's title. */
export function partActionsHtml() {
  const on = list().some(same(here()));
  return `<p class="partactions"><button type="button" class="icon-btn quiet" id="bm-toggle" aria-pressed="${on}" aria-label="${esc(t(on ? 'Remove bookmark' : 'Bookmark'))}" data-tip="${esc(t(on ? 'Remove bookmark' : 'Bookmark'))}">${STAR(on)}</button>` +
    `<button type="button" class="icon-btn quiet" id="share-btn" aria-label="${esc(t('Share'))}" data-tip="${esc(t('Share'))}">${SHARE}</button></p>`;
}

/** Wire the buttons drawn by partActionsHtml (after each drawing of the text). */
export function wirePartActions() {
  const bm = $('bm-toggle');
  if (bm) bm.onclick = () => {
    const q = here();
    const l = list();
    const on = l.some(same(q));
    if (on) save(l.filter((b) => b.q !== q));
    else {
      const label = [$('weekday').textContent, $('title').textContent, document.querySelector('#text .part-title .vn')?.textContent].filter(Boolean).join(' · ');
      save([{ q, label }, ...l].slice(0, 100));
    }
    bm.outerHTML = partActionsHtml().match(/<button[^]*?<\/button>/)[0];
    wirePartActions();
  };
  const sh = $('share-btn');
  if (sh) sh.onclick = async () => {
    const url = location.href;
    const title = [$('title').textContent, document.querySelector('#text .part-title .vn')?.textContent].filter(Boolean).join(' · ');
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
    } catch (e) { if (e.name === 'AbortError') return; }
    try {
      await navigator.clipboard.writeText(url);
      sh.dataset.tip = t('Link copied');
      sh.classList.add('done');
      setTimeout(() => { sh.dataset.tip = t('Share'); sh.classList.remove('done'); }, 1800);
    } catch { prompt(t('Copy this link:'), url); }
  };
}

function showMenuItem() {
  const item = $('bookmarks-open');
  if (item) item.hidden = list().length === 0;
}

function fillDialog() {
  const l = list();
  $('bm-list').innerHTML = l.length
    ? l.map((b, i) => `<li><a href="${esc(b.q)}">${esc(b.label)}</a><button type="button" class="drawer-close" data-del="${i}" aria-label="${esc(t('Remove bookmark'))}">×</button></li>`).join('')
    : `<li class="hint">${esc(t('No bookmarks yet. Tap the star under the title of a Mass or Hour.'))}</li>`;
  $('bm-list').querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => {
    const now = list();
    now.splice(Number(b.dataset.del), 1);
    save(now);
    fillDialog();
  }));
}

export function initBookmarks() {
  showMenuItem();
  $('bookmarks-open').onclick = () => {
    $('menu-panel').close?.();
    fillDialog();
    $('bm-dialog').showModal();
  };
  $('bm-close').onclick = () => $('bm-dialog').close();
}
