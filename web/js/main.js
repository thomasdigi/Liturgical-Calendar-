// Start-up and loading: wires the controls to the state.
import { fastTipHtml, renderMonth, renderWeek } from './calendar.js';
import { initRankTips } from './ranks.js';
import { hideTip, initLongPress, initTips, toggleTip } from './tip.js';
import { defaultComparison, fixComparison, openInfo, syncControls, syncMasses, syncOffice, updateUrl } from './controls.js';
import { fetchDay, fetchPart, nearestBuiltDay, skeletonAfter } from './data.js';
import { clearRecent, renderRecent, runFeastSearch, runSearch, syncSearchOptions } from './search.js';
import { initA11y, reducedMotion } from './a11y.js';
import { RANGE, avail, calendarHas, clampDate, comboBuilt, config, currentPartId, day, maxSizeIndex, params, setAvail, setConfig, setDay, setRANGE, shownLangId, sizeIndex, state, versionHasMass, rubricsFor, riteOf, slavonicOn, DAY_RITES } from './state.js';
import { render, setPendingScroll } from './text.js';
import { BOOK_RITES, PARVUM_RITES, bookOn, parvumOn, renderBook, setPlace } from './bookrite.js';
import { renderWheel } from './wheel.js';
import { initYear, renderYear } from './yearpage.js';
import { initSaints, renderSaint, renderSaints } from './saintspage.js';
import { initOffline, offlineHint, syncNetState } from './offline.js';
import { scrollToTarget } from './outline.js';
import { initSettings, syncSettingsText } from './settings.js';
import { restorePlace, trackReading } from './lastread.js';
import { initTheme } from './theme.js';
import { initTypography } from './typography.js';
import { fmtDate, initUi, t } from './ui.js';
import { initReport } from './report.js';
import { initAngelus } from './angelus.js';
import { initDevotions, renderDevotionBody } from './devotions.js';
import { initVotive, renderVotive } from './votivepage.js';
import { initMartyrology } from './martyrology.js';
import { initBeforeOffice } from './beforeoffice.js';
import { initPriest } from './priest.js';
import { initBookmarks } from './bookmarks.js';
import { initNovenas } from './novenas.js';
import { initChurch } from './mychurch.js';
import { initMassForm } from './massform.js';
import { initAnalytics, trackEvent, trackPage } from './analytics.js';
import { initPsalms } from './psalms.js';
import { $, isoToday, monthOf, shift, store } from './util.js';
import { initRuleLinks } from './rulelinks.js';
import { initPeek } from './peek.js';
import { initJumpBar } from './jumpbar.js';

export async function init() {
  // Both settings files at once (index.html already asked for them while the page loaded).
  const availReq = fetch('data/available.json').then((res) => (res.ok ? res.json() : null)).catch(() => null);
  try {
    setConfig(await (await fetch('data/config.json')).json());
  } catch {
    $('title').textContent = t('Could not load settings');
    return;
  }
  const available = await availReq; // (none on the local server: everything available)
  if (available) {
    setAvail(available);
    setRANGE({ first: avail.first, last: avail.last });
    state.date = clampDate(state.date);
  }
  const has = (list, id) => list.some((x) => x.id === id);
  if (!has(config.calendars, state.calendar)) state.calendar = config.calendars[0].id;
  if (!has(config.versions, state.version)) state.version = config.versions[0].id;
  if (!has(config.languages, state.lang)) state.lang = config.defaultLanguage ?? 'en';
  if (!has(config.languages, state.altLang)) state.altLang = config.fallbackLanguage;
  if (state.hour !== 'all' && !has(config.hours, state.hour)) state.hour = config.hours[0].id;
  if (!calendarHas(state.calendar, state.version)) state.calendar = config.calendars[0].id;
  if (!comboBuilt(state.calendar, state.version)) {
    const [c, v] = Object.keys(avail.combos)[0].split('/');
    state.calendar = c; state.version = v;
  }
  if (RANGE) Object.assign($('date'), { min: RANGE.first, max: RANGE.last });
  initAnalytics(config);

  $('calendar').onchange = (e) => { state.calendar = e.target.value; store.set('calendar', state.calendar); syncControls(); load(); };
  $('version').onchange = (e) => {
    const v = e.target.value, rite = riteOf(state.version);
    // The Little Office of Our Lady (Version menu): Dominican, Cistercian as a book; Roman as the votive office.
    if (v === 'parvum' && PARVUM_RITES.includes(rite) && !bookOn()) { state.parvum = rite; store.set('parvum', rite); syncControls(); load(); return; }
    if (v === 'parvum-monastic' && rite === 'roman' && !bookOn()) { state.parvum = 'monastic'; store.set('parvum', 'monastic'); if (state.office === 'parvum') state.office = 'day'; syncControls(); load(); return; }
    if (v === 'parvum' && rite === 'roman' && !bookOn()) { // not the Ambrosian or Sarum book's own
      state.office = 'parvum'; state.view = 'office'; // the version stays as chosen
      if (!['matins', 'lauds', 'prime', 'terce', 'sext', 'none', 'vespers', 'compline'].includes(state.hour)) state.hour = 'matins';
      syncControls(); load(); return;
    }
    if (parvumOn()) { state.parvum = ''; store.set('parvum', ''); }
    else if (bookOn()) { setPlace({ ed: v, part: '' }); load(); return; } // an edition of the Ambrosian or Sarum books
    if (state.office === 'parvum') state.office = 'day';
    state.version = e.target.value; store.set('version', state.version); store.set(`version:${state.slavonic && riteOf(state.version) === 'roman' ? 'slavonic' : riteOf(state.version)}`, state.version); syncControls(); load();
  };
  // The rite: Roman, Dominican and Cistercian show the day's texts (each with its own versions);
  // the Ambrosian and Sarum show their books on the same page; Slavonic is the Roman rite in Slavonic.
  $('rite').onchange = (e) => openRite(e.target.value);
  window.addEventListener('open-rite', (e) => openRite(e.detail));
  $('lang').onchange = (e) => { state.lang = e.target.value; store.set('lang', state.lang); syncControls(); load(); };
  document.querySelectorAll('#display button').forEach((b) => (b.onclick = () => {
    if (b.disabled) return;
    if (slavonicOn()) { // Slavonic, Slavonic and Latin, Slavonic and the language chosen
      state.slvMode = { latin: 'slv', vernacular: 'latin', both: 'native' }[b.dataset.display];
      store.set('slvMode', state.slvMode); syncControls(); render(); return;
    }
    state.display = b.dataset.display; store.set('display', state.display); syncControls();
  }));
  document.querySelectorAll('#layout button').forEach((b) => (b.onclick = () => {
    if (b.disabled) return;
    state.layout = b.dataset.layout; store.set('layout', state.layout); syncControls();
  }));
  document.querySelectorAll('#massmode button[data-mass]').forEach((b) => (b.onclick = () => {
    if (b.disabled) return;
    state.massMode = b.dataset.mass; store.set('massMode', state.massMode); syncControls(); render();
  }));
  $('office').onchange = (e) => { state.office = e.target.value; syncControls(); render(); };
  $('compare').onclick = () => {
    state.compare = !state.compare;
    if (state.compare) trackEvent('feature/compare');
    if (state.compare && !state.cmpVersion) defaultComparison();
    syncControls(); render();
  };
  $('cmp-calendar').onchange = (e) => { state.cmpCalendar = e.target.value; fixComparison(); syncControls(); render(); };
  $('cmp-version').onchange = (e) => { state.cmpVersion = e.target.value; fixComparison(); syncControls(); render(); };
  $('outline').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-target]');
    if (b) scrollToTarget(b.dataset.target);
  });
  $('chant').onclick = () => {
    if ($('chant').disabled) return;
    state.chant = !state.chant; store.set('chant', state.chant ? 'on' : 'off'); syncControls(); render();
    if (state.chant) trackEvent('feature/chant');
  };
  // Buttons on the Sacristan page open the Mass or an Hour of the day.
  $('sacristan-body').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-open]');
    if (!b) return;
    state.page = 'day';
    state.office = 'day';
    if (b.dataset.open === 'mass') state.view = 'mass';
    else { state.view = 'office'; state.hour = b.dataset.open; }
    store.set('view', state.view);
    syncControls(); load(); window.scrollTo(0, 0);
  });
  // The outline bar sticks below the top bar, whose height depends on the screen.
  if (window.ResizeObserver) {
    // The top bar always stays; the controls below it stay too on wide screens (scroll away on phones).
    const bars = () => {
      const app = $('appbar').offsetHeight;
      const top = document.querySelector('.top');
      const sticky = getComputedStyle(top).position === 'sticky';
      document.documentElement.style.setProperty('--appbar', `${app}px`);
      document.documentElement.style.setProperty('--topbar', `${app + (sticky ? top.offsetHeight : 0)}px`);
    };
    const ro = new ResizeObserver(bars);
    ro.observe(document.querySelector('.top'));
    ro.observe($('appbar'));
  }
  $('searchform').onsubmit = (e) => { e.preventDefault(); runFeastSearch(); runSearch(); trackEvent('feature/search'); };
  // Feasts and saints appear as you type; tap one to open its day.
  let feastTimer;
  $('q').addEventListener('input', () => { clearTimeout(feastTimer); feastTimer = setTimeout(runFeastSearch, 250); });
  // Recent searches: tap one to search again.
  renderRecent();
  $('recent-list').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-q]');
    if (!b) return;
    $('q').value = b.dataset.q;
    runFeastSearch(); runSearch();
  });
  $('recent-clear').onclick = clearRecent;
  $('feastlist').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-date]');
    if (!b) return;
    state.page = 'day';
    syncControls();
    go(b.dataset.date);
    window.scrollTo(0, 0);
  });
  // The menu (left panel) asks for a page: the Sacristan page or a devotion.
  window.addEventListener('open-page', (e) => {
    state.page = e.detail.page;
    if (e.detail.devotion) { state.devotion = e.detail.devotion; state.appendix = e.detail.appendix ?? ''; }
    if (e.detail.votive !== undefined) state.votive = e.detail.votive;
    if (e.detail.saint) state.saint = e.detail.saint;
    syncControls(); load(); window.scrollTo(0, 0);
  });
  // A saint's page opens a day (its Office and Mass).
  window.addEventListener('open-day', (e) => openFromYear(e.detail.date));
  initSaints();
  // Top bar: Today goes back to today's texts from any page.
  $('appbar-today').onclick = () => {
    const was = state.page;
    state.page = 'day';
    if (was !== 'day') { state.date = clampDate(isoToday()); syncControls(); load(); window.scrollTo(0, 0); } else go(isoToday());
  };
  // Top bar: search opens (or closes) the search page; the menu opens the left panel.
  $('search-btn').onclick = () => {
    state.page = state.page === 'search' ? 'day' : 'search';
    syncControls(); load(); window.scrollTo(0, 0);
  };
  $('results').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-hit]');
    if (b) openHit(JSON.parse(b.dataset.hit));
  });
  $('masschoice').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-n]');
    if (!b) return;
    state.massN = Number(b.dataset.n); syncMasses(); updateUrl(); render();
  });
  document.querySelectorAll('#view button').forEach((b) => (b.onclick = () => {
    if (b.disabled) return;
    state.view = b.dataset.view; store.set('view', state.view);
    if (state.view === 'mass') state.compare = false; // Compare is for the Office only
    syncControls(); load();
  }));
  document.querySelectorAll('#page button').forEach((b) => (b.onclick = () => {
    state.page = b.dataset.page; syncControls(); load(); window.scrollTo(0, 0);
  }));
  $('month-prev').onclick = () => { const [y, m] = monthOf(state.date).split('-').map(Number); go(new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 10)); };
  $('month-next').onclick = () => { const [y, m] = monthOf(state.date).split('-').map(Number); go(new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10)); };
  const openDay = (e) => {
    const b = e.target.closest('button[data-date]');
    if (!b || b.disabled) return;
    if (!b.dataset.monthGo) state.page = 'day'; // "Go to {month}" stays on the month page
    go(b.dataset.date);
  };
  // "1st Friday" / "1st Saturday" in the month list: that page (before the day's own button gets the click).
  const openFirst = (e) => {
    const m = e.target.closest('[data-first]');
    if (!m || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault(); e.stopPropagation();
    window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'votive', votive: m.dataset.first } }));
  };
  $('month-list').addEventListener('click', openFirst, true);
  $('month-list').addEventListener('keydown', openFirst, true);
  $('month-list').addEventListener('click', openDay);
  $('month-today').onclick = () => go(isoToday());
  initYear(openFromYear);
  // The feast's name on the day page opens its page; its dates open those days.
  const openFeast = () => {
    if (!day) return;
    state.feastDate = state.date;
    state.page = 'feast';
    trackEvent('feature/feast-page');
    syncControls(); load(); window.scrollTo(0, 0);
  };
  $('title').addEventListener('click', openFeast);
  $('title').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFeast(); } });
  $('feast-back').onclick = () => { state.page = 'day'; syncControls(); load(); window.scrollTo(0, 0); };
  $('feast-body').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-date]');
    if (b) openFromYear(b.dataset.date);
  });
  $('wheel-prev').onclick = () => go(shift(state.date, -1));
  $('wheel-next').onclick = () => go(shift(state.date, 1));
  $('week').addEventListener('click', openDay);
  document.querySelectorAll('#size button').forEach((b) => (b.onclick = () => {
    if (b.disabled) return;
    // Start from the size actually shown (it may be capped for two columns).
    state.size = Math.min(maxSizeIndex() - 2, Math.max(-2, sizeIndex() - 2 + Number(b.dataset.size)));
    store.set('textSize', String(state.size)); syncControls();
  }));
  // Turning the phone changes which text sizes fit in two columns.
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(syncControls, 200); });
  $('reading').onclick = () => {
    if (!state.reading) trackEvent('feature/reading-mode');
    state.reading = !state.reading; store.set('reading', state.reading ? 'on' : 'off'); syncControls();
  };
  $('book-part').onchange = (e) => { setPlace({ part: e.target.value }); load(); window.scrollTo(0, 0); };
  $('jump').onchange = (e) => {
    const el = document.getElementById(e.target.value);
    if (el) el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    e.target.value = '';
  };
  $('totop').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  window.addEventListener('scroll', () => { $('totop').hidden = window.scrollY < 600 || state.page === 'month' || state.page === 'search'; }, { passive: true });
  $('prev').onclick = () => go(shift(state.date, -1));
  $('next').onclick = () => go(shift(state.date, 1));
  $('date').onchange = (e) => e.target.value && go(e.target.value);
  $('alt-lang').onchange = (e) => { state.altLang = e.target.value; store.set('altLang', state.altLang); syncControls(); load(); };
  initRuleLinks();
  // The tour (web/js/tour.js): its script is loaded only when it is shown (by hand, or once on a first visit).
  const tour = () => import('./tour.js').then((m) => m.startTour());
  $('tour-start')?.addEventListener('click', () => { $('settings-panel').close?.(); tour(); });
  if (!store.get('tourSeen', '') && state.page === 'day') {
    setTimeout(() => {
      if (store.get('tourSeen', '') || state.page !== 'day' || document.querySelector('dialog[open]')) return;
      tour();
    }, 1800);
  }
  initPeek();
  initJumpBar();
  $('text').addEventListener('click', (e) => { if (e.target.closest('.info')) openInfo(e.target.closest('.info').dataset.kind); });
  $('fallback').addEventListener('click', (e) => { if (e.target.closest('.info')) openInfo('view'); });
  // Keyboard shortcuts (listed in Settings → Accessibility).
  document.addEventListener('keydown', (e) => {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable || $('info').open) return;
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const page = (p) => { state.page = p; syncControls(); load(); window.scrollTo(0, 0); };
    const k = e.key;
    if (k === 'ArrowLeft') go(shift(state.date, -1));
    else if (k === 'ArrowRight') go(shift(state.date, 1));
    else if (k === 't' || k === 'T') go(isoToday());
    else if (k === 'd' || k === 'D') page('day');
    else if (k === 'm' || k === 'M') page('month');
    else if (k === 'y' || k === 'Y') page('year');
    else if (k === '/') { e.preventDefault(); if (state.page !== 'search') $('search-btn').click(); $('q').focus(); }
    else if (k === 's' || k === 'S') $('settings-btn').click();
    else if (k === '0' && versionHasMass()) { state.page = 'day'; state.view = 'mass'; syncControls(); load(); }
    else if (/^[1-8]$/.test(k)) {
      state.page = 'day'; state.view = 'office'; state.office = 'day'; state.hour = config.hours[Number(k) - 1].id;
      syncControls(); load();
    } else return;
    store.set('view', state.view);
  });

  // Opened without naming a Mass or Hour: continue where this day was left.
  if (!params.has('view') && !params.has('hour') && state.page === 'day') restorePlace(state.date);
  syncControls();
  load();
}

/** From the Year page: open that day (its Mass or Hour as before). */
/**
 * Open a rite. Roman, Dominican, Cistercian: the day's texts in the version last used in that rite
 * (or its first version on this site), in a calendar that has it. Ambrosian, Sarum: their page.
 */
function openRite(rite) {
  // Ambrosian, Sarum: on this page, as a book (bookrite.js).
  state.bookRite = BOOK_RITES.includes(rite) ? rite : ''; store.set('bookRite', state.bookRite);
  state.parvum = ''; store.set('parvum', '');
  if (state.bookRite) {
    if (state.slavonic) { state.slavonic = false; store.set('slavonic', 'off'); }
    state.page = 'day'; syncControls(); load(); window.scrollTo(0, 0);
    return;
  }
  // Slavonic: the Roman rite (its calendars and versions) with the Slavonic Missal's text.
  const slv = rite === 'slavonic';
  if (slv !== state.slavonic) { state.slavonic = slv; store.set('slavonic', slv ? 'on' : 'off'); }
  if (slv) {
    rite = 'roman';
    if (state.view !== 'mass' && versionHasMass()) state.view = 'mass';
  }
  if (!DAY_RITES.includes(rite)) return;
  if (riteOf(state.version) !== rite || state.page === 'devotion' || (slv && !store.get('version:slavonic', ''))) {
    const mine = config.versions.map((v) => v.id).filter((v) => riteOf(v) === rite);
    // The Slavonic Missal of 1927 is of the time before 1955: Divino Afflatu first.
    const saved = store.get(`version:${slv ? 'slavonic' : rite}`, slv ? '1939' : '');
    const first = slv ? [saved, '1954', '1939'] : [saved];
    const order = [...first.filter((v) => mine.includes(v)), ...mine.filter((v) => !first.includes(v))];
    const v = order.find((x) => comboBuilt(state.calendar, x));
    if (v) state.version = v;
    else {
      const c = order.map((x) => config.calendars.find((cal) => comboBuilt(cal.id, x)) && [config.calendars.find((cal) => comboBuilt(cal.id, x)).id, x]).find(Boolean);
      if (c) [state.calendar, state.version] = c;
    }
    store.set('version', state.version); store.set('calendar', state.calendar);
  }
  if (slv) store.set('version:slavonic', state.version);
  if (state.page === 'devotion') state.page = 'day';
  syncControls(); load(); window.scrollTo(0, 0);
}

function openFromYear(date) { state.page = 'day'; syncControls(); go(date); window.scrollTo(0, 0); }

export let loadSeq = 0;

/** The devotions in the menu. Latin names stay Latin in every language of the app. */
export const DEVOTIONS = { rosary: 'Rosary', mercy: 'Divine Mercy', stations: 'Stations of the Cross', 'via-petri': 'Via Petri', angelus: 'Angelus', 'rubrics-mass': 'Mass rubrics', 'rubrics-office': 'Office rubrics', 'rubrics-op-mass': 'Dominican Mass rubrics', 'rubrics-monastic': 'Monastic Office rubrics', 'rubrics-office-old': 'Office rubrics (before 1955)', appendix: 'Breviary appendix', ritual: 'Blessings from the Ritual', 'rite-ambrosian': 'Ambrosian rite', 'rite-sarum': 'Use of Sarum', 'rite-slavonic': 'Roman rite in Slavonic', 'kalendar-op': 'Dominican calendar before 1955' };
const LATIN_NAMES = new Set(['via-petri', 'angelus']);
function renderDevotion() {
  // The rites had their own page: now on the day page, like the others (an old link).
  if (state.devotion.startsWith('rite-')) {
    const [m, ed, part] = (state.appendix || '').split(':');
    const rite = state.devotion.slice(5);
    if (BOOK_RITES.includes(rite) && part) store.set(`book:${rite}`, JSON.stringify({ [m === 'office' ? 'office' : 'mass']: { ed, part, date: state.date } }));
    state.view = m === 'office' ? 'office' : 'mass';
    openRite(rite);
    return;
  }
  if (!(state.devotion in DEVOTIONS)) state.devotion = 'rosary';
  // Rubrics of another version (an old link): the version's own, or none.
  if (state.devotion.startsWith('rubrics') && !rubricsFor().includes(state.devotion)) {
    const mine = rubricsFor();
    state.devotion = (state.devotion.includes('office') || state.devotion.includes('monastic') ? mine.find((r) => /office|monastic/.test(r)) : null) ?? mine[0] ?? 'rosary';
    state.appendix = '';
  }
  const name = DEVOTIONS[state.devotion];
  $('devotion-title').textContent = LATIN_NAMES.has(state.devotion) ? name : t(name);
  $('devotion-title').lang = LATIN_NAMES.has(state.devotion) ? 'la' : '';
  $('angelus-reminder').hidden = state.devotion !== 'angelus';
  renderDevotionBody(state.devotion);
}

/** The page shown, for the private visit counts (no dates, nothing personal). */
function pageName() {
  if (state.page === 'day') return state.view === 'mass' ? 'day/mass' : `day/office/${state.office === 'day' ? state.hour : state.office}`;
  if (state.page === 'devotion') return `devotion/${state.devotion}`;
  if (state.page === 'votive') return `votive/${state.votive}`;
  return state.page;
}

export async function load() {
  const seq = ++loadSeq;
  updateUrl();
  trackPage(pageName());
  trackEvent(`setting/version/${state.version}`, { perSession: true });
  trackEvent(`setting/calendar/${state.calendar}`, { perSession: true });
  trackEvent(`setting/text-language/${state.lang}`, { perSession: true });
  $('date').value = state.date;
  if (state.page === 'month') {
    renderMonth();
    // The wheel: tapping the ring moves the day (and the month list with it); the middle opens it.
    renderWheel((date, open) => { if (open) state.page = 'day'; if (open) syncControls(); go(date); });
    return;
  }
  if (state.page === 'search') { syncSearchOptions(); if (!$('q').value.trim()) runFeastSearch(); return; }
  // Pages opened now and then: their scripts are loaded when first opened.
  if (state.page === 'sacristan') { renderWeek(); import('./sacristan.js').then((m) => m.renderSacristan()); return; }
  if (state.page === 'devotion') { renderDevotion(); return; }
  if (bookOn()) { renderBook(); return; } // the Ambrosian or Sarum rite: no calendar yet
  if (state.page === 'year') { renderYear(openFromYear); return; }
  if (state.page === 'feast') { import('./feastpage.js').then((m) => m.renderFeast()); return; }
  if (state.page === 'votive') { renderVotive(); return; }
  if (state.page === 'saints') { renderSaints(); return; }
  if (state.page === 'saint') { renderSaint(); return; }
  renderWeek();
  const shown = shownLangId();
  const stopSkeleton = skeletonAfter($('text'));
  // The part about to be shown is almost always in the day: ask for it alongside the day's index.
  fetchPart(shown, currentPartId()).catch(() => {});
  try {
    const d = await fetchDay(shown);
    stopSkeleton();
    if (seq !== loadSeq) return;
    setDay(d);
  } catch {
    stopSkeleton();
    if (seq !== loadSeq) return;
    setDay(null);
    $('weekday').textContent = '';
    $('title').textContent = t('Not available');
    $('rank').textContent = ''; $('comm').textContent = ''; $('swatch').style.background = 'transparent';
    $('hours').innerHTML = '';
    $('fallback').hidden = true;
    $('masschoice').hidden = true;
    if (!navigator.onLine) { $('text').innerHTML = `<p class="msg">${offlineHint().trim()}</p>`; return; }
    // A friendly note, and a way out: the nearest day that is on the site.
    $('text').innerHTML = `<div class="empty">
      <p class="msg">${t(RANGE ? 'No texts for {date} in this calendar, version and language on this site.' : 'No texts for {date} in this calendar, version and language yet.', { date: fmtDate(state.date, 'long') })}</p>
      ${RANGE ? `<p class="hint">${t('This site has the days from {first} to {last}.', { first: fmtDate(RANGE.first, 'long'), last: fmtDate(RANGE.last, 'long') })}</p>` : ''}
      <p class="empty-actions" id="empty-actions"></p></div>`;
    const near = await nearestBuiltDay(shown);
    if (seq !== loadSeq) return;
    if (near) {
      $('empty-actions').innerHTML = `<button type="button" class="primary" data-go="${near}">${t('Go to the nearest day: {date}', { date: fmtDate(near, 'medium') })}</button>`;
      $('empty-actions').querySelector('button').onclick = () => go(near);
    }
    return;
  }
  if (state.massN > Math.max(1, day.masses?.length ?? 0)) state.massN = 1;
  syncMasses();
  syncOffice();
  render();
}

/**
 * Move to another day. It opens where you left off reading that day (see lastread.js),
 * otherwise on the same Mass or Hour as now, at the top of the page.
 */
export function go(date, { animate = 0 } = {}) {
  const changed = clampDate(date) !== state.date;
  state.date = clampDate(date);
  if (changed && state.page === 'day') {
    const back = restorePlace(state.date);
    if (!back) window.scrollTo(0, 0);
    syncControls();
  }
  if (animate && !reducedMotion()) {
    const el = state.page === 'month' ? $('month') : state.page === 'sacristan' ? $('sacristan') : $('dayview');
    el.classList.remove('swipe-next', 'swipe-prev');
    void el.offsetWidth; // restart the animation
    el.classList.add(animate > 0 ? 'swipe-next' : 'swipe-prev');
  }
  load();
}

/** Swipe left or right on the page: next or previous day (in the month view, month). */
function initSwipe() {
  let start = null;
  const ignore = (t) => t.closest('.week, .outline, .hours, .top, dialog, input, select, textarea, .tip');
  document.addEventListener('touchstart', (e) => {
    start = e.touches.length === 1 && !ignore(e.target)
      ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!start || state.page === 'search' || state.page === 'devotion') return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    const quick = Date.now() - start.t < 700;
    start = null;
    if (!quick || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    if (String(window.getSelection?.() ?? '').length) return; // selecting text, not swiping
    const dir = dx < 0 ? 1 : -1; // swipe left = next
    if (state.page === 'month') {
      const [y, m] = monthOf(state.date).split('-').map(Number);
      go(new Date(Date.UTC(y, m - 1 + dir, 1)).toISOString().slice(0, 10), { animate: dir });
    } else {
      go(shift(state.date, dir), { animate: dir });
    }
  }, { passive: true });
}

/** Open a search result: its day, Mass or Hour, scrolled to the section. */
export function openHit({ date, part, section }) {
  state.date = clampDate(date);
  state.page = 'day';
  state.compare = false;
  const m = /^mass(?:-(\d+))?$/.exec(part);
  if (m) {
    state.view = 'mass';
    state.massMode = 'propers';
    state.massN = Number(m[1] || 1);
  } else {
    state.view = 'office';
    state.office = 'day';
    state.hour = part;
  }
  setPendingScroll(`s${section}`);
  syncControls();
  load();
  window.scrollTo(0, 0);
}

// Fasting marks (F, A) open a small pop-up instead of following the day link they sit in.
// Capture phase: runs before the day buttons' own click handlers.
document.addEventListener('click', (e) => {
  const mark = e.target.closest?.('.fastmark[data-kind]');
  if (mark) {
    e.preventDefault();
    e.stopPropagation();
    toggleTip(mark, fastTipHtml(mark));
  } else {
    hideTip(); // a tap on the bubble itself, or anywhere else, closes it
  }
}, true);
document.addEventListener('keydown', (e) => {
  const mark = e.target.closest?.('.fastmark[data-kind]');
  if (mark && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    e.stopPropagation();
    toggleTip(mark, fastTipHtml(mark));
  }
}, true);

// The app's own language first: it notes the page's English before anything else changes it.
initUi(() => { syncControls(); load(); syncSettingsText(); syncNetState(); drawNovenaSettings?.(); drawChurchSettings?.(); });
initTheme();
initA11y();
initTypography(() => { syncControls(); load(); });
initPsalms(() => { syncControls(); load(); });
initReport();
initAngelus();
initDevotions();
// The Sacristan page's own day arrows (the top bar isn't shown there).
$('sac-prev').onclick = () => go(shift(state.date, -1));
$('sac-next').onclick = () => go(shift(state.date, 1));
initMartyrology();
window.addEventListener('open-hour', (e) => { openHit({ date: e.detail.date, part: e.detail.hour, section: 0 }); setPendingScroll(null); });
$('week-month').onclick = () => window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'month' } }));
initVotive((id) => { state.votive = id; syncControls(); load(); window.scrollTo(0, 0); });
initBeforeOffice(() => load());
initPriest(() => load());
initBookmarks();
const drawNovenaSettings = initNovenas(() => load());
initMassForm(() => render());
const drawChurchSettings = initChurch(() => load());
// Hold a button: what it does (its data-tip, else its title or label, in the app's language).
initLongPress((b) => (b.dataset.tip ? t(b.dataset.tip) : b.title || b.getAttribute('aria-label') || ''));
initOffline();
initSettings();
initTips();
initRankTips();
initSwipe();
trackReading();
init();
