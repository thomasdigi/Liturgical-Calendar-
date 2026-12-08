// The week's, the month's or the year's Ordo, printed (Settings → Print, on the month page): a compact table,
// one row a day, like a printed Ordo; a week runs from Sunday to Saturday; a year prints one month to a page ("Save as PDF" keeps it). The feast, its rank, colour and commemorations; for the Mass:
// Gloria, Credo, Preface; for the Office: Matins, Te Deum, First or Second Vespers; fasting.
// Uses the customary Latin abbreviations (Gl., Cr., Praef.), with a key in the app's language.
import { fetchMonth, getJson } from './data.js';
import { comboLabel, shownLangId, state, versionHasMass } from './state.js';
import { COLOR_NAMES, esc, monthOf, shift } from './util.js';
import { fmtDate, t } from './ui.js';

const LETTER = { white: 'W', red: 'R', green: 'G', violet: 'V', rose: 'Ro', black: 'N' }; // for black-and-white printers
const MATINS = ['', 'I noct.', 'II noct.', 'III noct.'];

async function dayOrdo(date) {
  try {
    const index = await getJson(`data/${state.calendar}/${state.version}/${shownLangId()}/${date.slice(0, 4)}/${date.slice(5)}/index.json`);
    return index.ordo ?? null;
  } catch {
    return null;
  }
}

function fastMarks(f) {
  if (!f) return '';
  const partial = f.partial ?? (f.fast && !f.abstinence);
  return [f.fast ? 'F' : '', f.abstinence ? 'A' : '', partial ? 'P' : ''].filter(Boolean).map((l) => `<span class="op-fast">${l}</span>`).join('');
}

/** The table's rows: one a day. */
async function rowsHtml(days, mass) {
  const ordos = await Promise.all(days.map((d) => dayOrdo(d.date)));
  return days.map((d, i) => {
    const o = ordos[i];
    const sunday = new Date(`${d.date}T12:00:00Z`).getUTCDay() === 0;
    const m = o?.mass;
    const f = o?.office;
    const massCell = !mass ? '' : m ? [
      m.gloria ? 'Gl.' : '', m.credo ? 'Cr.' : '', m.preface ? `Praef. ${esc(t(m.preface))}` : '',
      m.commemorations.length ? `<br><i>${t('Com.')} ${esc(m.commemorations.join('; '))}</i>` : '',
    ].filter(Boolean).join(' ') : '';
    const officeCell = f ? [
      f.matins.nocturns ? `${t('Matins')}: ${MATINS[f.matins.nocturns] ?? ''}` : '',
      f.matins.teDeum ? 'Te Deum' : '',
      f.vespers.kind === 'first' ? `I Vesp. ${esc(f.vespers.of)}` : 'II Vesp.',
    ].filter(Boolean).join(' · ') : '';
    return `<tr class="${sunday ? 'op-sunday' : ''}">
      <td class="op-date"><b>${+d.date.slice(8)}</b> ${esc(fmtDate(d.date, 'weekdayShort'))}</td>
      <td class="op-col"><span class="op-swatch op-${d.color}"></span>${LETTER[d.color] ?? ''}</td>
      <td class="op-feast" lang="la"><span class="op-title">${esc(d.title)}</span> <span class="op-rank">${esc(d.rank)}</span>
        ${d.commemorations.length ? `<br><i>${t('Com.')} ${esc(d.commemorations.join('; '))}</i>` : ''}</td>
      ${mass ? `<td class="op-mass">${massCell}</td>` : ''}
      <td class="op-office">${officeCell}</td>
      <td class="op-fasting">${fastMarks(d.fasting)}</td>
    </tr>`;
  }).join('');
}

/** A table with its heading ("Ordo · December 2026"). */
function tableHtml(heading, rows, mass) {
  return `<section class="op-month"><header><h1>${t('Ordo')} · ${esc(heading)}</h1><p>${esc(comboLabel(state.calendar, state.version))}</p></header>
    <table>
      <thead><tr><th>${t('Day')}</th><th></th><th>${t('Feast')}</th>${mass ? `<th>${t('Mass')}</th>` : ''}<th>${t('Divine Office')}</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></section>`;
}

/** One month's table. */
async function monthTable(month, mass) {
  const data = await fetchMonth(month);
  return tableHtml(fmtDate(month, 'monthYear'), await rowsHtml(data.days, mass), mass);
}

/** The week of the date shown, Sunday to Saturday (it may run into the next month). */
async function weekTable(mass) {
  const sunday = shift(state.date, -new Date(`${state.date}T12:00:00Z`).getUTCDay());
  const dates = Array.from({ length: 7 }, (_, i) => shift(sunday, i));
  const days = [];
  for (const m of [...new Set(dates.map(monthOf))]) {
    try { days.push(...(await fetchMonth(m)).days.filter((d) => dates.includes(d.date))); } catch { /* a month not on the site */ }
  }
  if (!days.length) throw new Error('no days');
  return tableHtml(`${fmtDate(dates[0], 'long')} – ${fmtDate(dates[6], 'long')}`, await rowsHtml(days, mass), mass);
}

/**
 * Build the Ordo into the page (hidden on screen) and open the print dialog: the month of the
 * date shown, its week (`range` 'week'), or (`range` 'year') the whole year, a month to a page. Months not on the site
 * (or not saved, offline) are left out. `onProgress(done, total)` reports each month.
 */
export async function printOrdo(range = 'month', onProgress = () => {}) {
  const mass = versionHasMass();
  const year = state.date.slice(0, 4);
  const months = range === 'year' ? Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`) : [monthOf(state.date)];
  const tables = [];
  if (range === 'week') {
    try { tables.push(await weekTable(mass)); } catch { /* not on the site */ }
    onProgress(1, 1);
  } else for (const [i, m] of months.entries()) {
    try { tables.push(await monthTable(m, mass)); } catch { /* a month not on the site */ }
    onProgress(i + 1, months.length);
  }
  if (!tables.length) throw new Error(t('None of these days could be loaded (are you offline?).'));
  const colours = Object.entries(LETTER).map(([c, l]) => `${l} ${t(COLOR_NAMES[c])}`).join(' · ');
  const key = [
    mass ? `Gl. ${t('Gloria')} · Cr. ${t('Credo')} · Praef. ${t('Preface')}` : '',
    `I Vesp. / II Vesp. ${t('First and Second Vespers')} · noct. ${t('Nocturn')}`,
    `${t('Com.')} ${t('Commemoration')}`,
    `F ${t('fast')} · A ${t('abstinence')} · P ${t('partial abstinence')}`,
    colours,
  ].filter(Boolean).join('<br>');
  let el = document.getElementById('ordo-print');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ordo-print';
    document.body.append(el);
  }
  el.innerHTML = `${tables.join('')}
    <footer>${key}<br>${t('Drawn from Divinum Officium’s texts. Fasting: the traditional discipline (1917 Code).')}</footer>`;
  document.body.classList.add('printing-ordo');
  const done = () => { document.body.classList.remove('printing-ordo'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 100);
}
