// Keeping the controls in step with the state; the translation pop-up; the page address.
import { renderMassForm } from './massform.js';
import { PARVUM_OF, PARVUM_RITES, bookOn, parvumOn, syncBookControls } from './bookrite.js';
import { riteOf, slavonicOn, RANGE, SIZES, altLangId, maxSizeIndex, versionHasMass, versionHasOrdinary, built, calendarHas, chantAvailable, chanting, cistercianLatinOnly, shownDisplay, comboBuilt, config, day, fullAvailable, lang, offers, showFull, shownLangId, sizeIndex, state, viewKey, rubricsFor } from './state.js';
import { $, INFO_ICON, esc } from './util.js';
import { t } from './ui.js';
import { easter } from './easter.js';

/** Buttons to choose between a day's Masses (Christmas, All Souls, …). */
export function syncMasses() {
  const masses = day?.masses ?? [];
  $('masschoice').hidden = masses.length < 2;
  $('masschoice').innerHTML = masses.map((m) =>
    `<button type="button" data-n="${m.n}" aria-pressed="${m.n === state.massN}" title="${esc(m.title)}">
       <span class="mn">${esc(m.label)}</span><span class="mtitle">${esc(m.title)}</span>
     </button>`).join('');
}

export function syncControls() {
  // Day or month page
  $('month').hidden = state.page !== 'month';
  $('searchpage').hidden = state.page !== 'search';
  $('dayview').hidden = state.page !== 'day';
  $('sacristan').hidden = state.page !== 'sacristan';
  $('search-btn').setAttribute('aria-pressed', String(state.page === 'search'));
  $('devotion').hidden = state.page !== 'devotion';
  $('yearpage').hidden = state.page !== 'year';
  $('feastpage').hidden = state.page !== 'feast';
  $('votivepage').hidden = state.page !== 'votive';
  $('saintspage').hidden = state.page !== 'saints';
  $('saintpage').hidden = state.page !== 'saint';
  // The date, page and calendar choices: not on the pages that don't follow them.
  document.querySelector('header.top').hidden = ['devotion', 'sacristan', 'votive', 'saints', 'saint'].includes(state.page);
  document.querySelectorAll('#page button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.page === state.page)));
  $('prev').setAttribute('aria-label', t('Previous day'));
  // Text size and reading mode
  document.body.style.setProperty('--text-scale', String(SIZES[sizeIndex()]));
  document.querySelector('#size [data-size="-1"]').disabled = sizeIndex() === 0;
  const plus = document.querySelector('#size [data-size="1"]');
  plus.disabled = sizeIndex() >= maxSizeIndex();
  plus.title = !plus.disabled ? '' : maxSizeIndex() < SIZES.length - 1
    ? t('Largest size for two columns on this screen. Choose Interlinear for bigger text.') : t('Largest size');
  document.body.dataset.reading = state.reading ? 'on' : 'off';
  $('reading').setAttribute('aria-pressed', String(state.reading));
  // The rubrics in the menu: those of the version chosen (state.js, rubricsFor).
  const rubrics = rubricsFor();
  document.querySelectorAll('#rubrics [data-devotion]').forEach((b) => (b.hidden = !rubrics.includes(b.dataset.devotion)));
  $('rubrics').hidden = !rubrics.length;
  const viewWord = state.view === 'mass' ? 'Mass' : 'Office';
  $('calendar').innerHTML = config.calendars.map((c) => {
    const exists = c.versions.includes(state.version);
    const ok = exists && comboBuilt(c.id, state.version);
    const note = !exists ? ` (${t('{versions} only', { versions: c.versions.map((v) => config.versions.find((x) => x.id === v)?.label.split(' ')[0]).join(', ') })})`
      : ok ? '' : ` (${t('not on this site')})`;
    return `<option value="${c.id}"${ok ? '' : ' disabled'}>${esc(t(c.label) + note)}</option>`;
  }).join('');
  // The Version menu: only the versions of the rite chosen (Roman, Dominican or Cistercian).
  $('rite').value = PARVUM_OF[bookOn()] || bookOn() || (slavonicOn() ? 'slavonic' : riteOf(state.version));
  $('version').innerHTML = config.versions.filter((v) => riteOf(v.id) === riteOf(state.version)).map((v) => {
    const exists = calendarHas(state.calendar, v.id);
    const ok = exists && comboBuilt(state.calendar, v.id);
    return `<option value="${v.id}"${ok ? '' : ' disabled'}>${esc(t(v.label) + (!exists ? ` (${t('not in this calendar')})` : ok ? '' : ` (${t('not on this site')})`))}</option>`;
  }).join('') + parvumOption();
  $('lang').innerHTML = config.languages.map((l) => {
    const ok = offers(l.id);
    const why = ` (${t(!l[viewKey()] ? (viewWord === 'Mass' ? 'no Mass' : 'no Office') : 'not on this site')})`;
    return `<option value="${l.id}"${ok ? '' : ' disabled'}>${esc(l.label + (ok ? '' : why))}</option>`;
  }).join('');
  // A disabled option can still be the saved choice: keep it selected so the notice explains it.
  $('lang').querySelector(`option[value="${state.lang}"]`)?.removeAttribute('disabled');
  $('calendar').value = state.calendar;
  $('version').value = romanParvum() ? 'parvum' : state.version;
  $('lang').value = state.lang;

  const shownLabel = lang(shownLangId()).label;
  $('vernacular-btn').textContent = shownLabel;
  // While chanting, the Latin only: the translation buttons are greyed out (the choice is kept for later).
  const display = shownDisplay();
  document.body.dataset.display = display;
  document.body.dataset.layout = state.layout;
  // The Roman rite in Slavonic: Slavonic, Slavonic and Latin, Slavonic and the language chosen.
  const slv = slavonicOn();
  document.body.classList.toggle('slavonic', slv);
  const SLV = { latin: 'slv', vernacular: 'latin', both: 'native' };
  document.querySelectorAll('#display button').forEach((b) => {
    if (slv) {
      b.textContent = { latin: t('Slavonic'), vernacular: t('Slavonic and Latin'), both: t('Slavonic and {language}', { language: shownLabel }) }[b.dataset.display];
      b.setAttribute('aria-pressed', String(SLV[b.dataset.display] === state.slvMode));
      b.disabled = false; b.title = '';
      return;
    }
    b.textContent = { both: t('Both'), latin: t('Latin'), vernacular: shownLabel }[b.dataset.display];
    b.setAttribute('aria-pressed', String(b.dataset.display === display));
    b.disabled = (chanting() || cistercianLatinOnly()) && b.dataset.display !== 'latin';
    b.title = !b.disabled ? '' : chanting() ? t('Chant is shown with the Latin only')
      : t('The Dominican and Cistercian texts are in Latin and English only: choose English to read them with a translation');
  });
  document.querySelectorAll('#layout button').forEach((b) => {
    b.disabled = display !== 'both';
    b.setAttribute('aria-pressed', String(b.dataset.layout === state.layout));
  });
  $('layout').title = display === 'both' ? '' : t('Layout applies when both languages are shown');
  // Compare is for the Office only.
  $('compare').hidden = state.view === 'mass' || slavonicOn();
  // Versions with the Office only (Dominican, Monastic): the Mass is greyed out.
  if (!versionHasMass() && state.view === 'mass') state.view = 'office';
  document.querySelectorAll('#view button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.view === state.view));
    if (b.dataset.view === 'mass') {
      b.disabled = !versionHasMass();
      b.title = b.disabled ? t('Divinum Officium has the Office only for this version, not the Mass') : '';
    }
  });
  $('hours').hidden = state.view !== 'office';
  $('massmode').hidden = state.view !== 'mass';
  $('officebar').hidden = state.view !== 'office';
  const chantOk = chantAvailable();
  $('chant').disabled = !chantOk;
  $('chant').setAttribute('aria-pressed', String(state.chant && chantOk));
  $('chant').title = t(chantOk ? 'Show the Gregorian chant notation in place of the Latin'
    : state.office !== 'day' ? 'Chant is available for the Office of the Day only' : 'Chant is not on this site for this calendar and version');
  syncOffice();
  // Compare: another calendar/version beside this one
  $('compare').setAttribute('aria-pressed', String(state.compare));
  $('comparebar').hidden = !state.compare;
  if (state.compare) {
    $('cmp-calendar').innerHTML = config.calendars.map((c) =>
      `<option value="${c.id}"${c.versions.some((v) => comboBuilt(c.id, v)) ? '' : ' disabled'}>${esc(t(c.label))}</option>`).join('');
    $('cmp-version').innerHTML = config.versions.map((v) => {
      const ok = calendarHas(state.cmpCalendar, v.id) && comboBuilt(state.cmpCalendar, v.id);
      return `<option value="${v.id}"${ok ? '' : ' disabled'}>${esc(t(v.label))}</option>`;
    }).join('');
    $('cmp-calendar').value = state.cmpCalendar;
    $('cmp-version').value = state.cmpVersion;
  }
  if (RANGE) Object.assign($('date'), { min: RANGE.first, max: RANGE.last });

  const full = fullAvailable();
  $('full-btn').disabled = !full;
  const noOrdinary = !versionHasOrdinary();
  $('full-btn').title = full ? t('Show the Ordinary of the Mass as well') : noOrdinary ? t('Divinum Officium has no Dominican Order of Mass')
    : t('The Ordinary of the Mass is not translated into {lang} in Divinum Officium', { lang: shownLabel });
  $('full-hint').hidden = full;
  $('full-hint').textContent = full ? '' : noOrdinary
    ? t('Divinum Officium has no Dominican Missal: this is the Mass of the Dominican calendar, with the proper texts of the Roman Missal and the collects of the Dominican Breviary.')
    : t('Full Mass is not available in {lang}.', { lang: shownLabel });
  renderMassForm(showFull());
  document.querySelectorAll('#massmode button[data-mass]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.mass === (showFull() ? 'full' : 'propers'))));

  // Whole view not offered in the chosen language: say so, with the ⓘ to pick the alternative.
  const offered = lang(state.lang)[viewKey()];
  const shownIsChosen = shownLangId() === state.lang;
  $('fallback').hidden = shownIsChosen;
  const loc = i18n(state.lang);
  const local = loc === window.I18N.en ? '' :
    `<span class="local" lang="${lang(state.lang).htmlLang}"${lang(state.lang).rtl ? ' dir="rtl"' : ''}>${esc(state.view === 'mass' ? loc.viewMass : loc.viewOffice)}</span>`;
  const names = { lang: esc(lang(state.lang).label), shown: esc(lang(shownLangId()).label) };
  $('fallback').innerHTML = shownIsChosen ? '' : !offered
    ? `<button type="button" class="info" aria-label="${esc(t('About this translation'))}">${INFO_ICON}</button>
       <span><span>${t(state.view === 'mass' ? 'Divinum Officium has no {lang} translation of the Mass. Showing {shown} instead.' : 'Divinum Officium has no {lang} translation of the Divine Office. Showing {shown} instead.', names)}</span>${local}</span>`
    : `<span>${t("{lang} isn't on this site for this calendar and version. Showing {shown} instead.", names)}</span>`;
  // The Ambrosian and Sarum books (bookrite.js): their editions, their parts; any language may be chosen.
  const book = !!bookOn();
  document.body.classList.toggle('book', book);
  $('calendar').disabled = book;
  if (book) {
    $('fallback').hidden = true;
    $('vernacular-btn').textContent = lang(state.lang).label;
    $('lang').querySelectorAll('option').forEach((o) => { o.disabled = false; o.textContent = lang(o.value).label; });
    syncBookControls();
  }
  // The Ambrosian Mass has a Full Mass of its own (the Ordinary with the day's parts): the same two buttons.
  const bookFull = book && state.bookRite === 'ambrosian' && state.view !== 'office';
  document.body.classList.toggle('book-full', bookFull);
  if (bookFull) {
    $('full-btn').disabled = false;
    $('full-btn').title = t('Show the Ordinary of the Mass as well');
    $('full-hint').hidden = true;
    document.querySelectorAll('#massmode button[data-mass]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.mass === (state.massMode === 'full' ? 'full' : 'propers'))));
  }
  updateUrl();
}

/**
 * Why a votive office is not said today, or '' if it may be. The Office of the Dead and the
 * Little Office are not said in the Sacred Triduum (Holy Thursday to Holy Saturday). In 1962 the
 * Office of Our Lady on Saturday is said only on a Saturday of the IV class (rubrics of 1960, n. 78).
 */
function votiveNotToday(id) {
  const y = +state.date.slice(0, 4);
  const e = Date.parse(`${easter(y)}T12:00:00Z`), d = Date.parse(`${state.date}T12:00:00Z`);
  const fromEaster = Math.round((d - e) / 86_400_000);
  if (fromEaster >= -3 && fromEaster <= -1) return 'not in the Sacred Triduum';
  if (id === 'sabbato' && state.version === '1962' && day?.header?.rank && !/^IV\b/.test(day.header.rank)) return 'only on a IV class Saturday';
  return '';
}

/** The Little Office of Our Lady in the Version menu: the Roman (Divinum Officium's, following the Roman version
 *  chosen before it), the Dominican and the Cistercian (bookrite.js). The Ambrosian and Sarum have theirs among their editions. */
const romanParvum = () => state.office === 'parvum' && state.view !== 'mass' && riteOf(state.version) === 'roman' && !slavonicOn();
function parvumOption() {
  const rite = riteOf(state.version);
  if (slavonicOn() || (rite !== 'roman' && !PARVUM_RITES.includes(rite))) return '';
  const year = rite === 'roman' ? (config.versions.find((v) => v.id === state.version)?.label.match(/\d{4}/)?.[0] ?? state.version) : rite === 'dominican' ? '1952' : '1771';
  return `<option value="parvum">${esc(`${t('Little Office of Our Lady')} (${year})`)}</option>`
    + (rite === 'roman' ? `<option value="parvum-monastic">${esc(`${t('Little Office of Our Lady')} (1930) – ${t('Monastic')}`)}</option>` : '');
}

/** The office selector: the Office of the day, or a votive office built for this day. */
export function syncOffice() {
  const sat = new Date(`${state.date}T12:00:00Z`).getUTCDay() === 6;
  const why = {};
  const built = (day?.votives ?? []).filter((v) => {
    const no = votiveNotToday(v.id);
    if (no) why[v.id] = no;
    return !no;
  });
  // Only drop an unavailable choice once the day has loaded (a link may name one).
  if (day && state.office !== 'day' && !built.some((v) => v.id === state.office)) state.office = 'day';
  // The Little Office is chosen in the Version menu: while it is shown, this menu is hidden.
  $('office').closest('label').hidden = state.office === 'parvum';
  $('office').innerHTML = `<option value="day">${t('Office of the Day')}</option>` + (config.votives ?? []).filter((v) => v.id !== 'parvum' || state.office === 'parvum').map((v) => {
    const ok = built.some((b) => b.id === v.id);
    const note = ` (${t(why[v.id] ?? (v.saturdaysOnly && !sat ? 'Saturdays only' : 'not on this site'))})`;
    return `<option value="${v.id}"${ok ? '' : ' disabled'}>${esc(t(v.label) + (ok ? '' : note))}</option>`;
  }).join('');
  $('office').value = state.office;
}

/** Compare with 1954 if showing 1962, otherwise with 1962; same calendar where it exists. */
export function defaultComparison() {
  const want = state.version === '1962' ? '1954' : '1962';
  state.cmpCalendar = state.calendar;
  state.cmpVersion = want;
  fixComparison();
}

export function fixComparison() {
  if (!state.cmpCalendar || !config.calendars.some((c) => c.id === state.cmpCalendar)) state.cmpCalendar = state.calendar;
  const ok = (cal, ver) => calendarHas(cal, ver) && comboBuilt(cal, ver);
  if (!ok(state.cmpCalendar, state.cmpVersion)) {
    state.cmpVersion = config.versions.map((v) => v.id).find((v) => ok(state.cmpCalendar, v)) ?? null;
  }
  if (!state.cmpVersion) {
    for (const c of config.calendars) {
      const v = config.versions.map((x) => x.id).find((x) => ok(c.id, x));
      if (v) { state.cmpCalendar = c.id; state.cmpVersion = v; break; }
    }
  }
}

export function i18n(langId) {
  const all = window.I18N || {};
  return all[lang(langId).htmlLang] || all.en;
}

export function openInfo(kind) {
  // Written in the language whose translation is missing, so its readers can understand it.
  const L = lang(state.lang);
  const t = i18n(state.lang);
  const dlg = $('info');
  dlg.setAttribute('lang', t === window.I18N.en ? 'en' : L.htmlLang);
  dlg.setAttribute('dir', L.rtl && t !== window.I18N.en ? 'rtl' : 'ltr');
  $('info-title').textContent = kind === 'view' ? t.viewTitle : t.partialTitle;
  $('info-text').textContent = kind === 'view' ? (state.view === 'mass' ? t.viewMass : t.viewOffice) : t.partial;
  dlg.querySelector('.info-alt span').textContent = t.label;
  dlg.querySelector('.info-note').textContent = t.note;
  $('info-close').textContent = t.done;
  $('alt-lang').innerHTML = config.languages
    .filter((l) => l.id !== state.lang && offers(l.id))
    .map((l) => `<option value="${l.id}">${esc(l.label)}</option>`).join('');
  $('alt-lang').value = altLangId();
  if ($('info').showModal) $('info').showModal(); else $('info').setAttribute('open', '');
}

export function updateUrl() {
  const p = new URLSearchParams({ date: state.date, view: state.view, calendar: state.calendar, version: state.version, lang: state.lang });
  if (state.page !== 'day') p.set('page', state.page);
  if (state.page === 'devotion') p.set('d', state.devotion);
  if (bookOn() && state.bookRite) p.set('rite', state.bookRite);
  else if (slavonicOn()) p.set('rite', 'slavonic'); // so that a shared link opens the Slavonic Missal
  if (parvumOn()) p.set('lo', parvumOn());
  if (state.page === 'devotion' && (['appendix', 'ritual'].includes(state.devotion) || state.devotion.startsWith('rubrics') || state.devotion.startsWith('rite-') || state.devotion === 'kalendar-op') && state.appendix) p.set('a', state.appendix);
  if (state.page === 'feast' && state.feastDate) p.set('f', state.feastDate);
  if (state.page === 'votive' && state.votive) p.set('v', state.votive);
  if (state.page === 'saint' && state.saint) p.set('s', state.saint);
  if (state.view === 'office') {
    p.set('hour', state.hour);
    if (state.office !== 'day') p.set('office', state.office);
  }
  else {
    p.set('mass', showFull() ? 'full' : 'propers');
    if (state.massN > 1) p.set('n', String(state.massN));
  }
  if (state.compare && state.cmpCalendar && state.cmpVersion) p.set('cmp', `${state.cmpCalendar}/${state.cmpVersion}`);
  try { history.replaceState(null, '', `?${p}`); } catch { /* sandboxed */ }
}
