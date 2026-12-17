// The Ambrosian rite: the Full Mass, that is, the Ordinary (ambrosian.js) with the parts of the day's
// Mass (its Proper) put in their places. The Ordinary marks the places with { slot } blocks; each
// heading of the Proper says which place its section goes to (Ingressa, Oratio super populum,
// Lectio and Psalmellus, Epistola and Hallelujah or Cantus, Evangelium, and so on). A section whose
// heading is not known goes with the section before it, so nothing of the Proper is left out.
// { brk } starts a section without a heading: the Ordinary's text that goes on after a Proper part.

const P = (la, en) => ({ prayer: { la, en } });
const R = (en) => ({ rubric: { en } });

const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/æ/g, 'ae').replace(/œ/g, 'oe').trim();

/** The place in the Ordinary for a heading of the Proper ('' when the heading is not one of them). */
export function kindOf(heading) {
  const h = norm(heading);
  if (h.startsWith('ingressa')) return 'ingressa';
  if (h.includes('super populum')) return 'populum';
  if (h.includes('post evangel')) return 'postev';
  if (h.includes('sindon')) return 'sindonem';
  if (h.includes('oblat')) return 'oblatam';
  if (h.includes('post communion')) return 'transitorium';
  if (h.startsWith('psalmellus')) return 'lectio';
  if (h.startsWith('epistola') || h.startsWith('hallelu') || h.startsWith('allelu') || h.startsWith('cantus')) return 'epistola';
  if (/^l\S{0,2}ctio/.test(h) && h.includes('evang')) return 'evangelium';
  if (/^l\S{0,2}ctio/.test(h)) return 'lectio';
  if (h.startsWith('offertorium')) return 'offertorium';
  if (h.startsWith('praefatio') || h.startsWith('prefatio')) return 'praefatio';
  if (h.startsWith('confractorium')) return 'confractorium';
  if (h.startsWith('transitorium')) return 'transitorium';
  return '';
}

const ORDER = ['ingressa', 'populum', 'lectio', 'epistola', 'evangelium', 'postev', 'sindonem', 'offertorium', 'oblatam', 'praefatio', 'confractorium', 'transitorium'];

/** The Proper cut where a second Mass begins (some pages hold two, as Easter in the winter and the summer
 *  church): a heading of the first half of the Mass after one of the second half, with no “Commemoratio”
 *  between (a commemoration has its own prayers, which go after the day's). */
export function massesOf(proper) {
  const out = [[]];
  let prev = -1, comm = false;
  for (const b of proper) {
    if (b.h) {
      const kind = kindOf(b.h.la ?? '');
      if (!kind && /^commemoratio/.test(norm(b.h.la ?? ''))) comm = true;
      if (kind) {
        const k = ORDER.indexOf(kind);
        if (k <= ORDER.indexOf('lectio') && prev >= ORDER.indexOf('sindonem') && !comm) out.push([]);
        prev = k; comm = false;
      }
    }
    out.at(-1).push(b);
  }
  return out;
}

/** The Proper cut into its places: { intro: [...blocks before the first heading], ingressa: [...], ... }.
 *  A “Commemoratio” heading, with its note, goes with the commemoration's first prayer. */
export function placesOf(proper) {
  const out = {};
  let kind = 'intro', wait = [];
  for (const b of proper) {
    if (b.h) {
      const k = kindOf(b.h.la ?? '');
      if (k) { kind = k; (out[kind] ??= []).push(...wait); wait = []; }
      else if (/^commemoratio/.test(norm(b.h.la ?? ''))) { wait.push(b); continue; }
    }
    if (wait.length) { wait.push(b); continue; }
    (out[kind] ??= []).push(b);
  }
  if (wait.length) (out[kind] ??= []).push(...wait);
  return out;
}

// The beginning and the end of the common Preface (Ordinary, p. 222), to join a proper Preface to.
const VERE = ['Vere quia dignum et justum est, æquum et salutáre, nos tibi semper hic, et ubíque grátias ágere, Dómine sancte, Pater omnípotens,',
  'Truly it is fitting and right, just and for our salvation, that we should always, here and everywhere, give thanks to You, O holy Lord, Father almighty,'];
const VERE_DEUS = [`${VERE[0]} ætérne Deus:`, `${VERE[1]} everlasting God:`];
const PER_QUEM = P('Per quem majestátem tuam laudant Ángeli, venerántur Archángeli: Throni, Dominatiónes, Virtútes, Principátus, et Potestátes adórant. Quem Chérubim et Séraphim sócia exultatióne concélebrant. Cum quibus et nostras voces, ut admítti júbeas deprecámur, súpplici confessióne dicéntes:',
  'Through whom the Angels praise Your majesty, the Archangels revere it; the Thrones, Dominations, Virtues, Principalities and Powers adore it; and the Cherubim and Seraphim celebrate it together in shared joy. With them we pray You to bid our voices also be admitted, as we say in humble praise:');

/** The proper Preface joined to the common beginning and, when it ends “Per Christum”, to the common end. */
function preface(blocks) {
  const body = blocks.filter((b) => !b.h);
  const prayers = body.filter((b) => b.prayer);
  if (!prayers.length) return null;
  const first = norm(prayers[0].prayer.la ?? '');
  const last = norm(prayers.at(-1).prayer.la ?? '').replace(/[.:,\s]+$/, '');
  const out = [];
  // The book begins most proper Prefaces “Æterne Deus”, where the common one goes on; the big first
  // letter is often misread in our text, so the first words are looked at loosely.
  const head = first.slice(0, 20);
  if (/\bdeus\b/.test(head)) out.push(P(...VERE));
  else if (head.includes('et salutare')) out.push(P(VERE[0].split(' æquum')[0], 'Truly it is fitting and right,'));
  else out.push(P(...VERE_DEUS));
  // The translation of a proper Preface begins “…eternal God”: the “…” goes when the beginning is joined on.
  out.push(...body.map((b) => (b === prayers[0] && out.length && b.prayer.en?.startsWith('…')
    ? { prayer: { ...b.prayer, en: b.prayer.en.replace(/^…\s*/, '') } } : b)));
  if (/per (eundem )?christum(\.? dominum( nostrum)?)?$/.test(last)) out.push(PER_QUEM);
  else out.push(R('The Preface goes on to its end as the book gives it (the common endings are below, after the Sanctus).'));
  return out;
}

/** The Ordinary with the Proper's parts in their places. */
export function fullMass(ordinary, proper) {
  // Of two Masses on one page, the first that has its chants and readings (a page may begin with the end
  // of the Mass before it); the others are left to “Propers only”.
  const masses = massesOf(proper);
  const has = (m) => m.some((b) => b.h && ['ingressa', 'lectio', 'evangelium'].includes(kindOf(b.h.la ?? '')));
  const mass = masses.find(has) ?? masses[0];
  const places = placesOf(mass);
  const out = [];
  if (masses.length > 1) out.push(R('The book gives more than one Mass here (or the end of the one before): one is shown in full; “Propers only” shows the whole text.'));
  if (places.intro?.length) out.push(...places.intro);
  let skip = false;
  for (const b of ordinary) {
    if (skip) { skip = false; continue; }
    if (!b.slot) { out.push(b); continue; }
    const part = places[b.slot];
    if (!part?.length) continue;
    if (b.slot === 'praefatio') {
      const pf = preface(part);
      if (pf) { out.push(...pf); skip = true; } // in place of the common Preface, which follows the slot
      continue;
    }
    out.push(...part, { brk: true });
  }
  return out;
}
