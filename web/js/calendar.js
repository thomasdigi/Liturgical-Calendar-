// The week strip, the month view, and fasting marks.
import { renderNovenas } from './novenas.js';
import { renderChurch } from './mychurch.js';
import { fetchMonth, summariesFor } from './data.js';
import { rankHtml } from './ranks.js';
import { RANGE, day, inRange, state } from './state.js';
import { $, COLORS, COLOR_NAMES, esc, isoToday, monthOf, shift } from './util.js';
import { fmtDate, t } from './ui.js';

/** The reasons for a fast ("Lent", "Ember day", "Vigil of Christmas"), in the app's language. */
const reasonsText = (f) => f.reasons.map((r) => t(r)).join(', ');

/** Fast without full abstinence: meat at the principal meal only (older summaries lack the field). */
export const isPartial = (f) => !!f && (f.partial ?? (f.fast && !f.abstinence));

export function fastText(f) {
  if (!f || (!f.fast && !f.abstinence)) return '';
  const what = t(f.fast && f.abstinence ? 'Fast and abstinence' : isPartial(f) ? 'Fast and partial abstinence' : f.fast ? 'Fast' : 'Abstinence');
  return `${what}${f.note ? ` ${t(f.note)}` : ''}${f.reasons.length ? ` · ${reasonsText(f)}` : ''}`;
}

/**
 * The F and A marks. Tapping one opens a small pop-up (see fastTipHtml): fasting or
 * abstinence, and whether current Church law requires it or it's only suggested.
 * Summaries built before `required` existed show the marks without that detail.
 */
export function fastMarks(f, { inButton = false } = {}) {
  if (!f) return '';
  const mark = (kind, letter, label) => {
    // Partial abstinence is no longer required by current law anywhere.
    const req = kind === 'partial' ? (f.required ? false : undefined) : f.required?.[kind === 'fast' ? 'fast' : 'abstinence'];
    const status = req === undefined ? '' : `, ${t(req ? 'mandatory' : 'suggested')}`;
    // Inside a day's button (week strip, month list) a mark is a picture, not a second control;
    // it still opens its note when tapped. Elsewhere it is a button of its own.
    const role = inButton ? 'role="img"' : 'role="button" tabindex="0"';
    return `<span class="fastmark ${kind}${req === false ? ' suggested' : ''}" ${role}
      data-kind="${kind}" data-req="${req === undefined ? '' : req ? '1' : '0'}"
      data-reasons="${esc(reasonsText(f))}" data-note="${esc(f.note ? t(f.note) : '')}" data-lent="${f.reasons.some((r) => /Lent|Ash Wednesday/.test(r)) ? '1' : ''}"
      aria-label="${esc(t(label))}${status}. ${esc(t('Tap for details'))}">${letter}</span>`;
  };
  return (f.fast ? mark('fast', 'F', 'Day of fasting') : '') + (f.abstinence ? mark('abst', 'A', 'Day of abstinence') : '') +
    (isPartial(f) ? mark('partial', 'P', 'Partial abstinence: meat at the principal meal only') : '');
}

/** The pop-up for a tapped mark. */
export function fastTipHtml(el) {
  const fast = el.dataset.kind === 'fast';
  const req = el.dataset.req;
  const suggested = `<p class="tip-status suggested">${t('Suggested')}</p><p>${t('Kept by the traditional discipline of this calendar (1917 Code); no longer required.')}</p>`;
  if (el.dataset.kind === 'partial') {
    return `<p class="tip-title">${t('Partial abstinence')}</p><p>${t('Meat may be eaten at the principal meal only.')}</p>` +
      (req === '0' ? suggested : '') +
      (el.dataset.reasons ? `<p class="tip-small">${esc(el.dataset.reasons)}</p>` : '');
  }
  const reasons = el.dataset.reasons;
  let status = '';
  if (req === '1') {
    status = `<p class="tip-status mandatory">${t('Mandatory')}</p><p>${t('Required by current Church law.')}</p>` +
      (!fast && !el.dataset.lent
        ? `<p class="tip-small">${t('Outside Lent, bishops may allow another penance instead of abstinence (as in the USA).')}</p>` : '');
  } else if (req === '0') {
    status = suggested;
  }
  return `<p class="tip-title">${t(fast ? 'Day of fasting' : 'Day of abstinence')}${el.dataset.note && fast ? ` (${esc(el.dataset.note)})` : ''}</p>` +
    status + (reasons ? `<p class="tip-small">${esc(reasons)}</p>` : '');
}

export let weekSeq = 0;

/** The week (Sunday to Saturday) around the current date, plus today's fasting line. */
export async function renderWeek() {
  const seq = ++weekSeq;
  const d = new Date(`${state.date}T12:00:00Z`);
  const start = shift(state.date, -d.getUTCDay());
  const dates = Array.from({ length: 7 }, (_, i) => shift(start, i));
  const sums = await summariesFor(dates);
  if (seq !== weekSeq) return;
  $('week').innerHTML = dates.map((date, i) => {
    const s = sums[i];
    const wd = fmtDate(date, 'weekdayShort');
    const usable = s && inRange(date);
    const today = date === isoToday() ? ' today' : '';
    return `<button type="button" class="wday${date === state.date ? ' current' : ''}${today}" data-date="${date}"${usable ? '' : ' disabled'}
      ${date === state.date ? 'aria-current="date"' : ''} title="${esc(s ? `${s.title} · ${s.rank}` : date)}">
      <span class="wd">${wd} ${+date.slice(8)}</span>
      <span class="wt"><span class="dot" style="background:${s ? COLORS[s.color] : 'transparent'}"></span>${esc(s ? s.title : '—')}</span>
      <span class="wf">${fastMarks(s?.fasting, { inButton: true })}</span>
    </button>`;
  }).join('');
  // On narrow screens the strip scrolls: bring the current day into view.
  const cur = $('week').querySelector('.current');
  if (cur && $('week').scrollWidth > $('week').clientWidth) {
    const w = $('week'), r = cur.getBoundingClientRect(), wr = w.getBoundingClientRect();
    w.scrollLeft += r.left - wr.left - (w.clientWidth - r.width) / 2;
  }
  const today = sums[dates.indexOf(state.date)];
  const ft = fastText(today?.fasting);
  $('fastline').hidden = !ft;
  $('fastline').innerHTML = ft ? `${fastMarks(today.fasting)} <span>${esc(ft)}</span>` : '';
  renderNovenas(state.date);
  renderChurch(state.date, today);
}

export let monthSeq = 0;

export async function renderMonth() {
  const seq = ++monthSeq;
  const month = monthOf(state.date);
  $('month-title').textContent = fmtDate(month, 'monthYear');
  $('month-list').innerHTML = '<li class="msg">Loading…</li>';
  let data;
  try { data = await fetchMonth(month); } catch { data = null; }
  if (seq !== monthSeq) return;
  if (!data) {
    // A way out: the nearest month that is on the site.
    const near = RANGE ? (month < monthOf(RANGE.first) ? RANGE.first : month > monthOf(RANGE.last) ? RANGE.last : null) : null;
    $('month-list').innerHTML = `<li class="msg">${t(!navigator.onLine ? 'You are offline, and this page hasn’t been saved on this device.' : RANGE ? 'No calendar for this month on this site.' : 'No calendar for this month yet.')}
      ${near ? `<p class="empty-actions"><button type="button" class="primary" data-date="${near}" data-month-go="1">${t('Go to {month}', { month: fmtDate(near, 'monthYear') })}</button></p>` : ''}</li>`;
    return;
  }
  /** "1st Friday" / "1st Saturday" on the first Friday and Saturday of the month: opens that page. */
  const firstMark = (dt) => {
    const wd = dt.getUTCDay();
    if (dt.getUTCDate() > 7 || (wd !== 5 && wd !== 6)) return '';
    const id = wd === 5 ? 'first-friday' : 'first-saturday';
    return `<span class="firstmark" data-first="${id}">${esc(t(wd === 5 ? '1st Friday' : '1st Saturday'))}</span> `;
  };
  $('month-list').innerHTML = data.days.map((s) => {
    const dt = new Date(`${s.date}T12:00:00Z`);
    const sunday = dt.getUTCDay() === 0;
    const ok = inRange(s.date);
    // A quiet heading above each Sunday that names the week ("Week · Dominica II Adventus").
    const week = sunday && /^Dominica/i.test(s.title)
      ? `<li class="mweek" aria-hidden="true">${esc(t('Week'))} <i class="rlatin">${esc(s.title)}</i></li>` : '';
    return `${week}<li class="mrow${sunday ? ' sunday' : ''}${s.date === state.date ? ' current' : ''}${s.date === isoToday() ? ' today' : ''}">
      <button type="button" data-date="${s.date}"${ok ? '' : ' disabled'}>
        <span class="md"><b>${dt.getUTCDate()}</b> ${fmtDate(s.date, 'weekdayShort')}</span>
        <span class="mc"><span class="swatch" style="background:${COLORS[s.color]}" title="${t(COLOR_NAMES[s.color] ?? s.color)}"></span></span>
        <span class="mt">${firstMark(dt)}${esc(s.title)}${s.commemorations.length ? `<small><span class="plus" aria-label="${esc(t('Com.'))}">+</span> ${esc(s.commemorations.join(', '))}</small>` : ''}</span>
        <span class="mr">${rankHtml(s.rank, { inButton: true })}</span>
        <span class="mf">${fastMarks(s.fasting, { inButton: true })}</span>
      </button></li>`;
  }).join('');
}
