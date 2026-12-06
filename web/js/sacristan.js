// Sacristan mode: everything a priest or sacristan needs about the liturgical day on one page (Mass: rank,
// colour, Gloria, Credo, Preface, votive Masses…; Office: Matins, Lauds scheme, Vespers…).
// The facts come from the day's index (`ordo`, computed at build time in src/ordo.ts).
import { rulesOfDay } from './rules.js';
import { COMMONS, cumSanctissima, martyrologySaints, newSaints, paschaltide } from './cumsanctissima.js';
import { fastMarks, fastText } from './calendar.js';
import { fetchDay, summariesFor } from './data.js';
import { comboLabel, shownLangId, state } from './state.js';
import { $, COLOR_NAMES, COLORS, esc } from './util.js';
import { fmtDate, t, uiLang } from './ui.js';

/**
 * Latin ranks in the app's language: "III. classis" → "Third class", "Duplex I. classis" →
 * "Double of the first class". (With the app in Latin, the rank stays as the book has it.)
 */
export function rankName(rank) {
  const r = (rank || '').trim();
  if (uiLang() === 'la') return r;
  const ord = { I: 'First', II: 'Second', III: 'Third', IV: 'Fourth' };
  let m;
  if ((m = /^(I{1,3}|IV)\. classis$/.exec(r))) return t(`${ord[m[1]]} class`);
  if ((m = /^Duplex (I{1,2})\. classis$/.exec(r))) return t(`Double of the ${ord[m[1]].toLowerCase()} class`);
  if (/Semiduplex Dominica minor/i.test(r)) return t('Semidouble (lesser Sunday)');
  const words = [
    [/Duplex majus/i, 'Greater double'], [/^Duplex/i, 'Double'], [/Semiduplex/i, 'Semidouble'],
    [/Simplex/i, 'Simple'], [/Dominica major/i, 'Greater Sunday'], [/Dominica minor/i, 'Lesser Sunday'], [/Feria/i, 'Feria'],
  ];
  for (const [re, en] of words) if (re.test(r)) return r.replace(re, t(en));
  return r;
}

const yesNo = (b) => t(b ? 'Yes' : 'No');
const row = (label, value, note = '', noteClass = '') =>
  value === '' || value == null ? '' :
  `<div class="crow"><dt>${esc(t(label))}</dt><dd>${value}${note ? `<span class="cnote${noteClass ? ` ${noteClass}` : ''}">${esc(note)}</span>` : ''}</dd></div>`;
const MATINS = ['No nocturns, {lessons} lessons', 'One nocturn, {lessons} lessons', 'Two nocturns, {lessons} lessons', 'Three nocturns, {lessons} lessons'];

let seq = 0;
export async function renderSacristan() {
  const mine = ++seq;
  const out = $('sacristan-body');
  out.innerHTML = `<p class="msg">${t('Loading…')}</p>`;
  let day;
  let sum;
  try {
    [day, [sum]] = await Promise.all([fetchDay(shownLangId()), summariesFor([state.date])]);
  } catch {
    if (mine === seq) out.innerHTML = `<p class="msg">${t('No texts for this day on this site.')}</p>`;
    return;
  }
  if (mine !== seq) return;
  const o = day.ordo;
  $('sacristan-date').textContent = fmtDate(state.date, 'long');
  $('sacristan-title').textContent = day.header.title;
  $('sacristan-combo').textContent = comboLabel(state.calendar, state.version);
  if (!o) {
    out.innerHTML = `<p class="msg">${t('This day’s summary isn’t built yet. It appears after the site’s next rebuild.')}</p>`;
    return;
  }
  const colour = (c) => `<span class="swatch" style="background:${COLORS[c] || 'transparent'}"></span> ${esc(COLOR_NAMES[c] ? t(COLOR_NAMES[c]) : c)}`;
  const m = o.mass;
  const f = o.office;
  const fast = sum?.fasting && (sum.fasting.fast || sum.fasting.abstinence)
    ? `<p class="cfast">${fastMarks(sum.fasting)} ${esc(fastText(sum.fasting))}</p>` : '';
  const massHtml = m ? `
    <section class="ccard">
      <h2>${t('Mass')}</h2>
      <dl>
        ${m.title !== day.header.title ? row('Mass of', esc(m.title)) : ''}
        ${row('Rank', esc(rankName(m.rank)), uiLang() === 'la' ? '' : m.rank, 'rank')}
        ${row('Liturgical colour', colour(m.color))}
        ${row('Gloria', yesNo(m.gloria))}
        ${row('Credo', yesNo(m.credo))}
        ${row('Preface', esc(m.preface ? t(m.preface) : '—'))}
        ${row('After the Epistle', m.between ? esc(t(m.between)) : '')}
        ${m.sequence ? row('Sequence', t('Yes')) : ''}
        ${row('Commemorations', m.commemorations.length ? esc(m.commemorations.join('; ')) : '—')}
        ${row('Votive Masses', esc(t(m.votive.status[0].toUpperCase() + m.votive.status.slice(1))), t(m.votive.note))}
        ${m.masses.length ? row('Masses today', m.masses.map(esc).join('<br>')) : ''}
      </dl>
      <p class="clinks"><button type="button" data-open="mass">${t('Open the Mass')}</button></p>
    </section>` : '';
  // Rules of the day (1962): the Masses that may be said, and notices.
  const rules = m ? rulesOfDay(state.date, m.rank, state.version, m.title) : null;
  const mark = (ok) => (ok ? '<span class="rule-ok" aria-hidden="true">✓</span>' : '<span class="rule-no" aria-hidden="true">⦸</span>');
  const rulesHtml = rules ? `
    <section class="ccard">
      <details class="rules-fold">
      <summary><h2>${t('Rubrics for the Day')}</h2><span class="rules-count">${((n) => (n ? t('{n} Masses permitted', { n }) : t('No other Masses permitted')))(rules.masses.filter((r) => r.ok).length)}${rules.notices.length ? ` · ${t(rules.notices.length === 1 ? '1 notice' : '{n} notices', { n: rules.notices.length })}` : ''}</span></summary>
      <ul class="rules">
        ${rules.masses.map((r) => `<li class="${r.ok ? 'ok' : 'no'}">${mark(r.ok)} <span class="sr">${t(r.ok ? 'Permitted' : 'Not permitted')}:</span> ${esc(t(r.name))}${r.note ? `<span class="rule-note">${esc(t(r.note))}</span>` : ''}</li>`).join('')}
      </ul>
      ${rules.notices.map((n) => `<p class="rule-notice">${esc(t(n))}</p>`).join('')}
      <p class="cnote-foot">${t('The general rules of the 1960 rubrics and the 1917 Code; the bishop’s permissions and local law are not taken into account.')}</p>
      </details>
    </section>` : '';
  const vespers = f ? (f.vespers.kind === 'first' ? t('First Vespers of {feast}', { feast: esc(f.vespers.of) }) : t('Second Vespers')) : '';
  const officeHtml = f ? `
    <section class="ccard">
      <h2>${t('Divine Office')}</h2>
      <dl>
        ${row('Rank', esc(rankName(f.rank)), uiLang() === 'la' ? '' : f.rank, 'rank')}
        ${row('Psalms', esc(f.psalter ? t(f.psalter) : '—'))}
        ${row('Matins', t(MATINS[f.matins.nocturns] ?? MATINS[3], { lessons: f.matins.lessons }))}
        ${row('Te Deum', yesNo(f.matins.teDeum))}
        ${row('Lauds', t('Scheme {n}', { n: f.laudsScheme }))}
        ${f.commemorations.length ? row('Commemorations at Lauds', esc(f.commemorations.join('; '))) : ''}
        ${f.preces ? row('Preces', t('Said')) : ''}
        ${f.suffrage ? row('Suffrage', t('Said')) : ''}
        ${row('Vespers', vespers, f.vespers.commemorations.length ? `${t('Com.')} ${f.vespers.commemorations.join('; ')}` : '')}
      </dl>
      <p class="clinks">
        <button type="button" data-open="matins">${t('Matins')}</button>
        <button type="button" data-open="lauds">${t('Lauds')}</button>
        <button type="button" data-open="vespers">${t('Vespers')}</button>
        <button type="button" data-open="compline">${t('Compline')}</button>
      </p>
    </section>` : '';
  const saintsHtml = m ? await saintsCard(m) : '';
  if (mine !== seq) return;
  out.innerHTML = `${fast}${massHtml}${officeHtml}
    <p class="cnote-foot">${t('Summary drawn from Divinum Officium’s texts for this day. Votive Masses: the general rule for the day’s class; particular cases follow the rubrics.')}</p>${rulesHtml}${saintsHtml}`;
}

/**
 * The Masses of saints that may be said today (1962): the rubrics of the Missal (302–305) and the
 * decree Cum sanctissima (2020). For each: the Mass (its Common), and the colour.
 */
async function saintsCard(m) {
  const cs = cumSanctissima(state.date, m, state.version);
  if (!cs) return '';
  let saints = [];
  try { saints = await martyrologySaints(state.date); } catch { /* offline: the list is left out */ }
  const lang = uiLang();
  const pasch = paschaltide(state.date);
  const swatch = (c) => `<span class="swatch" style="background:${COLORS[c]}" title="${esc(t(COLOR_NAMES[c]))}"></span>`;
  const mass = (code) => {
    const c = COMMONS[code];
    // Not certain from the entry: no Mass or colour, only a note.
    if (!c) return `<span class="cs-check">${esc(t('Check the Martyrology: the Mass and colour can’t be told for certain from this entry.'))}</span>`;
    const introit = pasch && c.paschal ? c.paschal : c.introit;
    return `${swatch(c.color)} <span class="cs-mass">${esc(t(c.name))}${introit ? ` · <i lang="la">${esc(introit)}</i>` : ''} · ${esc(t(COLOR_NAMES[c.color]))}</span>`;
  };
  const fresh = newSaints(state.date);
  // A saint already listed as canonized after 1960 isn't repeated from the Martyrology.
  const base = (n) => n.replace(/^(St|Sts|Saint|Saints)\s+/i, '').split(',')[0].trim().toLowerCase();
  const listed = new Set(fresh.map((s) => base(s.name.en)));
  saints = saints.filter(([name]) => !listed.has(base(name)));
  const item = (name, how, latin = false) => `<li><span class="cs-name"${latin ? ' lang="la"' : ''}>${esc(name)}</span><span class="cs-how">${how}</span></li>`;
  // A commemorated feria of Advent, Lent or Passiontide, or an Ember day: violet; a martyr: red.
  const ownMass = (title) => {
    const c = /feria|hebdomad|advent|quadrages|passion|quattuor|vigil/i.test(title) && !/^\s*(s\.|ss\.|sanct)/i.test(title) ? 'violet' : /mart/i.test(title) ? 'red' : 'white';
    return `${swatch(c)} <span class="cs-mass">${esc(t('Its own Mass in the Missal'))} · ${esc(t(COLOR_NAMES[c]))}</span>`;
  };
  const coms = m.commemorations ?? [];
  const lists = [];
  if (cs.lentFeast) lists.push(`<h3>${t('The feast of the day')}</h3><ul class="cs-list">${item(cs.lentFeast, ownMass(cs.lentFeast), true)}</ul>`);
  if (cs.ok || cs.impeded) {
    if (coms.length) lists.push(`<h3>${t(cs.impeded ? 'Commemorated today (only if it is a III class feast)' : 'Commemorated today')}</h3><ul class="cs-list">${coms.map((c) => item(c, ownMass(c), true)).join('')}</ul>`);
  }
  if (cs.ok) {
    if (fresh.length) lists.push(`<h3>${t('Canonized after 1960')}</h3><ul class="cs-list">${fresh.map((s) => item(`${s.name[lang] ?? s.name.en} (${s.year})`, mass(s.common))).join('')}</ul>`);
    if (saints.length) lists.push(`<h3>${t('In the Roman Martyrology (2004) today ({n})', { n: saints.length })}</h3><ul class="cs-list">${saints.map(([name, code]) => item(name, mass(code))).join('')}</ul><p class="cs-src">${t('Roman Martyrology (2004): the saints, from the list of GCatholic. Blesseds are left out: their Mass needs a particular grant.')}</p>`);
  } else if (fresh.length) {
    lists.push(`<h3>${t('Canonized after 1960')}</h3><ul class="cs-list cs-not">${fresh.map((s) => item(`${s.name[lang] ?? s.name.en} (${s.year})`, `${t('Not today: the day does not allow it.')}`)).join('')}</ul>`);
  }
  return `
    <section class="ccard cs-card">
      <h2>${t('Masses of saints (Cum sanctissima)')}</h2>
      <p class="cs-why ${cs.ok ? 'ok' : 'no'}">${cs.ok ? '<span class="rule-ok" aria-hidden="true">✓</span>' : '<span class="rule-no" aria-hidden="true">⦸</span>'} ${esc(t(cs.why))}</p>
      <details class="cs-all">
        <summary>${t(cs.ok ? 'The Masses that may be said' : 'Details')}</summary>
        ${lists.join('')}
        <p class="cnote-foot">${t('The Common of each saint of the Martyrology is read from its entry (Martyr, Bishop, Virgin…); where it isn’t certain, none is given. A proper Mass “for certain places” may be used instead of the Common. Not in churches with only one Mass when a conventual or Rogation Mass is due (Rubrics of the Missal 304).')}</p>
      </details>
    </section>`;
}
