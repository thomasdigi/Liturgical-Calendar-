// Tap a part's red heading (Introitus, Oratio, Hymnus…) to read the rule that governs it: the
// numbers of the 1960 Code of Rubrics in Divinum Officium's English (web/js/devotions/rubrics/),
// with the book and the numbers, and a button to the whole chapter. Only for the Roman Mass and
// Office of 1962, the books these rubrics are for.
import { $, esc } from './util.js';
import { t } from './ui.js';
import { state } from './state.js';

/** Mass: the General Rubrics of the Roman Missal (nn. 269–530), chapter VIII. */
const MASS = {
  Incipit: [424, 426], Introitus: [427, 429], Kyrie: [430], Gloria: [431, 432], Oratio: [433, 441],
  Lectio: [466, 468], Graduale: [469, 470], Evangelium: [471, 474], Credo: [475, 477],
  Offertorium: [478, 479], Secreta: [480, 481], Præfatio: [482, 499], Prefatio: [482, 499],
  Canon: [500, 501], 'Preparatio Communionis': [502, 504], Communio: [504], Postcommunio: [505, 506],
  Conclusio: [507, 510],
};
/** Office: the General Rubrics of the Roman Breviary (nn. 138–268), chapter V. */
const OFFICE = {
  Incipit: [178, 180], Conclusio: [178, 181], 'Antiphona finalis B.M.V.': [181], Invitatorium: [182, 184],
  Hymnus: [185, 189], Psalmi: [190, 202], 'Psalmi cum lectionibus': [204, 239],
  'Canticum: Benedictus': [200, 201], 'Canticum: Magnificat': [200, 201], 'Canticum: Nunc dimittis': [200, 201],
  'Capitulum Responsorium Versus': [240, 245], 'Capitulum Hymnus Versus': [240, 245], Capitulum: [240, 245],
  'Lectio brevis': [242], Oratio: [246, 259], 'Preces Feriales': [260, 260],
};
const HOURS = /^(matins|lauds|prime|terce|sext|none|vespers|compline)/;

/** The rule for a part's heading, as "doc:from-to", or ''. */
export function ruleFor(partId, heading) {
  if (state.version !== '1962' || !heading) return '';
  const h = heading.replace(/<[^>]+>/g, '').trim();
  const r = /^mass/.test(partId) ? MASS[h] : HOURS.test(partId) ? OFFICE[h] ?? (/^Lectio \d/.test(h) ? [211, 225] : null) : null;
  return r ? `${/^mass/.test(partId) ? 'missal' : 'breviary'}:${r[0]}-${r[1] ?? r[0]}` : '';
}

const BOOK = { missal: 'General Rubrics of the Roman Missal (1960)', breviary: 'General Rubrics of the Roman Breviary (1960)' };

/** Open the rule: its numbers from the chapter, in a small window. */
export async function openRule(spec) {
  const [doc, range] = spec.split(':');
  const [from, to] = range.split('-').map(Number);
  const { default: d } = await import(`./devotions/rubrics/${doc}.js`);
  const box = document.createElement('div');
  let chapter = null;
  const paras = [];
  for (const ch of d.chapters) {
    box.innerHTML = ch.html;
    // A number's paragraph runs until the next number (its lettered sub-paragraphs included).
    let n = 0;
    for (const el of [...box.children]) {
      const m = /^n(\d+)$/.exec(el.id || '');
      if (m) n = +m[1];
      if (n >= from && n <= to && !/^H[1-6]$/.test(el.tagName)) { paras.push(el.outerHTML); chapter ??= ch; }
    }
  }
  if (!paras.length) return;
  const nums = from === to ? t('n. {n}', { n: from }) : t('nn. {n}', { n: `${from}–${to}` });
  $('rubric-title').textContent = `${t(BOOK[doc])}, ${nums}`;
  $('rubric-text').innerHTML = paras.join('');
  $('rubric-src').textContent = t('English: Divinum Officium (from Seasoltz, The New Liturgy, 1966).');
  $('rubric-chapter').onclick = () => {
    $('rubric-dlg').close?.();
    window.dispatchEvent(new CustomEvent('open-page', { detail: { page: 'devotion', devotion: doc === 'missal' ? 'rubrics-mass' : 'rubrics-office', appendix: `${doc}:${chapter.id}` } }));
  };
  $('rubric-chapter').textContent = `${t('The whole chapter')} ›`;
  const dlg = $('rubric-dlg');
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  $('rubric-text').scrollTop = 0;
}

/** A tap on a heading with a rule opens it. */
export function initRuleLinks() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rule]');
    if (b) openRule(b.dataset.rule);
  });
  $('rubric-close').onclick = () => $('rubric-dlg').close?.();
  $('rubric-dlg').addEventListener('click', (e) => { if (e.target === $('rubric-dlg')) $('rubric-dlg').close?.(); });
}
