// Drawing a Mass or an Hour (and, in compare mode, two side by side).
import { updateUrl } from './controls.js';
import { fetchDay, fetchPart, prefetchNeighbours, skeletonAfter } from './data.js';
import { renderChant } from './chant.js';
import { beforeOfficeHtml, prayerBeforeOn } from './beforeoffice.js';
import { RANGE, altLangId, built, chantAvailable, chanting, slavonicOn, comboLabel, config, currentPartId, day, lang, offers, officeHours, shownLangId, state } from './state.js';
import { rememberPlace } from './lastread.js';
import { offlineHint } from './offline.js';
import { markStructure, renderOutline } from './outline.js';
import { $, COLORS, COLOR_NAMES, INFO_ICON, esc } from './util.js';
import { rankHtml } from './ranks.js';
import { asPriest, priestOn } from './priest.js';
import { partActionsHtml, wirePartActions } from './bookmarks.js';
import { fmtDate, t } from './ui.js';
import { showLives } from './lives.js';
import { addMartyrologyButton, addRuleButton } from './martyrology.js';
import { easter } from './easter.js';
import { applyMassForm } from './massform.js';
import { ruleFor } from './rulelinks.js';
import { toSlavonic } from './slavonic-day.js';
import { holyWeekChoiceHtml, holyWeekForm, holyWeekKey, loadOldHolyWeek, setHolyWeekForm } from './holyweek.js';

/**
 * The second-language text of a section, with lines DO left in English replaced
 * by the alternative language where the two line up.
 */
export function vernacularOf(s, i, altPart) {
  if (!s.fallback || !altPart) return s.vernacular;
  const a = altPart.sections[i];
  if (!a || a.heading.latin !== s.heading.latin) return s.vernacular;
  const lines = s.vernacular.split(/<br\s*\/?>/i);
  const altLines = a.vernacular.split(/<br\s*\/?>/i);
  if (lines.length === altLines.length) {
    for (const n of s.fallback) lines[n] = altLines[n];
    return lines.join('<br>');
  }
  // Lines don't line up: if the whole section is untranslated, take the alternative's section.
  const long = lines.filter((l) => l.replace(/<[^>]+>/g, '').trim().length >= 25).length;
  return s.fallback.length >= long ? a.vernacular : s.vernacular;
}

/** A part ready to show: its sections in the given language, gaps filled from the alternative. */
export async function loadPart(langId, id, cal = state.calendar, ver = state.version) {
  // The part asked for is nearly always in the day: start on it now, alongside the day's index.
  if (id) fetchPart(langId, id, cal, ver).catch(() => {});
  const index = await fetchDay(langId, cal, ver);
  const meta = index.parts.find((p) => p.id === id) || index.parts.find((p) => p.id === state.hour) || index.parts[0];
  const sections = await fetchPart(langId, meta.id, cal, ver);
  let altPart = null;
  const alt = altLangId();
  if (alt !== langId && alt !== config.fallbackLanguage && sections.some((s) => s.fallback) && built(alt, cal, ver)) {
    try { altPart = { sections: await fetchPart(alt, meta.id, cal, ver) }; } catch { altPart = null; }
  }
  // The Full Mass in the chosen form (Low, Sung, Solemn, Conventual; Communion of the faithful).
  if (/^massFull/.test(meta.id)) {
    const form = (list) => applyMassForm(list, langId);
    return { index, part: { ...meta, sections: form(sections) }, altPart: altPart && { sections: form(altPart.sections) } };
  }
  return { index, part: { ...meta, sections }, altPart };
}

/** HTML for a part's sections. `prefix` keeps ids unique when two parts are shown side by side. */
const VOID = /^(br|img|hr|wbr|input|col|source)$/i;
/** Whether every tag opened in this piece of HTML is closed in it. */
function balanced(html) {
  const open = [];
  for (const [, close, name] of html.matchAll(/<(\/?)([a-z][\w-]*)[^>]*>/gi)) {
    if (VOID.test(name)) continue;
    if (!close) open.push(name.toLowerCase());
    else if (open.pop() !== name.toLowerCase()) return false;
  }
  return open.length === 0;
}
const splitLines = (html) => {
  const parts = (html || '').split(/<br\s*\/?>\n?/i);
  while (parts.length && !parts[parts.length - 1].trim()) parts.pop();
  return parts;
};
/** The Latin and the translation as matching lines ([latin, vernacular]), or null when they don't match. */
function pairLines(latin, vn) {
  if (!latin || !vn || /class="(?:[^"]*\s)?(?:chant|gabc)/i.test(latin)) return null;
  const a = splitLines(latin);
  const b = splitLines(vn);
  if (a.length < 2 || a.length !== b.length || !a.every(balanced) || !b.every(balanced)) return null;
  return [a, b];
}

export function sectionsHtml(part, altPart, L, notes, prefix) {
  const out = [];
  part.sections.forEach((s, i) => {
    const hl = s.heading.latin, hv = s.heading.vernacular && s.heading.vernacular !== hl ? s.heading.vernacular : '';
    const sid = `${prefix}${i}`;
    const info = notes && s.fallback
      ? `<button type="button" class="info" data-kind="section" aria-label="${esc(t('Not fully translated: choose a language for the missing text'))}" title="${esc(t('Not fully translated'))}">${INFO_ICON}</button>`
      : '';
    // Tap the heading for the rule that governs this part (rulelinks.js), where there is one.
    const rule = ruleFor(part.id, hl);
    const words = `<span class="la">${hl}</span>${hv ? `<span class="vn"> · ${hv}</span>` : ''}`;
    const head = hl || hv || info
      ? `<h3>${rule ? `<button type="button" class="rule-h" data-rule="${rule}" title="${esc(t('The rubric for this part'))}">${words}</button>` : words}${info}</h3>`
      : '';
    const jump = hl ? ` data-jump="${esc(hv ? `${hl} · ${hv}` : hl)}"` : '';
    const cls = [
      s.fallback && notes ? 'partial' : '',
      /^Suffragi/i.test(hl) ? 'suffrage' : '',
      /data-kind="commemoration"/.test(s.latin) ? 'has-commem' : '',
    ].filter(Boolean).join(' ');
    if (!s.latin && !s.vernacular) {
      out.push(`<section class="marker" id="${sid}"${jump}>${head}</section>`); // e.g. "Gloria", "Credo" in the Mass
      return;
    }
    let vn = vernacularOf(s, i, altPart);
    let latin = s.latin;
    // Said by a priest or deacon (Settings → Divine Office): "Dóminus vobíscum" in the Office.
    if (state.view !== 'mass' && priestOn()) {
      latin = asPriest(latin, hl);
      vn = asPriest(vn, hl);
    }
    // Line by line when the Latin and the translation have the same lines: in the interlinear
    // layout each line of Latin is then followed by its own translation (see style.css).
    const lines = pairLines(latin, vn);
    const la = lines ? lines[0].map((x, n) => `<div class="ln" style="--r:${2 * n + 2}">${x}</div>`).join('') : latin;
    const vv = lines ? lines[1].map((x, n) => `<div class="ln" style="--r:${2 * n + 3}">${x}</div>`).join('') : vn;
    const all = [cls, lines ? 'paired' : ''].filter(Boolean).join(' ');
    out.push(`<section id="${sid}"${jump}${all ? ` class="${all}"` : ''}>${head}<div class="col la" lang="la">${la}</div><div class="col vn" lang="${L.htmlLang}"${L.rtl ? ' dir="auto"' : ''}>${vv}</div></section>`);
  });
  return out.join('');
}

export const headerHtml = (h) =>
  `<p class="cmp-title">${esc(h.title)}</p><p class="cmp-meta"><span class="swatch" style="background:${COLORS[h.color] || 'transparent'}"></span>${esc([h.rank, COLOR_NAMES[h.color] && t(COLOR_NAMES[h.color])].filter(Boolean).join(' · '))}</p>` +
  (h.commemorations.length ? `<p class="cmp-comm">${t('Com.')} ${esc(h.commemorations.join('; '))}</p>` : '');

export let renderSeq = 0;

export let pendingScroll = null; // a section to scroll to once drawn (from a search result)

export async function render() {
  if (!day) return;
  const seq = ++renderSeq;
  // "All": every Hour of the day on one page (not when comparing).
  const allHours = state.view === 'office' && state.hour === 'all' && !state.compare;
  if (state.view === 'office' && !allHours && !officeHours().includes(state.hour)) state.hour = officeHours()[0] ?? 'lauds';
  const id = currentPartId();
  const shown = shownLangId();
  let main;
  // Holy Week in the Dominican version: each day asks which Holy Week to show (web/js/holyweek.js).
  const hwKey = state.view === 'mass' && !state.compare ? holyWeekKey(day.date) : null;
  const oldHw = !!hwKey && holyWeekForm() === 'old';
  const stopSkeleton = skeletonAfter($('text'));
  try {
    main = oldHw ? await oldHolyWeekPart(hwKey, shown, id) : allHours ? await loadAllHours(shown) : await loadPart(shown, id);
    stopSkeleton();
  } catch {
    stopSkeleton();
    if (seq !== renderSeq) return;
    $('text').innerHTML = `<p class="msg">${navigator.onLine ? t('This part could not be loaded.') : offlineHint().trim()}</p>`;
    return;
  }
  // Compare: the same part in another calendar/version, in the same language where it's there.
  let other = null;
  let otherLang = null;
  if (state.compare && state.cmpCalendar && state.cmpVersion) {
    otherLang = built(shown, state.cmpCalendar, state.cmpVersion) ? shown
      : built(config.fallbackLanguage, state.cmpCalendar, state.cmpVersion) ? config.fallbackLanguage : null;
    if (otherLang) {
      // Use the corresponding part there: the same Hour, or the same Mass if it has that many.
      let oid = id;
      try {
        const oi = await fetchDay(otherLang, state.cmpCalendar, state.cmpVersion);
        if (!oi.parts.some((p) => p.id === oid)) oid = oid.replace(/-\d+$/, '');
        other = await loadPart(otherLang, oid, state.cmpCalendar, state.cmpVersion);
      } catch { other = null; }
    }
  }
  // Chant: DO's chant edition has the same sections, with the Latin as notation (GABC).
  // Put each one in place of the Latin; keep the translation column.
  let chanted = false;
  if (chanting() && !allHours) {
    try {
      const gabc = await fetchPart(config.chant, main.part.id);
      if (gabc.length === main.part.sections.length) {
        main.part.sections = main.part.sections.map((s, i) => ({ ...s, latin: gabc[i].vernacular || gabc[i].latin || s.latin }));
        chanted = true;
      }
    } catch { /* not built for this day: plain Latin */ }
  }
  // The Roman rite in Slavonic: the Mass in Slavonic where this site has it (slavonic-day.js).
  let slvNote = '';
  if (slavonicOn()) {
    const toSlv = async (x) => {
      const r = await toSlavonic(x.part.sections, (s, i) => vernacularOf(s, i, x.altPart));
      x.part = { ...x.part, sections: r.sections }; x.altPart = null;
      return r.latinLeft;
    };
    if (state.view === 'mass') {
      const left = await toSlv(main);
      if (left) slvNote = t('The Slavonic of some parts of this Mass is not on this site yet: they are shown in Latin.');
    } else slvNote = t('The Office in Slavonic is not on this site yet: it is shown in Latin.');
  }
  if (seq !== renderSeq) return;

  const { part, altPart } = main;
  const h = state.view === 'mass' || state.office !== 'day' ? part.header : day.header;
  $('weekday').textContent = fmtDate(day.date, 'long');
  $('title').textContent = h.title;
  $('rank').innerHTML = [rankHtml(h.rank), COLOR_NAMES[h.color] && esc(t(COLOR_NAMES[h.color]))].filter(Boolean).join(' · ');
  $('swatch').style.background = COLORS[h.color] || 'transparent';
  $('comm').textContent = h.commemorations.length ? `${t('Commemoration:')} ${h.commemorations.join('; ')}` : '';
  // The Mass and the Office of a day are not always the same one (a Mass of another day, a votive Mass):
  // say which the other is, quietly, when the titles differ.
  const massTitle = day.parts?.find((x) => x.id === 'mass')?.header?.title;
  const words = (x) => new Set(x.toLowerCase().split(/\s+/).filter((w) => w.length > 3));
  const sameDay = (a, b) => { // the same day named a little differently ("Adventus" / "in Adventu")
    if (!a || !b) return true;
    const A = words(a), B = words(b);
    let n = 0;
    for (const w of A) if ([...B].some((v) => v.slice(0, 5) === w.slice(0, 5))) n++;
    return n >= Math.min(A.size, B.size) * 0.6;
  };
  $('mass-from').textContent = state.view === 'mass' ? (sameDay(day.header.title, h.title) ? '' : `${t('Office of the day:')} ${day.header.title}`)
    : (sameDay(day.header.title, massTitle) ? '' : `${t('Mass:')} ${massTitle}`);
  // This evening's Vespers, when they are the First Vespers of tomorrow's feast (Office only).
  const vesp = day.ordo?.office?.vespers;
  $('vespers-note').textContent = state.view !== 'mass' && state.office === 'day' && vesp?.kind === 'first'
    ? `${t('Vespers')}: ${t('First Vespers of {feast}', { feast: vesp.of })}` : '';
  tenebraeNote();
  showLives(day, h);
  addMartyrologyButton();
  addRuleButton();
  // The rules of the day are on the Sacristan page.
  $('lifeline').insertAdjacentHTML('beforeend', `<button type="button" class="lifebtn" id="rules-btn">${esc(t('Rules of the day'))}</button>`);
  $('rules-btn').onclick = () => window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'sacristan' } }));
  $('source-version').textContent = oldHw && state.version === 'op1962' ? `${t('Missal:')} Missale O.P. (1939).`
    : oldHw ? `${t('Missal:')} ${t('Divino Afflatu 1954')} (${t('Holy Week before 1955')}).`
    : state.view === 'mass' ? `${t('Missal:')} ${day.versionName.mass}.` : `${t('Breviary:')} ${day.versionName.office}.`;

  // Hour tabs (a votive office may have only some Hours)
  const hours = officeHours();
  $('hours').innerHTML = '';
  for (const hr of config.hours) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.textContent = t(hr.label);
    b.title = hours.includes(hr.id) ? hr.latin : t('Not part of this office');
    b.disabled = !hours.includes(hr.id);
    b.setAttribute('aria-selected', String(hr.id === state.hour));
    b.onclick = () => { state.hour = hr.id; updateUrl(); render(); };
    $('hours').append(b);
  }
  if (hours.length > 1 && !state.compare) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.className = 'hour-all';
    b.textContent = t('All');
    b.title = t('Every Hour on one page');
    b.setAttribute('aria-selected', String(allHours));
    b.onclick = () => { state.hour = 'all'; updateUrl(); render(); };
    $('hours').append(b);
  }

  // Per-section notes only make sense when the chosen language is the one shown.
  const notes = offers(state.lang);
  const L = lang(shown);
  const title = `<h2 class="part-title"><span class="la">${part.title.latin}</span><span class="vn">${esc(t(part.title.label))}</span></h2>`;
  if (state.compare) {
    const right = other
      ? `<div class="cmp-head">${headerHtml(other.part.header)}</div>${sectionsHtml(other.part, other.altPart, lang(otherLang), false, 'c')}`
      : `<p class="msg">${t(RANGE ? 'Not available for {combo} on this day on this site.' : 'Not available for {combo} on this day.', { combo: esc(comboLabel(state.cmpCalendar, state.cmpVersion)) })}</p>`;
    $('text').innerHTML = `${title}<div class="compare">
      <div class="cmp-col"><p class="cmp-label">${esc(comboLabel(state.calendar, state.version))}</p>
        <div class="cmp-head">${headerHtml(part.header)}</div>${sectionsHtml(part, altPart, L, notes, 's')}</div>
      <div class="cmp-col"><p class="cmp-label">${esc(comboLabel(state.cmpCalendar, state.cmpVersion))}</p>${right}</div>
    </div>`;
  } else {
    // The prayer before the Office, when chosen (Settings → Divine Office); not in chant.
    const before = state.view !== 'mass' && !chanted && prayerBeforeOn() ? beforeOfficeHtml(L) : '';
    const body = allHours
      ? main.all.map((x, k) => `<h2 class="part-title"><span class="la">${x.part.title.latin}</span><span class="vn">${esc(t(x.part.title.label))}</span></h2>${k === 0 ? partActionsHtml() : ''}${sectionsHtml(x.part, x.altPart, L, notes, `a${k}-`)}`).join('')
      : title + partActionsHtml() + (slvNote ? `<p class="hint slv-note">${esc(slvNote)}</p>` : '') + before + sectionsHtml(part, altPart, L, notes, 's');
    $('text').innerHTML = (hwKey ? holyWeekChoiceHtml() : '') + body +
      (oldHw && state.version === 'op1962' ? `<p class="hint hw-source">${esc(t('The rite before 1955, as printed in the Dominican Missal of 1939 (Latin transcribed by dominicanrite.com). English: Divinum Officium, the Douay-Rheims Bible and this site.'))}</p>`
        : oldHw ? `<p class="hint hw-source">${esc(t('The rite before 1955, as in the Roman Missal under the rubrics of 1954 (Divinum Officium).'))}</p>` : '');
    wirePartActions();
    $('text').querySelectorAll('[data-hw-form]').forEach((b) => (b.onclick = () => { setHolyWeekForm(b.dataset.hwForm); render(); }));
  }
  // Slavonic is not Latin: no Latin hyphenation in its column.
  if (slavonicOn() && state.view === 'mass') $('text').querySelectorAll('.col.la').forEach((el) => el.setAttribute('lang', 'cu'));
  document.body.classList.toggle('comparing', state.compare);
  document.body.classList.toggle('chanting', chanted);
  if (chanted) renderChant($('text')).then((ok) => {
    if (!ok && seq === renderSeq) $('text').insertAdjacentHTML('afterbegin', `<p class="msg">${t('The chant notation could not be loaded; showing its text.')}</p>`);
  });

  // Reading mode hides instructions: longer red rubrics ("Secreto", "Deinde, clara voce…"),
  // but keeps the short markers (℣. ℟. Ant.) and the commemoration/suffrage labels.
  $('text').querySelectorAll('.rubric').forEach((el) => {
    // Crosses stand upright (texts built before the build marked them are marked here).
    if (/^\s*(✠|✙\uFE0E?|\+)\s*$/.test(el.textContent)) { el.textContent = '✠'; el.classList.add('cross'); return; }
    if (/^\s*[‡†]\s*$/.test(el.textContent)) { el.classList.add('cross'); return; } // psalm marks: upright too
    if (el.classList.contains('commem') || el.classList.contains('struct')) return;
    if (el.classList.contains('small') || el.textContent.trim().length > 14) el.classList.add('instr');
  });
  // Outline (Nocturns, lessons, Te Deum, Martyrology) and the jump menu: the headings,
  // the structure, and each commemoration and suffrage, in reading order (main column).
  const mainCol = state.compare ? $('text').querySelector('.cmp-col') : $('text');
  renderOutline(markStructure(mainCol));
  const jumps = [];
  mainCol.querySelectorAll('section[data-jump], .col.la .commem, .col.la .struct').forEach((el, n) => {
    if (el.matches('section')) jumps.push([el.id, el.dataset.jump]);
    else if (el.classList.contains('struct')) {
      const txt = el.textContent.trim();
      jumps.push([el.id, el.classList.contains('lesson') ? `  ↳ ${t('Lesson {n}', { n: txt.replace(/^Lectio\s+/, '') })}` : txt.replace(/^Nocturnus/, t('Nocturn'))]);
    } else {
      el.id = el.id || `cm${n}`;
      const kind = t(el.dataset.kind === 'suffrage' ? 'Suffrage' : 'Commemoration');
      const name = el.textContent.replace(/^Commemoratio\s*/, '').trim();
      jumps.push([el.id, `  ↳ ${kind}: ${name}`]);
    }
  });
  $('jump').innerHTML = `<option value="">${t('Jump to…')}</option>` +
    jumps.map(([jid, label]) => `<option value="${jid}">${esc(label)}</option>`).join('');
  $('jump').disabled = jumps.length < 2;

  if (pendingScroll) {
    // An element id (a search result: scroll there and flash it), 'martyrology' (the Martyrology
    // shortcut), or { id, flash: false } (coming back to where you were reading).
    const want = typeof pendingScroll === 'object' ? pendingScroll : { id: pendingScroll, flash: true };
    const el = want.id === 'martyrology'
      ? mainCol.querySelector('section.martyrology')
      : document.getElementById(want.id);
    pendingScroll = null;
    if (el) {
      el.scrollIntoView({ block: 'start' }); // scroll-margin keeps it clear of the bars
      if (want.offset) window.scrollBy(0, want.offset); // back to the same point inside a long section
      if (want.flash) {
        el.classList.add('flash');
        setTimeout(() => el.classList.remove('flash'), 2400);
      }
    }
  }
  rememberPlace(); // this day's Mass or Hour, for next time
  prefetchNeighbours(shown, id); // the day before and after, so moving to them is instant
}
/** Every Hour of the day (the office on screen), loaded together, for the "All" tab. */
async function loadAllHours(shown) {
  const ids = officeHours().map((hr) => (state.office === 'day' ? hr : `${state.office}-${hr}`));
  const all = await Promise.all(ids.map((pid) => loadPart(shown, pid)));
  return { ...all[0], all: all.map((x) => ({ part: x.part, altPart: x.altPart })) };
}

/**
 * The rite of this day of Holy Week before 1955. 1962: the Mass of the 1954 version (in the language
 * shown if the site has it, else in English). Dominican: the 1939 Missal's, shaped like a built part.
 */
async function oldHolyWeekPart(key, shown, id) {
  if (state.version !== 'op1962') {
    const lang = built(shown, 'general', '1954') ? shown : 'en';
    const old = await loadPart(lang, id, 'general', '1954');
    return { ...old, part: { ...old.part, header: day.header } };
  }
  const data = await loadOldHolyWeek(key);
  return { part: { id: 'mass', title: { latin: 'Ritus ante annum MCMLV', label: 'Holy Week before 1955' }, header: day.header, sections: data.sections }, altPart: null };
}

export function setPendingScroll(value) { pendingScroll = value; }

/**
 * Wednesday to Friday of Holy Week: Tenebrae, the Matins and Lauds of the next day. The time is set
 * by the decree of 1955 (Maxima Redemptionis, AAS 47 (1955) 838, n. 5), which binds the other Latin
 * rites too as to the time.
 */
const AFTER_1955 = ['1962', '1955', 'op1962', 'm1963', 'm1963b'];
function tenebraeNote() {
  const el = $('tenebrae-note');
  const e = Date.parse(`${easter(+state.date.slice(0, 4))}T12:00:00Z`);
  const n = Math.round((Date.parse(`${state.date}T12:00:00Z`) - e) / 864e5);
  if (state.view === 'mass' || state.office !== 'day' || n < -4 || n > -2) { el.innerHTML = ''; return; }
  const tomorrow = new Date(e + (n + 1) * 864e5).toISOString().slice(0, 10);
  const why = AFTER_1955.includes(state.version)
    ? t('Since 1955, in choir or in common, it is said in the morning, not the evening before; on Holy Thursday it may be said the evening before where the Chrism Mass is in the morning (decree of 1955, n. 5).')
    : t('Before 1955 it was sung the evening before.');
  el.innerHTML = `${esc(t('Tenebrae: the Matins and Lauds of tomorrow.'))} ${esc(why)} <button type="button" class="linklike" id="tenebrae-btn">${esc(t('Open tomorrow’s Matins ›'))}</button>`;
  $('tenebrae-btn').onclick = () => window.dispatchEvent(new CustomEvent('open-hour', { detail: { date: tomorrow, hour: 'matins' } }));
}
