// Fetching and caching the JSON files (see scripts/site.ts for their layout).
import { built, config, state } from './state.js';
import { $, esc, monthOf, store } from './util.js';
import { t } from './ui.js';
import { CHUNK, unpack } from './packed.js';

export const cache = new Map();

const KEEP = 400; // files kept in memory (the yearly e-book reads thousands: the oldest are let go)
export async function getJson(path) {
  let p = cache.get(path);
  if (p) {
    cache.delete(path); // most recently used goes last
  } else {
    p = fetch(path).then((res) => {
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    });
    p.catch(() => { if (cache.get(path) === p) cache.delete(path); }); // let a failed request be retried later
    if (cache.size >= KEEP) cache.delete(cache.keys().next().value);
  }
  cache.set(path, p);
  return p;
}

export const dayDir = (langId, cal = state.calendar, ver = state.version) =>
  `data/${cal}/${ver}/${langId}/${state.date.slice(0, 4)}/${state.date.slice(5)}`;

/** The day's index: header, the list of parts, and the Masses if there are several. */
export const fetchDay = (langId, cal, ver) => getJson(`${dayDir(langId, cal, ver)}/index.json`);

/** One part (an Hour or a Mass) of the day on screen, with its Latin merged in. */
export const fetchPart = (langId, id, cal = state.calendar, ver = state.version) => readPart(langId, id, state.date, cal, ver);

/**
 * The shared texts a file uses (see packed.js): only the chunks it lists, fetched together, as one
 * list indexed by piece number. null for files that aren't packed (the local server).
 */
async function packOf(folder, file) {
  if (!file.pack) return null;
  const chunks = file.chunks ?? [];
  const lists = await Promise.all(chunks.map((c) => getJson(`${folder}/${file.pack}/${c}.json`)));
  const pack = [];
  chunks.forEach((c, j) => lists[j].forEach((piece, k) => { pack[c * CHUNK + k] = piece; }));
  return pack;
}

/**
 * One part of any day: its own file and the shared Latin, with texts stored once put back
 * together (the published site), or as they are (the local server).
 */
const parts = new Map(); // finished parts (the same part is asked for by the page and by prefetching)
/**
 * The psalter of Pius XII (1945) in place of the Vulgate, if chosen in Settings. Pius XII allowed it,
 * if one wished, to all bound to the Office, in private or in public, "adapted to the psalter of the
 * Roman Breviary" (motu proprio In cotidianis precibus, 24 March 1945, AAS 37 (1945) 65–67): so it is
 * offered for the Roman Office after 1945 only. The chant keeps the Vulgate.
 */
export const BEA_VERSIONS = ['1962', '1955', '1954'];
export const BEA = 'la-bea';
export const beaChosen = () => store.get('psalter', 'vulgate') === 'bea';
export const useBea = (cal = state.calendar, ver = state.version) =>
  beaChosen() && BEA_VERSIONS.includes(ver) && built(BEA, cal, ver);

export function readPart(langId, id, date, cal = state.calendar, ver = state.version) {
  const bea = langId !== config.chant && langId !== BEA && !/^mass/.test(id) && useBea(cal, ver);
  const key = `${cal}/${ver}/${langId}/${date}/${id}${bea ? '/bea' : ''}`;
  if (!parts.has(key)) {
    const p = assemblePart(langId, id, date, cal, ver, bea);
    parts.set(key, p);
    p.catch(() => parts.delete(key));
    if (parts.size > 60) parts.delete(parts.keys().next().value); // keep memory small
  }
  return parts.get(key);
}

/** Where Divinum Officium lacks a text (marked when the site was built, src/parse.ts), a note. */
const noteMissing = (html) => (html && html.includes('src-missing')
  ? html.replace(/<span class="src-missing"><\/span>/g, `<span class="src-missing">[${esc(t('This part is missing in the source.'))}]</span>`) : html);

async function assemblePart(langId, id, date, cal, ver, bea = false) {
  const dir = (l) => `data/${cal}/${ver}/${l}/${date.slice(0, 4)}/${date.slice(5)}`;
  const folder = (l) => `data/${cal}/${ver}/${l}`;
  // Ask for the part's own file and the shared Latin at once (getJson keeps the request, used
  // below), then for the shared texts both need, together.
  if (langId !== config.chant) getJson(`${dir('latin')}/${id}.json`).catch(() => {});
  const own = await getJson(`${dir(langId)}/${id}.json`);
  if (!own.latin) getJson(`${dir('latin')}/${id}.json`).then((shared) => packOf(folder('latin'), shared)).catch(() => {});
  const ownPack = await packOf(folder(langId), own);
  let latin;
  let latinPack;
  if (own.latin) {
    latin = own.latin;
    latinPack = ownPack;
  } else {
    const shared = await getJson(`${dir('latin')}/${id}.json`);
    latin = shared.sections;
    latinPack = await packOf(folder('latin'), shared);
  }
  // The Pius XII psalter: the Latin of the 'la-bea' build (its sections match the Latin's one for one).
  if (bea) {
    try {
      const b = await getJson(`${dir(BEA)}/${id}.json`);
      const bPack = await packOf(folder(BEA), b);
      // Only when every section is the same one (same heading), so no text is put in another's place.
      if (b.sections.length === own.sections.length && b.sections.every((x, i) => x.heading === (latin[i]?.heading ?? ''))) {
        latin = b.sections.map((x, i) => ({ heading: latin[i]?.heading ?? '', latin: x.vernacular }));
        latinPack = bPack;
      }
    } catch { /* not built for this day: the Vulgate */ }
  }
  return own.sections.map((s, i) => ({
    heading: { latin: latin[i]?.heading ?? '', vernacular: s.heading },
    latin: noteMissing(unpack(latin[i]?.latin, latinPack)),
    vernacular: noteMissing(unpack(s.vernacular, ownPack)),
    fallback: s.fallback,
  }));
}

export async function fetchMonth(month) {
  const key = `${state.calendar}/${state.version}/summary/${month}`;
  if (!cache.has(key)) {
    const res = await fetch(`data/${key}.json`);
    if (!res.ok) throw new Error(String(res.status));
    cache.set(key, await res.json());
  }
  return cache.get(key);
}

/** Summaries for these dates (null where unavailable). */
export async function summariesFor(dates) {
  const months = [...new Set(dates.map(monthOf))];
  const loaded = await Promise.all(months.map((m) => fetchMonth(m).catch(() => null)));
  const byDate = new Map();
  for (const m of loaded) if (m) for (const d of m.days) byDate.set(d.date, d);
  return dates.map((d) => byDate.get(d) || null);
}

// ---------- feeling fast ----------
/** Grey lines shown while a text loads (instead of a blank page). */
export const SKELETON = `<div class="skeleton" role="status"><span class="sr">…</span>${
  '<span class="sk-h"></span><span></span><span></span><span class="sk-short"></span>'.repeat(3)}</div>`;

/** Show the placeholder in `el` only if loading takes a moment (no flash when it's quick). Returns a cancel function. */
export function skeletonAfter(el, ms = 150) {
  const timer = setTimeout(() => { el.innerHTML = SKELETON; }, ms);
  return () => clearTimeout(timer);
}

const shiftDay = (date, n) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/**
 * Load the day before and the day after in the background (the same Mass or Hour), so moving
 * to them is instant. Waits until the browser is idle; errors are ignored.
 */
export function prefetchNeighbours(langId, partId, date = state.date) {
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 400));
  // Not on a slow connection or when the reader asked to save data.
  const net = navigator.connection;
  if (net?.saveData || /2g/.test(net?.effectiveType ?? '')) return;
  idle(async () => {
    for (const d of [shiftDay(date, 1), shiftDay(date, -1)]) {
      try {
        const index = await getJson(`data/${state.calendar}/${state.version}/${langId}/${d.slice(0, 4)}/${d.slice(5)}/index.json`);
        if (index.parts.some((p) => p.id === partId)) await readPart(langId, partId, d);
      } catch { /* not on this site: nothing to load */ }
    }
  });
}

/** The nearest day (within ten days) whose texts are on this site, or null. */
export async function nearestBuiltDay(langId, date = state.date) {
  for (let k = 1; k <= 10; k++) {
    for (const d of [shiftDay(date, k), shiftDay(date, -k)]) {
      try {
        await getJson(`data/${state.calendar}/${state.version}/${langId}/${d.slice(0, 4)}/${d.slice(5)}/index.json`);
        return d;
      } catch { /* keep looking */ }
    }
  }
  return null;
}
