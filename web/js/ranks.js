// Tap a day's rank for what it means (the abbreviations of the Cistercian Breviary, and the classes).
import { toggleTip } from './tip.js';
import { esc } from './util.js';

const CIST = 'Cistercian rank. ';
const MEANINGS = {
  'iij. Lect. et M.': `${CIST}“Three lessons and a Memorial”: Matins has three readings, and another Office is remembered with a short memorial.`,
  'xij. Lect. et M.': `${CIST}“Twelve lessons and a Memorial”: a feast with the longer Matins of twelve readings, and another Office remembered with a memorial.`,
  'MM. min.': `${CIST}A feast rank above the twelve-lesson feasts (the lesser of two). Divinum Officium gives the abbreviation without spelling it out.`,
  'MM. maj.': `${CIST}A feast rank above the twelve-lesson feasts (the greater of two). Divinum Officium gives the abbreviation without spelling it out.`,
  'Serm. min.': `${CIST}“Sermon feast” (lesser): a high rank, with a sermon among the readings of Matins.`,
  'Serm. maj.': `${CIST}“Sermon feast” (greater): among the highest ranks of feasts, with a sermon among the readings of Matins.`,
  'Feria': 'An ordinary weekday: no feast of its own.',
  'Feria major': 'A weekday of greater rank (as in Advent or Lent): it gives way to fewer feasts.',
  'Feria privilegiata': 'A weekday with a special privilege: its Office is kept over most feasts.',
  'Dominica minor': 'A Sunday of lesser rank: an ordinary Sunday of the year.',
  'Dominica I. classis': 'A Sunday of the first class: its Office is kept over almost every feast.',
  'Dominica II. classis': 'A Sunday of the second class: its Office is kept over most feasts.',
  'Vigilia': 'A vigil: the day before a feast.',
  'Vigiliaprivilegiata': 'A privileged vigil: the day before a great feast.',
  'Dies Octavæ I. classis': 'The octave day: the eighth day of a great feast, of the first class.',
  'I. classis': 'First class: the highest rank (the greatest feasts and Sundays).',
  'II. classis': 'Second class: a major feast or Sunday.',
  'III. classis': 'Third class: an ordinary feast.',
  'IV. classis': 'Fourth class: an ordinary day (a weekday or a simple feast).',
};

/** The rank as shown: a tappable word when we can say what it means. */
/** inButton: inside another button (the month list), where a second control may not be nested: the mouse still opens it. */
export function rankHtml(rank, { inButton = false } = {}) {
  return MEANINGS[rank] ? `<span class="rankbtn"${inButton ? '' : ' role="button" tabindex="0"'} data-rank="${esc(rank)}">${esc(rank)}</span>` : esc(rank ?? '');
}

export function initRankTips() {
  const open = (e) => {
    const el = e.target.closest?.('[data-rank]');
    if (!el || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    e.stopPropagation();
    toggleTip(el, `<p class="tip-title">${esc(el.dataset.rank)}</p><p>${esc(MEANINGS[el.dataset.rank])}</p>`);
  };
  document.addEventListener('click', open, true);
  document.addEventListener('keydown', open, true);
}
