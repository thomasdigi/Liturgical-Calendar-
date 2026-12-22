// The language of the app itself (buttons, menus, notes, dates): English, German, French,
// Spanish or Latin, chosen with the flags in Settings. It never changes the texts of the Mass
// and Office (their language is the "Language" menu) nor any Latin.
//
//  - t('English text', { name: value }) gives the text in the app's language ({name} filled in);
//    the dictionaries are in web/js/ui/*.js, keyed by the English. Anything missing stays English.
//  - The page's own text (index.html) is translated by recording each piece of English once at
//    start-up (see recordPage), so switching back to English restores it.
//  - fmtDate() writes dates in the app's language (Latin by hand: browsers don't know it).
import { store } from './util.js';
// Only the dictionary of the language in use is downloaded (English needs none); another is
// fetched when the reader switches language.
const DICTS = {};
async function loadDict(id) {
  if (id === 'en' || DICTS[id]) return;
  try { DICTS[id] = (await import(`./ui/${id}.js`)).default; } catch { /* offline and never fetched: English */ }
}

/** The flags of the app's languages (web/icons/flags/). */
const flagImg = (flag) => `<img src="icons/flags/${flag}.png" alt="" width="38" height="22" loading="lazy" decoding="async">`;

export const UI_LANGS = [
  { id: 'en', label: 'English', flag: 'us', locale: 'en-US', flagName: 'United States' },
  { id: 'de', label: 'Deutsch', flag: 'de', locale: 'de-DE', flagName: 'Deutschland' },
  { id: 'fr', label: 'Français', flag: 'qc', locale: 'fr-CA', flagName: 'Québec' },
  { id: 'es', label: 'Español', flag: 'mx', locale: 'es-MX', flagName: 'México' },
  { id: 'pt', label: 'Português', flag: 'br', locale: 'pt-BR', flagName: 'Brasil' },
  { id: 'la', label: 'Latina', flag: 'va', locale: 'la', flagName: 'Civitas Vaticana' },
];
export const flagSvg = (id) => flagImg(UI_LANGS.find((l) => l.id === id)?.flag ?? 'us');

let current = store.get('uiLang', 'en');
if (!UI_LANGS.some((l) => l.id === current)) current = 'en';
export const uiLang = () => current;
await loadDict(current); // before anything is drawn
const info = () => UI_LANGS.find((l) => l.id === current);

/** The app's text in its language. `vars` fill in {name} places. */
export function t(key, vars) {
  let s = DICTS[current]?.[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return s;
}

// ---------- dates ----------
const LATIN = {
  weekdays: ['Dominica', 'Feria secunda', 'Feria tertia', 'Feria quarta', 'Feria quinta', 'Feria sexta', 'Sabbatum'],
  weekdaysShort: ['Dom.', 'Fer. II', 'Fer. III', 'Fer. IV', 'Fer. V', 'Fer. VI', 'Sab.'],
  months: ['Ianuarius', 'Februarius', 'Martius', 'Aprilis', 'Maius', 'Iunius', 'Iulius', 'Augustus', 'September', 'October', 'November', 'December'],
  monthsOf: ['Ianuarii', 'Februarii', 'Martii', 'Aprilis', 'Maii', 'Iunii', 'Iulii', 'Augusti', 'Septembris', 'Octobris', 'Novembris', 'Decembris'],
  monthsShort: ['Ian.', 'Feb.', 'Mart.', 'Apr.', 'Mai.', 'Iun.', 'Iul.', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'],
};
const STYLES = {
  long: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }, // Saturday, November 14, 2026
  medium: { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }, // Sat, Nov 14, 2026
  weekday: { weekday: 'long' },
  weekdayShort: { weekday: 'short' },
  monthYear: { month: 'long', year: 'numeric' }, // November 2026
  month: { month: 'long' }, // November
  dayMonth: { month: 'short', day: 'numeric' }, // Nov 14
};
/** A number in the app's language (1.5 → "1,5" in French). */
export const fmtNum = (n, digits = 1) =>
  new Intl.NumberFormat(current === 'la' ? 'en-US' : info().locale, { maximumFractionDigits: digits }).format(n);

/** A date (YYYY-MM-DD) in the app's language. Styles: long, medium, weekday, weekdayShort, monthYear. */
export function fmtDate(iso, style = 'long') {
  const d = new Date(`${iso.length === 7 ? `${iso}-01` : iso}T12:00:00Z`);
  if (current === 'la') {
    const wd = d.getUTCDay(), day = d.getUTCDate(), m = d.getUTCMonth(), y = d.getUTCFullYear();
    switch (style) {
      case 'weekday': return LATIN.weekdays[wd];
      case 'weekdayShort': return LATIN.weekdaysShort[wd];
      case 'monthYear': return `${LATIN.months[m]} ${y}`;
      case 'month': return LATIN.months[m];
      case 'dayMonth': return `${day} ${LATIN.monthsShort[m]}`;
      case 'medium': return `${LATIN.weekdaysShort[wd]}, ${day} ${LATIN.monthsShort[m]} ${y}`;
      default: return `${LATIN.weekdays[wd]}, ${day} ${LATIN.monthsOf[m]} ${y}`;
    }
  }
  const s = d.toLocaleDateString(info().locale, { ...STYLES[style], timeZone: 'UTC' });
  // German, French and Spanish write weekdays and months in small letters mid-sentence; a heading starts with a capital.
  return style === 'long' || style === 'weekday' || style === 'monthYear' || style === 'month' ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// ---------- the page's own text ----------
/** Not translated (fixed menus marked data-t are): the texts, Latin samples, and lists the scripts fill in themselves. */
const SKIP = '#text, #month-list, #week, #results, #feastlist, #sacristan-body, #devotion-body, #dv-days, #votive-text, #votive-title, #votive-meta, #novena-list, #novenaline, #churchline, #church-mass, #lifeline, #life-body, #life-title, #life-sources, #life-other, #hours, #masschoice, #outline, #jump, #wheel-svg, #info, select:not([data-t]), [lang="la"], .fp-sample, .initials-demo, .flagmenu-list, script, style, svg';
const ATTRS = ['aria-label', 'title', 'placeholder'];
const recorded = []; // [node, attribute or null, English]

const squash = (s) => s.replace(/\s+/g, ' ').trim();
function translateKeep(en) {
  const lead = /^\s/.test(en) ? ' ' : '';
  const trail = /\s$/.test(en) ? ' ' : '';
  return lead + t(squash(en)) + trail;
}

/** Note every piece of English in the page (call once, before anything else fills it in). */
export function recordPage(root = document.body) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (n.nodeType === 1 && n.matches(SKIP)) {
        // what fills it is skipped, but its own label (aria-label…) is the page's text
        if (n.id || n.classList.contains('flagmenu-list')) for (const a of ATTRS) if (n.hasAttribute(a) && /\p{L}/u.test(n.getAttribute(a))) recorded.push([n, a, n.getAttribute(a)]);
        return NodeFilter.FILTER_REJECT;
      }
      if (n.nodeType === 1) return NodeFilter.FILTER_ACCEPT;
      return /\p{L}/u.test(n.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.nodeType === 3) recorded.push([n, null, n.data]);
    else for (const a of ATTRS) if (n.hasAttribute(a) && /\p{L}/u.test(n.getAttribute(a))) recorded.push([n, a, n.getAttribute(a)]);
  }
}

/** Every piece of the page's English (for checking the dictionaries: scripts/ui-strings.mjs). */
export const pageStrings = () => [...new Set(recorded.map(([, , en]) => squash(en)))];

/** Put the page's own text into the app's language. */
export function applyPage() {
  for (const [node, attr, en] of recorded) {
    if (!node) continue;
    if (attr) node.setAttribute(attr, translateKeep(en));
    else node.data = translateKeep(en);
  }
  document.documentElement.lang = current === 'la' ? 'la' : current;
  document.title = t('Divine Office and Mass');
}

// ---------- the flag menu (Settings) ----------
function syncFlagMenu() {
  const cur = info();
  document.getElementById('flagmenu-current').innerHTML = `<span class="flag">${flagSvg(cur.id)}</span><span>${cur.label}</span>`;
  document.querySelectorAll('#flagmenu-list button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ui === current)));
}

/** `onChange` redraws whatever the scripts wrote (the day, the month, the menus). */
export function initUi(onChange) {
  recordPage();
  const list = document.getElementById('flagmenu-list');
  list.innerHTML = UI_LANGS.map((l) =>
    `<li><button type="button" data-ui="${l.id}" aria-pressed="false" lang="${l.id}">
      <span class="flag" title="${l.flagName}">${flagSvg(l.id)}</span><span>${l.label}</span></button></li>`).join('');
  list.addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-ui]');
    if (!b) return;
    await loadDict(b.dataset.ui);
    current = b.dataset.ui;
    store.set('uiLang', current);
    document.getElementById('flagmenu').open = false;
    applyPage();
    syncFlagMenu();
    onChange();
  });
  if (current !== 'en') applyPage();
  syncFlagMenu();
}
