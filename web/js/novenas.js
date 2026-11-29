// Devotions in my calendar (Settings, off unless chosen): on the days of a novena or a
// consecration chosen, one quiet line under the day's feast, "Today begins: …" on its first day,
// then "… · day 4 of 9". Movable ones follow Easter; the others are fixed dates.
import { $, esc, store } from './util.js';
import { t, uiLang } from './ui.js';
import { easter } from './easter.js';

const DAY = 864e5;
const add = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const diff = (a, b) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / DAY);
const m = (la, en, de, fr, es, pt) => ({ la, en, de, fr, es, pt });

/** The last Sunday of October (Christ the King). */
function christTheKing(y) {
  const d = new Date(Date.UTC(y, 9, 31));
  d.setUTCDate(31 - d.getUTCDay());
  return d.toISOString().slice(0, 10);
}

/** Each devotion: its name and, for a year, its periods as [first day, last day]. */
export const NOVENAS = [
  { id: 'immaculate', name: m('Novena Immaculatae Conceptionis', 'Novena to the Immaculate Conception', 'Novene zur Unbefleckten Empfängnis', 'Neuvaine à l’Immaculée Conception', 'Novena a la Inmaculada Concepción', 'Novena à Imaculada Conceição'), when: (y) => [[`${y}-11-29`, `${y}-12-07`]] },
  { id: 'standrew', name: m('Novena S. Andreae (ad Nativitatem)', 'St Andrew Christmas Novena', 'Andreas-Weihnachtsnovene', 'Neuvaine de Noël de saint André', 'Novena de Navidad de San Andrés', 'Novena de Natal de Santo André'), when: (y) => [[`${y}-11-30`, `${y}-12-24`]] },
  { id: 'guadalupe', name: m('Novena B.M.V. de Guadalupe', 'Novena to Our Lady of Guadalupe', 'Novene zu Unserer Lieben Frau von Guadalupe', 'Neuvaine à Notre-Dame de Guadalupe', 'Novena a Nuestra Señora de Guadalupe', 'Novena a Nossa Senhora de Guadalupe'), when: (y) => [[`${y}-12-03`, `${y}-12-11`]] },
  { id: 'christmas', name: m('Novena Nativitatis Domini', 'Christmas Novena', 'Weihnachtsnovene', 'Neuvaine de Noël', 'Novena de Navidad', 'Novena de Natal'), when: (y) => [[`${y}-12-16`, `${y}-12-24`]] },
  { id: 'joseph', name: m('Novena S. Ioseph', 'Novena to St Joseph', 'Novene zum heiligen Josef', 'Neuvaine à saint Joseph', 'Novena a San José', 'Novena a São José'), when: (y) => [[`${y}-03-10`, `${y}-03-18`]] },
  { id: 'mercy', name: m('Novena Divinae Misericordiae', 'Divine Mercy Novena', 'Novene zur Göttlichen Barmherzigkeit', 'Neuvaine à la Divine Miséricorde', 'Novena de la Divina Misericordia', 'Novena da Divina Misericórdia'), when: (y) => [[add(easter(y), -2), add(easter(y), 6)]] },
  { id: 'holyghost', name: m('Novena Spiritus Sancti', 'Novena to the Holy Ghost', 'Pfingstnovene', 'Neuvaine au Saint-Esprit', 'Novena al Espíritu Santo', 'Novena ao Espírito Santo'), when: (y) => [[add(easter(y), 40), add(easter(y), 48)]] },
  { id: 'sacredheart', name: m('Novena Sacratissimi Cordis Iesu', 'Novena to the Sacred Heart', 'Herz-Jesu-Novene', 'Neuvaine au Sacré-Cœur', 'Novena al Sagrado Corazón', 'Novena ao Sagrado Coração'), when: (y) => [[add(easter(y), 59), add(easter(y), 67)]] },
  { id: 'anthony', name: m('Novena S. Antonii', 'Novena to St Anthony', 'Novene zum heiligen Antonius', 'Neuvaine à saint Antoine', 'Novena a San Antonio', 'Novena a Santo Antônio'), when: (y) => [[`${y}-06-04`, `${y}-06-12`]] },
  { id: 'assumption', name: m('Novena Assumptionis B.M.V.', 'Novena for the Assumption', 'Novene zu Mariä Himmelfahrt', 'Neuvaine de l’Assomption', 'Novena de la Asunción', 'Novena da Assunção'), when: (y) => [[`${y}-08-06`, `${y}-08-14`]] },
  { id: 'nativitybvm', name: m('Novena Nativitatis B.M.V.', 'Novena for the Nativity of Our Lady', 'Novene zu Mariä Geburt', 'Neuvaine de la Nativité de Marie', 'Novena de la Natividad de María', 'Novena da Natividade de Nossa Senhora'), when: (y) => [[`${y}-08-30`, `${y}-09-07`]] },
  { id: 'sorrows', name: m('Novena Septem Dolorum B.M.V.', 'Novena to Our Lady of Sorrows', 'Novene zur Schmerzhaften Mutter', 'Neuvaine à Notre-Dame des Douleurs', 'Novena a Nuestra Señora de los Dolores', 'Novena a Nossa Senhora das Dores'), when: (y) => [[`${y}-09-06`, `${y}-09-14`]] },
  { id: 'michael', name: m('Novena S. Michaelis Archangeli', 'Novena to St Michael', 'Novene zum heiligen Erzengel Michael', 'Neuvaine à saint Michel', 'Novena a San Miguel', 'Novena a São Miguel'), when: (y) => [[`${y}-09-20`, `${y}-09-28`]] },
  { id: 'therese', name: m('Novena S. Teresiae a Iesu Infante', 'Novena to St Thérèse', 'Novene zur heiligen Theresia vom Kinde Jesus', 'Neuvaine à sainte Thérèse', 'Novena a Santa Teresita', 'Novena a Santa Teresinha'), when: (y) => [[`${y}-09-24`, `${y}-10-02`]] },
  { id: 'christking', name: m('Novena D.N.I.C. Regis', 'Novena to Christ the King', 'Christkönigsnovene', 'Neuvaine au Christ-Roi', 'Novena a Cristo Rey', 'Novena a Cristo Rei'), when: (y) => [[add(christTheKing(y), -9), add(christTheKing(y), -1)]] },
  { id: 'souls', name: m('Novena pro animabus in Purgatorio', 'Novena for the Holy Souls', 'Novene für die Armen Seelen', 'Neuvaine pour les âmes du Purgatoire', 'Novena por las almas del Purgatorio', 'Novena pelas almas do Purgatório'), when: (y) => [[`${y}-10-24`, `${y}-11-01`]] },
  { id: 'medal', name: m('Novena Numismatis Miraculosi', 'Novena to Our Lady of the Miraculous Medal', 'Novene zur Wundertätigen Medaille', 'Neuvaine à Notre-Dame de la Médaille miraculeuse', 'Novena a la Medalla Milagrosa', 'Novena a Nossa Senhora das Graças'), when: (y) => [[`${y}-11-18`, `${y}-11-26`]] },
  // St Louis de Montfort: 33 days, ending the day before a feast of Our Lady (the consecration).
  { id: 'consecration', name: m('Consecratio totalis B.M.V. (S. Ludovici de Montfort)', 'Total Consecration to Mary (St Louis de Montfort)', 'Ganzhingabe an Maria (hl. Ludwig von Montfort)', 'Consécration totale à Marie (saint Louis-Marie de Montfort)', 'Consagración total a María (San Luis de Montfort)', 'Consagração total a Maria (São Luís de Montfort)'),
    when: (y) => [`${y}-03-25`, `${y}-08-15`, `${y}-12-08`].map((feast) => [add(feast, -33), add(feast, -1)]) },
];

const on = () => store.get('novenas', 'off') === 'on';
const chosen = () => { try { return new Set(JSON.parse(store.get('novenaList', 'null')) ?? NOVENAS.map((n) => n.id)); } catch { return new Set(NOVENAS.map((n) => n.id)); } };
const nameOf = (n) => n.name[uiLang()] ?? n.name.en;

/** The chosen devotions running on `date`: { novena, day, length }. */
export function novenasOn(date) {
  const y = +date.slice(0, 4);
  const out = [];
  for (const n of NOVENAS) {
    for (const yy of [y - 1, y]) for (const [a, b] of n.when(yy)) {
      if (date >= a && date <= b) out.push({ novena: n, day: diff(date, a) + 1, length: diff(b, a) + 1 });
    }
  }
  return out;
}

/** The line under the day's feast (the day page). */
export function renderNovenas(date) {
  const line = $('novenaline');
  const list = on() ? novenasOn(date).filter((x) => chosen().has(x.novena.id)) : [];
  line.hidden = !list.length;
  line.innerHTML = list.map(({ novena, day, length }) => `<span>✦ ${esc(day === 1
    ? t('Today begins: {name}', { name: nameOf(novena) })
    : t('{name} · day {n} of {total}', { name: nameOf(novena), n: day, total: length }))}</span>`).join('');
}

/** Settings → Devotions in my calendar: the switch, and which devotions. */
export function initNovenas(rerender) {
  const box = $('novenas-on');
  const list = $('novena-list');
  const draw = () => {
    box.checked = on();
    list.hidden = !on();
    const c = chosen();
    list.innerHTML = NOVENAS.map((n) => `<label class="check"><input type="checkbox" value="${n.id}"${c.has(n.id) ? ' checked' : ''}> ${esc(nameOf(n))}</label>`).join('');
  };
  box.onchange = () => { store.set('novenas', box.checked ? 'on' : 'off'); draw(); rerender(); };
  list.onchange = () => {
    store.set('novenaList', JSON.stringify([...list.querySelectorAll('input:checked')].map((i) => i.value)));
    rerender();
  };
  draw();
  return draw; // (drawn again when the app's language changes)
}
