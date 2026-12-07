// The form of the Mass (Full Mass only): Low, Sung, Solemn or Conventual, and whether Holy
// Communion is given to the faithful. Rubrics: the General Rubrics of the Roman Missal (1962)
// and its Ritus servandus. The texts themselves change only in two places: the prayers of
// Leo XIII follow a Low Mass only, and the Communion of the faithful is added when chosen.
import { $, INFO_ICON, esc, store } from './util.js';
import { t } from './ui.js';

export const massForm = () => store.get('massForm', 'low');
export const communionOn = () => store.get('massCommunion', 'off') === 'on';

const FORMS = [
  ['low', 'Low Mass', 'Low Mass (Missa lecta): the priest says every part himself, some aloud and the rest quietly (n. 511). The prayers of Leo XIII follow it; they are not in the Missal, but were ordered by Leo XIII (1884).', '271, 511'],
  ['sung', 'Sung Mass', 'Sung Mass (Missa cantata): the priest sings his parts without deacon and subdeacon, and sings the parts of the sacred ministers too; the Epistle may be sung by a lector (nn. 271, 514). Incense may be used as at a Solemn Mass (n. 426). No prayers of Leo XIII.', '271, 426, 514'],
  ['solemn', 'Solemn Mass', 'Solemn Mass: sung with deacon and subdeacon (n. 271). The celebrant sings the parts listed in n. 513 and says quietly what the ministers sing. No prayers of Leo XIII.', '271, 513'],
  ['conventual', 'Conventual Mass', 'Conventual Mass: said each day with the Divine Office by those bound to choir (n. 285), after Terce (n. 287); of itself solemn, or at least sung (n. 288). It agrees with the Office of the day (n. 286). No prayers of Leo XIII.', '285–288'],
];

/** Notes on rubric choices that do not change the texts. */
const NOTES = [
  ['Communion of the faithful', 'Given during the Mass, after the priest’s Communion (n. 502). The Confiteor and absolution are left out; the priest says “Ecce Agnus Dei” and three times “Dómine, non sum dignus” (n. 503).', '502–503'],
  ['Before a prelate', 'Before the Pope, a Cardinal, a Legate, or the Patriarch, Archbishop or Bishop in his own territory: at the blessing the priest turns to him and, with head bowed (to the Pope, kneeling), asks leave, then blesses the people on the side where the prelate is not; after the last Gospel he makes a reverence to him (Ritus servandus XII).', 'Rit. XII'],
  ['The Blessed Sacrament exposed', 'When the Sacrament is uncovered on the altar, the priest genuflects whenever he comes to the middle of the altar or leaves it (n. 517 b).', '517 b'],
];

const LATIN = [
  '<span class="rubric">℣.</span> Ecce Agnus Dei, ecce qui tollit peccáta mundi.',
  '<span class="rubric">℣.</span> Dómine, non sum dignus, ut intres sub tectum meum: sed tantum dic verbo, et sanábitur ánima mea. <span class="rubric">(ter)</span>',
  '<span class="rubric">S.</span> Corpus Dómini nostri Iesu Christi custódiat ánimam tuam in vitam ætérnam. Amen.',
];
const ENGLISH = [
  '<span class="rubric">℣.</span> Behold the Lamb of God, behold Him who takes away the sins of the world.',
  '<span class="rubric">℣.</span> Lord, I am not worthy that Thou shouldst enter under my roof: say but the word, and my soul shall be healed. <span class="rubric">(three times)</span>',
  '<span class="rubric">P.</span> May the Body of our Lord Jesus Christ keep your soul unto life everlasting. Amen.',
];

const isLeonine = (s) => /Leonis|Leonine|Leo XIII/i.test(`${s.heading?.latin ?? s.heading ?? ''} ${s.heading?.vernacular ?? ''}`);
const isPlaceholder = (s) => /^<a>Communio<\/a>$/.test((s.latin ?? s.vernacular ?? '').trim());

/** A Full Mass with the chosen form applied. `langId` picks the translation of the added Communion. */
export function applyMassForm(sections, langId) {
  const low = massForm() === 'low';
  const out = [];
  for (const s of sections) {
    if (!low && isLeonine(s)) continue;
    if (isPlaceholder(s)) {
      if (!communionOn()) continue;
      out.push({ ...s, heading: { latin: '', vernacular: '' }, latin: LATIN.join('<br>\n'), vernacular: langId === 'en' ? ENGLISH.join('<br>\n') : '' });
      continue;
    }
    out.push(s);
  }
  return out;
}

const info = (i) => `<button type="button" class="info" data-mf-info="${i}" aria-label="${esc(t('Rubric'))}">${INFO_ICON}</button>`;

let open = false; // the chooser stays folded until the reader opens it

/** The chooser under "Propers only · Full Mass": one small button naming the choice; the rest folded behind it. */
export function renderMassForm(full) {
  const box = $('massform');
  if (!box) return;
  box.hidden = !full;
  if (!full) return;
  const form = massForm();
  const label = t(FORMS.find(([id]) => id === form)[1]) + (communionOn() ? ` · ${t('Communion')}` : '');
  box.innerHTML = `<details class="mf-fold"${open ? ' open' : ''}><summary>${esc(label)}</summary><div class="mf-body">
    <div class="seg" role="group" aria-label="${esc(t('Form of the Mass'))}">${FORMS.map(([id, name]) =>
    `<button type="button" data-mf="${id}" aria-pressed="${id === form}">${esc(t(name))}</button>`).join('')}</div>${info(`f-${form}`)}
    <label class="mf-check"><input type="checkbox" id="mf-communion"${communionOn() ? ' checked' : ''}> ${esc(t('Communion of the faithful'))}</label>${info('n-0')}
    <span class="mf-more">${NOTES.slice(1).map(([name], k) => `<span>${esc(t(name))}${info(`n-${k + 1}`)}</span>`).join('')}</span>
    <p class="hint mf-note" id="mf-note" hidden></p></div></details>`;
  box.querySelector('details').addEventListener('toggle', (e) => { open = e.target.open; });
}

export function initMassForm(rerender) {
  const box = $('massform');
  if (!box) return;
  box.addEventListener('click', (e) => {
    const f = e.target.closest('[data-mf]');
    if (f) { store.set('massForm', f.dataset.mf); renderMassForm(true); rerender(); return; }
    const i = e.target.closest('[data-mf-info]');
    if (i) {
      const [kind, key] = i.dataset.mfInfo.split('-');
      const [, , text] = kind === 'f' ? FORMS.find(([id]) => id === key) : ['', ...NOTES[+key]];
      const note = $('mf-note');
      const same = !note.hidden && note.dataset.key === i.dataset.mfInfo;
      note.hidden = same;
      note.dataset.key = i.dataset.mfInfo;
      note.textContent = t(text);
    }
  });
  box.addEventListener('change', (e) => {
    if (e.target.id === 'mf-communion') { store.set('massCommunion', e.target.checked ? 'on' : 'off'); renderMassForm(true); rerender(); }
  });
}
