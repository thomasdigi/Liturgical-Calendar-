// The Ambrosian rite and the Use of Sarum (Rite → Ambrosian, Sarum) on the same page as the other
// rites, with the same controls: Mass or Office, the edition in the Version menu, the language,
// Both / Latin / translation, the layout, the text size, reading mode and Jump to. For the Ambrosian
// and Sarum Mass the date chooses the Mass (rites/ambrosian-day.js, rites/sarum-day.js); the Part menu
// chooses another for that date. The Sarum Office: the date chooses its section (rites/sarum-day.js, sarumOffice).
// The texts are in web/js/rites/ (a part is [id, { la, en }, blocks]).
import { $, esc, store } from './util.js';
import { t } from './ui.js';
import { config, lang, riteOf, state } from './state.js';

export const BOOK_RITES = ['ambrosian', 'sarum', 'carmelite', 'carthusian', 'lyon', 'premonstratensian'];
const NAMES = { ambrosian: 'Ambrosian rite', sarum: 'Use of Sarum', carmelite: 'Carmelite rite', carthusian: 'Carthusian rite', lyon: 'Rite of Lyon', premonstratensian: 'Premonstratensian rite' };

/** The rite shown as a book now ('' for the day view). */
export const bookOn = () => (state.page !== 'day' ? '' : BOOK_RITES.includes(state.bookRite) ? state.bookRite : parvumOn());

/** The Dominican and Cistercian rites show their Little Office of Our Lady as a book too (Version menu);
 *  so does the Roman rite its Monastic one ('monastic'). PARVUM_OF: the rite each is under. */
export const PARVUM_RITES = ['dominican', 'cistercian'];
export const PARVUM_OF = { dominican: 'dominican', cistercian: 'cistercian', monastic: 'roman' };
export const parvumOn = () => (!state.bookRite && !state.slavonic && PARVUM_OF[state.parvum] && riteOf(state.version) === PARVUM_OF[state.parvum] ? state.parvum : '');
/** An edition's name in the Version menu: the Little Offices with their year (and note). */
export const editionLabel = (x) => (x.year ? `${t(x.label)} (${t(x.year)})${x.note ? ` – ${t(x.note)}` : ''}` : x.label);

let RITES = null;
export const loadRites = async () => {
  const idx = await import('./rites/index.js');
  await Promise.all([bookOn(), state.bookRite].filter(Boolean).map(idx.loadRite));
  RITES = idx.RITES;
  DAYMASS ??= { ambrosian: (await import('./rites/ambrosian-day.js')).ambrosianMass, sarum: (await import('./rites/sarum-day.js')).sarumMass };
  DAYOFFICE ??= (await import('./rites/sarum-day.js')).sarumOffice;
  SEEK ??= (await import('./rites/sarum-day.js')).sarumSeek;
  VESPERS ??= (await import('./rites/ambrosian-office.js')).ambrosianVespers;
  HOURSET ??= (await import('./rites/ambrosian-day.js')).ambrosianHoursSet;
  return RITES;
};

/** Where the reader is in a rite: { mass: { ed, part, date }, office: { ed, part, date } } (remembered).
 *  date: the date on which the part was chosen by hand; on other dates the calendar chooses (Ambrosian). */
const placeOf = (rite) => { try { return JSON.parse(store.get(`book:${rite}`, '{}')) || {}; } catch { return {}; } };
export function setPlace(patch) {
  const rite = bookOn(), p = placeOf(rite);
  p[mode()] = { ...p[mode()], date: state.date, ...patch };
  store.set(`book:${rite}`, JSON.stringify(p));
}
/** Mass or Office: the Office only where the rite has it here. */
const mode = () => (parvumOn() || (RITES?.[state.bookRite] && !RITES[state.bookRite].mass.length) || (state.view === 'office' && RITES?.[state.bookRite]?.office.length) ? 'office' : 'mass');

let DAYMASS = null, DAYOFFICE = null, SEEK = null, VESPERS = null, HOURSET = null;
/** Does the date choose the text here? (the Ambrosian rite: the Mass by its calendar, Vespers by the weekday;
 *  the Use of Sarum: the Mass by its calendar, the Office's section by its day) */
const dated = (ed) => !ed?.undated && (state.bookRite === 'ambrosian' || state.bookRite === 'sarum');

/** The Full Mass (the Ordinary with the day's parts in it): the Ambrosian Mass, when chosen. */
export const fullBook = () => state.bookRite === 'ambrosian' && mode() === 'mass' && state.massMode === 'full';

/** The edition and part shown now, and the day's plan when the date chose it. */
function current() {
  const rite = RITES[bookOn()];
  const m = mode();
  const p = placeOf(bookOn())[m] ?? {};
  const ed = rite[m].find((x) => x.id === p.ed) ?? rite[m][0];
  const parts = ed.parts.filter(([id]) => id !== '§');
  let plan = null, want = p.part;
  if (dated(ed) && p.date !== state.date) {
    if (m === 'mass' && DAYMASS) { plan = DAYMASS[state.bookRite](state.date); want = plan.id ?? ''; }
    if (m === 'office' && state.bookRite === 'sarum' && DAYOFFICE) { plan = DAYOFFICE(state.date); want = plan.id; }
    else if (m === 'office' && VESPERS) {
      const v = VESPERS(state.date, (x) => parts.some(([id]) => id === x));
      want = v.id;
      if (v.note.length) plan = { id: v.id, note: v.note, orat: v.orat, comm: v.comm };
    }
  }
  const part = parts.find(([id]) => id === want) ?? (plan ? null : parts.find(([id]) => id === p.part) ?? parts[0]);
  return { rite, m, ed, part, plan };
}

/** The Version menu holds the editions, the Calendar menu says there is none yet, the Part menu the parts. */
export function syncBookControls() {
  if (!bookOn() || !RITES?.[bookOn()]) return;
  const { rite, m, ed, part } = current();
  // The Dominican and Cistercian Little Office: the rite's versions are in the menu beside it.
  const others = parvumOn() ? config.versions.filter((v) => riteOf(v.id) === PARVUM_OF[parvumOn()]).map((v) => `<option value="${v.id}">${esc(t(v.label))}</option>`).join('') : '';
  $('version').innerHTML = others + rite[m].map((x) => `<option value="${x.id}">${esc(editionLabel(x))}</option>`).join('');
  $('version').value = ed.id;
  $('calendar').innerHTML = `<option>${esc(ed.undated ? t('Every day') : !dated(ed) ? t('No calendar yet') : state.bookRite === 'sarum' ? t('Use of Sarum') : t('Ambrosian (1954)'))}</option>`;
  const opts = [];
  let open = false;
  for (const [id, name] of ed.parts) {
    if (id === '§') { if (open) opts.push('</optgroup>'); opts.push(`<optgroup label="${esc(name[state.lang] ?? name.en)}">`); open = true; continue; }
    opts.push(`<option value="${esc(id)}">${esc(name.la)}</option>`);
  }
  if (open) opts.push('</optgroup>');
  if (!part) opts.unshift(`<option value="">${esc(t('The Mass of the day is not here yet'))}</option>`);
  $('book-part').innerHTML = opts.join('');
  $('book-part').value = part?.[0] ?? '';
  document.querySelectorAll('#view button').forEach((b) => {
    if (b.dataset.view === 'office') b.disabled = !rite.office.length;
    if (b.dataset.view === 'mass') b.disabled = !rite.mass.length;
    b.setAttribute('aria-pressed', String(b.dataset.view === m));
  });
}

/* ---------- the text, as sections like the day's texts ---------- */

// ℣. ℟. Ant. and the Ambrosian labels (Psallenda, Completorium, Iter…) are cues, not words to say: in red.
const lines = (s) => esc(s).split('\n').map((l) => l.replace(/^(℣\.|℟\.|Ant\.|Completorium(?: I{1,3}| IV)?\.|Psallenda\.|Iter\.|Again:|(?:Antiphona|Responsorium) in choro\.|Responsorium post hymnum\.|(?:Antiphon|Responsory) in choir\.|Responsory after the hymn\.)\s*/, '<span class="rubric">$1</span> ').replace(/✠/g, '<span class="rubric cross">✠</span>'));

/** The blocks of a part as sections: each heading starts one; prayers are its lines, Latin beside the translation. */
function sections(list, L) {
  const out = [];
  let s = null;
  const close = () => {
    if (!s) return;
    const paired = s.la.length > 1 && s.la.length === s.vn.length;
    const col = (a, odd) => (paired ? a.map((x, n) => `<div class="ln" style="--r:${2 * n + odd}">${x}</div>`).join('') : a.join('<br>'));
    const head = s.h ? `<h3><span class="la">${esc(s.h.la)}</span>${s.h.vn && s.h.vn !== s.h.la ? `<span class="vn"> · ${esc(s.h.vn)}</span>` : ''}</h3>` : '';
    const jump = s.h ? ` data-jump="${esc(s.h.la)}" data-en="${esc(s.h.en)}"` : '';
    out.push(s.la.length || s.vn.length
      ? `<section id="b${out.length}"${jump}${paired ? ' class="paired"' : ''}>${head}<div class="col la" lang="la">${col(s.la, 2)}</div><div class="col vn" lang="${L.htmlLang}">${col(s.vn, 3)}</div></section>`
      : `<section class="marker" id="b${out.length}"${jump}>${head}</section>`);
    s = null;
  };
  const vnOf = (x) => x[L.id] ?? x[L.id.split('-')[0]] ?? x.en ?? x.la;
  for (const b of list) {
    if (b.slot) continue; // a place for the day's text in the Full Mass (rites/ambrosian-full.js)
    if (b.brk) { close(); continue; } // the Ordinary goes on after the day's text, under no heading
    if (b.h) { close(); s = { h: { la: b.h.la, vn: vnOf(b.h), en: b.h.en ?? '' }, la: [], vn: [] }; continue; }
    s ??= { h: null, la: [], vn: [] };
    if (b.prayer) {
      // The Slavonic Mass: a part with no translation in the language chosen shows its Latin (lat), in grey.
      const noTr = b.prayer.lat && L.id !== 'la' && !(b.prayer[L.id] ?? b.prayer[L.id.split('-')[0]]);
      let a = lines(b.prayer.la ?? ''), v = lines((noTr ? b.prayer.lat : vnOf(b.prayer)) ?? '');
      if (a.length !== v.length) { a = [a.join(' ')]; v = [v.join(' ')]; }
      // no translation yet: the Latin again, in grey
      if (noTr || (b.prayer.nt && !b.prayer[L.id] && L.id !== 'la')) v = v.map((x) => `<span class="untr">${x}</span>`);
      // a part only partly translated: only the lines still in Latin are grey
      else if (b.prayer.nt && L.id !== 'la' && a.length === v.length) v = v.map((x, i) => (x === a[i] ? `<span class="untr">${x}</span>` : x));
      s.la.push(...a); s.vn.push(...v);
    } else if (b.rubric) {
      // The instructions are in the translation only: in red in both columns, so they show whichever is chosen.
      const r = `<span class="rubric small">${esc(vnOf(b.rubric))}</span>`;
      s.la.push(b.rubric.la ? `<span class="rubric small">${esc(b.rubric.la)}</span>` : r); s.vn.push(r);
    } else if (b.html) {
      s.la.push(b.html.la ?? ''); s.vn.push(vnOf(b.html) ?? '');
    }
  }
  close();
  return out.join('');
}

/** A saint's own prayers (web/ambrosian/vesp-orat.json, by MMDD) in place of the Common's Oratio I–IV. */
let ORAT = null;
async function withOrat(body, key) {
  ORAT ??= fetch('ambrosian/vesp-orat.json').then((r) => r.json()).catch(() => { ORAT = null; return {}; });
  const o = (await ORAT)[key];
  if (!o) return body;
  body = [...body];
  for (const n of ['I', 'II', 'III', 'IV']) {
    if (!o[n]) continue;
    const i = body.findIndex((b) => b.h?.la === `Oratio ${n}`);
    if (i < 0) continue;
    let j = i + 1;
    while (j < body.length && !body[j].h && !body[j].prayer?.la.startsWith('℣. Dominus vobiscum')) j++;
    body.splice(i + 1, j - i - 1, { rubric: { en: `Of ${o.t} (p. ${o.p}):` } }, { prayer: o[n] });
  }
  return body;
}

/** A Mass from the Common ({use: id} after the book's pointer): the Common's text, with the day's own sections
 *  (the headings after the pointer, e.g. its own Oratio super populum) in place of the Common's. */
async function withUse(body, parts, inner = false) {
  const at = body.findIndex((b) => b.use);
  if (at < 0) return body;
  const p = parts.find(([id]) => id === body[at].use);
  let cb = typeof p?.[2] === 'function' ? await p[2]().catch(() => null) : p?.[2];
  if (!cb) return body.filter((b) => !b.use);
  cb = await withUse(cb, parts, true); // a Common that itself borrows from another (Doctor and Priest from Doctor and Bishop)
  // A commemorated saint's prayers (after a 'Commemoratio' heading) are not merged: they follow the Common Mass.
  const rest = body.slice(at + 1), cm = rest.findIndex((b) => /^Commem/.test(b.h?.la ?? ''));
  const own = cm < 0 ? rest : rest.slice(0, cm), after = cm < 0 ? [] : rest.slice(cm), sec = (b, i) => { let j = i + 1; while (j < b.length && !b[j].h) j++; return b.slice(i, j); };
  const mine = new Map(own.map((b, i) => [b.h?.la, i]).filter(([k]) => k).map(([k, i]) => [k, sec(own, i)]));
  const out = [];
  for (let i = 0; i < cb.length; i++) {
    const s = cb[i].h && mine.get(cb[i].h.la);
    if (s) { out.push(...s); mine.delete(cb[i].h.la); i += sec(cb, i).length - 1; } else out.push(cb[i]);
  }
  for (const s of mine.values()) out.push(...s);
  out.push(...after);
  if (inner) return out; // the borrowed Common's own pointer and rubric are not shown twice
  return [...body.slice(0, at), { rubric: { en: `The Mass from the Common follows (N.: the saint’s name)${own.some((b) => b.h) ? ', with this day’s own parts in their places' : ''}:` } }, ...out];
}

/** A service put together from other parts (the Sarum Office of a day: scripts/py/sarcomm/*.dsl, T lines): each
 *  {take: {id, from, to}} becomes that part's blocks from the one that starts with `from` up to the one that starts
 *  with `to` (not included; empty: to the end); `from` may be "anchor >> first words". A block's text is its heading,
 *  its Latin or its rubric. */
async function withTake(body, parts) {
  if (!body.some((b) => b.take)) return body;
  const got = new Map(), text = (b) => b.h?.la ?? b.prayer?.la ?? b.rubric?.en ?? '';
  const load = (id) => {
    if (!got.has(id)) {
      const p = parts.find(([pid]) => pid === id);
      got.set(id, Promise.resolve(typeof p?.[2] === 'function' ? p[2]() : p?.[2] ?? []).catch(() => []));
    }
    return got.get(id);
  };
  const out = [];
  for (const b of body) {
    if (!b.take) { out.push(b); continue; }
    // "anchor >> first words": the first block with those words after the anchor (a day's own Lectio ii.).
    const [anchor, from] = b.take.from.includes(' >> ') ? b.take.from.split(' >> ') : ['', b.take.from];
    const src = await load(b.take.id), a = anchor ? src.findIndex((x) => text(x).startsWith(anchor)) : 0;
    const i = a < 0 ? -1 : src.findIndex((x, k) => k >= a && text(x).startsWith(from));
    if (i < 0) { out.push({ rubric: { en: `(${b.take.from}…: not found in this copy; check.)` } }); continue; }
    const j = b.take.to ? src.findIndex((x, k) => k > i && text(x).startsWith(b.take.to)) : src.length;
    out.push(...src.slice(i, j < 0 ? i + 1 : j));
  }
  return out;
}

/** A commemoration at Vespers, before the Conclusion: the saint's own first prayer (vesp-orat.json), else the first
 *  prayer of their Common, with N. for the name (check: the book's Psallenda and verse of the commemoration are not
 *  shown). */
async function withComm(body, c, parts) {
  ORAT ??= fetch('ambrosian/vesp-orat.json').then((r) => r.json()).catch(() => { ORAT = null; return {}; });
  const o = (await ORAT)[c.key];
  let pr = o?.I ?? o?.II, from = o ? ` (p. ${o.p})` : '';
  if (!pr && c.common) {
    const part = parts.find(([id]) => id === `vesp-c-${c.common}2`) ?? parts.find(([id]) => id === `vesp-c-${c.common}1`);
    const cb = typeof part?.[2] === 'function' ? await part[2]().catch(() => []) : part?.[2] ?? [];
    const i = cb.findIndex((b) => b.h?.la === 'Oratio I');
    pr = i >= 0 ? cb.slice(i + 1).find((b) => b.prayer)?.prayer : null;
    from = ', from the Common (N.: the saint\'s name)';
  }
  if (!pr) return body;
  const at = body.findIndex((b) => b.h?.la === 'Conclusio');
  const add = [{ h: { la: 'Commemoratio', en: 'Commemoration' } }, { rubric: { en: `Of ${c.title}${from} (check):` } }, { prayer: pr }];
  return at < 0 ? [...body, ...add] : [...body.slice(0, at), ...add, ...body.slice(at)];
}

/** Terce, Sext and None take the prayers of the day's First Vespers (the Diurnal, 1882: "Orat. I de Vesp. I" at Terce,
 *  "Orat. II" at Sext, "Orat. ult." at None): last evening's Vespers if they were today's First; else this evening's,
 *  unless they are tomorrow's First Vespers; else the day's own Office (St Stephen's, said after Christmas Vespers). */
const LITTLE = ['tertia', 'sexta', 'nona'];
let VIDX = null, HC = null, HT = null;
async function dayPrayer(parts, hour) {
  VIDX ??= fetch('ambrosian/vesp-index.json').then((r) => r.json()).catch(() => { VIDX = null; return {}; });
  const idx = await VIDX, has = (x) => parts.some(([id]) => id === x);
  const eve = (id) => id === 'vesp-nat1' || idx[id]?.[2] === 'eve';
  const mine = `vesp-s${state.date.slice(5, 7)}${state.date.slice(8)}`;
  const yest = VESPERS(new Date(Date.parse(state.date) - 864e5).toISOString().slice(0, 10), has);
  let v = yest;
  if (!eve(v.id)) { v = VESPERS(state.date, has); if (eve(v.id)) v = has(mine) ? { id: mine, orat: mine.slice(6) } : null; }
  if (!v || /^vesp-\d$/.test(v.id)) return null;
  const part = parts.find(([id]) => id === v.id);
  let body = await part[2]().catch(() => []);
  if (v.orat) body = await withOrat(body, v.orat);
  const prayers = [];
  body.forEach((b, i) => {
    if (!/^Oratio [IV]+$/.test(b.h?.la ?? '')) return;
    const pr = body.slice(i + 1).find((x) => x.h || (x.prayer && !x.prayer.la.startsWith('℣')));
    if (pr?.prayer) prayers.push([b.h.la, pr.prayer]);
  });
  const pick = hour === 'tertia' ? prayers[0] : hour === 'sexta' ? prayers[1] : prayers.at(-1);
  return pick && { from: `${pick[0]} of the Vespers of ${part[1].en}`, prayer: pick[1], common: v.id.match(/^vesp-c-([a-z]+)[12]$/)?.[1].replace(/^apostn$/, 'apost'), feast: /^vesp-s\d/.test(v.id) };
}

/** From Sext of Good Friday to None of Holy Saturday the Hours leave out Deus in adjutorium, Gloria Patri, the last
 *  verse of the hymn, Laus tibi, the Kyrie and Dominus vobiscum; "Benedictus Dominus, qui vivit" is said in place of
 *  Deus in adjutorium and of Dominus vobiscum (Diurnal 1882, pp. 244, 249). */
const BARE = { parasc: ['sexta', 'nona'], sabb: ['prima', 'tertia', 'sexta', 'nona'] };
const BENEDICTUS = { la: '℣. Benedíctus Dóminus, qui vivit et regnat in sǽcula sæculórum.\n℟. Amen.', en: '℣. Blessed be the Lord, who liveth and reigneth for ever and ever.\n℟. Amen.' };
function bare(body) {
  return body.flatMap((b) => {
    const la = b.prayer?.la ?? '';
    if (la.startsWith('℣. Deus, ✠ in adjut')) return [{ prayer: BENEDICTUS }];
    if (/^(Glória Patri|Kýrie, eléison|Præsta, Pater|Deo Patri sit)/.test(la) || (b.rubric?.en ?? '').startsWith('In Lent, in place of')) return [];
    if (!la.startsWith('℣. Dóminus vobíscum')) {
      // Within a responsory or the Preces: the Gloria Patri (with the response repeated after it) and the Kyrie.
      const L = la.split('\n'), E = (b.prayer?.en ?? '').split('\n');
      if (!b.prayer || !L.some((l) => /^(℣\. )?Glória Patri|^Kýrie, eléison/.test(l))) return [b];
      const drop = L.map((l, i) => /^(℣\. )?Glória Patri|^Kýrie, eléison/.test(l) || (/^(℣\. )?Glória Patri/.test(L[i - 1] ?? '') && l.startsWith('℟.')));
      const keep = (x) => x.filter((_, i) => !drop[i]).join('\n');
      return [{ ...b, prayer: { ...b.prayer, la: keep(L), en: E.length === L.length ? keep(E) : b.prayer.en } }];
    }
    const L = la.split('\n'), E = (b.prayer.en ?? '').split('\n'), keep = L.map((l, i) => i >= 2 && !l.startsWith('Kýrie'));
    const rest = { la: L.filter((_, i) => keep[i]).join('\n'), en: E.length === L.length ? E.filter((_, i) => keep[i]).join('\n') : undefined };
    return rest.la ? [{ prayer: BENEDICTUS }, { prayer: rest }] : [{ prayer: BENEDICTUS }];
  });
}

/** Draw the rite's part on the day page. */
export async function renderBook() {
  try { await loadRites(); } catch {
    // A file of the rite could not be read (offline, or a saved copy out of step): say so, not an empty menu.
    $('bookbar').hidden = true;
    $('weekday').textContent = t(NAMES[state.bookRite] ?? '');
    for (const id of ['title', 'rank', 'comm', 'mass-from', 'vespers-note', 'tenebrae-note']) $(id).textContent = '';
    $('text').innerHTML = `<p class="msg">${esc(t('This part could not be loaded.'))}</p>`;
    return;
  }
  $('bookbar').hidden = false;
  syncBookControls();
  const { m, ed, part, plan } = current();
  const L = lang(state.lang) ?? lang('en');
  $('weekday').textContent = parvumOn() ? t(ed.label) : t(NAMES[state.bookRite]);
  $('title').textContent = part?.[1].la ?? plan?.missing ?? (plan?.note.length ? '' : t('The Mass of the day is not here yet'));
  $('rank').textContent = part ? part[1][state.lang] ?? part[1].en ?? '' : '';
  $('swatch').style.background = 'transparent';
  for (const id of ['comm', 'mass-from', 'vespers-note', 'tenebrae-note']) $(id).textContent = '';
  for (const id of ['lifeline', 'fastline', 'novenaline', 'churchline']) $(id).hidden = true;
  $('source-version').textContent = `${ed.source}.`;
  // The day's notes (from the calendar), in red before the text.
  const notes = plan?.note.length ? `<p class="hint rubric">${plan.note.map(esc).join(' ')}</p>` : '';
  if (!part) {
    $('text').innerHTML = `${notes}<p class="hint">${esc(plan?.missing ? t('The Mass of this day is not on this site yet: choose another in the Part menu.') : '')}</p>`;
    $('jump').innerHTML = ''; $('jump').disabled = true;
    return;
  }
  let body = typeof part[2] === 'function'
    ? await part[2]().catch(() => [{ rubric: { en: 'This text could not be loaded. Check your connection.' } }]) : part[2];
  if (plan?.from) body = body.slice(plan.from);
  body = await withUse(body, ed.parts);
  body = await withTake(body, ed.parts);
  if (plan?.orat) body = await withOrat(body, plan.orat);
  if (plan?.comm) body = await withComm(body, plan.comm, ed.parts);
  if (m === 'office' && state.bookRite === 'ambrosian' && dated(ed) && LITTLE.includes(part[0]) && VESPERS) {
    const d = await dayPrayer(ed.parts.filter(([id]) => id !== '§'), part[0]);
    let at = body.findIndex((x) => x.h?.la === 'In Feriis');
    // A saint from the Common: the Common's short reading, responsory and chapter (web/ambrosian/hor-comm.json).
    HC ??= fetch('ambrosian/hor-comm.json').then((r) => r.json()).catch(() => { HC = null; return {}; });
    const c = d?.common && (await HC)[d.common];
    if (c?.[part[0]] && at >= 0) body = [...body.slice(0, at), { h: { la: 'De Communi', en: `Of the Common of ${c.t}` } },
      { rubric: { en: `On this day the short reading, the short responsory and the chapter are of the Common, in place of those above (Diurnal 1882, pp. ${c.p}):` } },
      ...c[part[0]], ...body.slice(at)];
    // A day of the season with parts of its own (web/ambrosian/hor-temp.json), unless a saint's Common is said.
    HT ??= fetch('ambrosian/hor-temp.json').then((r) => r.json()).catch(() => { HT = null; return {}; });
    // A feast with Vespers of its own (St Joseph, the Annunciation…) or a saint's Common sets the season's parts aside:
    // in Lent only these are kept on a weekday (the ferias of Lent are privileged).
    const s = !c?.[part[0]] && !d?.feast && HOURSET && (await HT)[HOURSET(state.date)];
    if (s?.[part[0]] && at >= 0) body = [...body.slice(0, at), { h: { la: 'De Tempore', en: `Of ${s.t}` } },
      { rubric: { en: `On this day the short reading, the short responsory and the chapter are those of the season, in place of those above (Diurnal 1882, pp. ${s.p}):` } },
      ...s[part[0]], ...body.slice(at)];
    if (c?.[part[0]] || s?.[part[0]]) at = body.findIndex((x) => x.h?.la === 'In Feriis');
    const own = s?.pr?.[part[0]];
    if (own && at >= 0) body = [...body.slice(0, at), { h: { la: 'Oratio', en: 'The prayer' } },
      { rubric: { en: `On this day, after ℣. Dominus vobiscum, this prayer is said in place of the Sunday or ferial prayer (Diurnal 1882, pp. ${s.p}):` } },
      { prayer: own }, ...body.slice(at)];
    else if (d && at >= 0) body = [...body.slice(0, at), { h: { la: 'Oratio diei', en: 'The prayer of the day' } },
      { rubric: { en: `On this day, after ℣. Dominus vobiscum, the prayer of the day is said in place of the Sunday or ferial prayer: here ${d.from}, as the Diurnal (1882) says: at Terce the first prayer of First Vespers, at Sext the second, at None the last (check).` } },
      { prayer: d.prayer }, ...body.slice(at)];
    // The Fridays of Lent: the Litanies after Terce.
    if (part[0] === 'tertia' && s?.litania) body = [...body, { h: { la: 'Litaniæ', en: 'The Litanies after Terce' } }, ...s.litania];
  }
  if (m === 'office' && state.bookRite === 'ambrosian' && dated(ed) && HOURSET && BARE[HOURSET(state.date)]?.includes(part[0])) body = bare(body);
  if (fullBook() && !['ordinarium', 'kalendarium', 'rubricae'].includes(part[0])) {
    const { fullMass } = await import('./rites/ambrosian-full.js');
    body = fullMass(RITES.ambrosian.mass[0].parts.find(([id]) => id === 'ordinarium')[2], body);
  }
  if (!bookOn()) return;
  const langNote = !['en', 'la'].includes(state.lang) && !body.some((b) => (b.prayer ?? b.rubric)?.[state.lang])
    ? `<p class="hint">${esc(t('The texts of this rite are translated into English only.'))}</p>` : '';
  const ntNote = body.some((b) => b.prayer?.nt || (b.prayer?.lat && state.lang !== 'la' && !(b.prayer[state.lang] ?? b.prayer[state.lang.split('-')[0]]))) ? `<p class="hint">${esc(t('Lines in grey have no translation yet: the Latin is repeated.'))}</p>` : '';
  const kal = body.some((b) => b.kal) ? await import('./devotions.js') : null;
  const html = body.some((b) => b.kal)
    ? body.map((b) => (b.kal ? kal.kalTable(b.kal, b.month) : b.h ? `<h3>${esc(b.h.la)}</h3>` : b.rubric ? `<p class="hint">${esc(b.rubric[state.lang] ?? b.rubric.en)}</p>` : '')).join('')
    : sections(body, L);
  $('text').innerHTML = `<h2 class="part-title"><span class="la">${m === 'mass' ? 'Missa' : 'Officium'}</span><span class="vn">${esc(t(m === 'mass' ? 'Mass' : 'Office'))}</span></h2>
    <p class="hint">${esc(ed.source)}. ${esc(ed.undated ? t('The Little Office is the same every day: the Part menu chooses the Hour. Where no translation was found, the Latin is repeated.') : `${t('Only part of this rite is here so far.')} ${dated(ed) ? t('The date chooses the text; the Part menu chooses another for this date.') : t('There is no calendar for this rite here yet: choose the part.')}`)}</p>${notes}${langNote}${ntNote}${html}`;
  $('text').querySelectorAll('.rubric').forEach((el) => { if (el.textContent.trim().length > 14) el.classList.add('instr'); });
  const jumps = [...$('text').querySelectorAll('section[data-jump]')].map((el) => [el.id, el.dataset.jump]);
  $('jump').innerHTML = `<option value="">${t('Jump to…')}</option>${jumps.map(([id, l]) => `<option value="${id}">${esc(l)}</option>`).join('')}`;
  $('jump').disabled = jumps.length < 2;
  // The Sarum Office: the date opens the season's section at the day's own heading.
  const en = [...$('text').querySelectorAll('section[data-jump]')].map((el) => el.dataset.en);
  const at = plan?.seek && SEEK ? SEEK(jumps.map(([, l]) => l), plan.seek, en) : -1;
  if (at >= 0) document.getElementById(jumps[at][0])?.scrollIntoView({ block: 'start' });
}
