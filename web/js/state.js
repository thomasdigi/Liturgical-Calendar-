// The viewer's state: settings (from the URL and saved choices) and what has been loaded.
import { $, isoToday, store } from './util.js';
import { t } from './ui.js';

export let avail = null;

export let RANGE = null;

export let config = null;

export let day = null; // the day's index (header, parts, Masses) in the language actually shown

export const params = new URLSearchParams(location.search);

export const state = {
  date: clampDate(params.get('date') || isoToday()),
  view: params.get('view') || store.get('view', 'office'),
  hour: params.get('hour') || defaultHour(),
  calendar: params.get('calendar') || store.get('calendar', 'general'),
  version: params.get('version') || store.get('version', '1962'),
  lang: params.get('lang') || store.get('lang', 'en'), // English unless the reader chose another (see DEFAULT_LANGUAGE)
  altLang: store.get('altLang', 'en'), // shown where the chosen language has no translation
  display: store.get('display', 'both'),
  layout: store.get('layout', 'side'), // 'side' (the default) | 'interlinear'
  massMode: params.get('mass') || store.get('massMode', 'propers'), // 'propers' | 'full'
  massN: Number(params.get('n')) || 1, // which Mass, on days with several
  page: ['month', 'year', 'search', 'sacristan', 'devotion', 'feast', 'votive', 'saints', 'saint'].includes(params.get('page')) ? params.get('page') : params.get('page') === 'clergy' ? 'sacristan' : 'day',
  devotion: params.get('d') || 'rosary', // which devotion page (from the menu)
  appendix: params.get('a') || '', // the Breviary appendix: one of its parts ('' = the list)
  votive: params.get('v') || '', // which votive Mass ('' = the list of them; menu → Votive Masses)
  feastDate: params.get('f') ? soundDate(params.get('f')) : null, // the feast page: the feast of this date
  saint: params.get('s') || '', // a saint's page: its place in web/lives ("12-06#0")
  bookRite: params.get('rite') === 'slavonic' ? '' : params.get('rite') || store.get('bookRite', ''), // Ambrosian or Sarum, shown as a book (bookrite.js)
  parvum: params.get('lo') || store.get('parvum', ''), // 'dominican' or 'cistercian': that rite's Little Office (bookrite.js)
  slavonic: params.get('rite') ? params.get('rite') === 'slavonic' : store.get('slavonic', 'off') === 'on', // the Roman rite in Slavonic (Rite → Slavonic): see slavonic-day.js
  slvMode: store.get('slvMode', 'native'), // 'slv' | 'latin' | 'native': Slavonic alone, with the Latin, or with the language chosen
  chant: store.get('chant', 'off') === 'on', // Gregorian notation in place of the Latin (Office)
  office: params.get('office') || 'day', // 'day' or a votive office id (dead, parvum, sabbato)
  compare: !!params.get('cmp'), // show another calendar/version beside this one
  cmpCalendar: (params.get('cmp') || '').split('/')[0] || null,
  cmpVersion: (params.get('cmp') || '').split('/')[1] || null,
  size: Number(store.get('textSize', '0')) || 0, // steps from normal, see SIZES
  reading: store.get('reading', 'off') === 'on',
};

export const SIZES = [0.85, 0.92, 1, 1.12, 1.25, 1.4, 1.6]; // text scale; index 2 is normal

/**
 * The largest text size that fits. Two columns on a phone (side by side, or compare) can't take
 * the biggest sizes: the words would no longer fit in each column, so A+ stops earlier there.
 */
export function maxSizeIndex() {
  const twoCols = (state.compare || (state.layout === 'side' && state.display === 'both')) && state.page === 'day';
  return twoCols && window.innerWidth < 600 ? 4 : SIZES.length - 1;
}
export const sizeIndex = () => Math.min(maxSizeIndex(), Math.max(0, 2 + state.size));

/** A date from the address made sound: "2027-3-5" → 2027-03-05; a day past the month's end → its last day
 *  (2027-02-29 → 2027-02-28); anything else that isn't a date → today. */
export function soundDate(d) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(d ?? '').trim());
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1) return isoToday();
  const last = new Date(Date.UTC(+m[1], +m[2], 0)).getUTCDate();
  return `${m[1]}-${m[2].padStart(2, '0')}-${String(Math.min(+m[3], last)).padStart(2, '0')}`;
}

export function clampDate(d) {
  d = soundDate(d);
  if (!RANGE) return d;
  return d < RANGE.first ? RANGE.first : d > RANGE.last ? RANGE.last : d;
}

export function defaultHour() {
  const h = new Date().getHours();
  if (h < 5) return 'matins';
  if (h < 7) return 'lauds';
  if (h < 9) return 'prime';
  if (h < 11) return 'terce';
  if (h < 14) return 'sext';
  if (h < 16) return 'none';
  if (h < 20) return 'vespers';
  return 'compline';
}

export const lang = (id) => config.languages.find((l) => l.id === id) || config.languages.find((l) => l.id === config.defaultLanguage) || config.languages[0];

/** Does this version have a Mass in Divinum Officium? (The Dominican and Monastic have the Office only.) */
export const versionHasMass = (ver = state.version) => config.versions.find((v) => v.id === ver)?.mass !== false;

export const viewKey = () => (state.view === 'mass' ? 'mass' : 'office');

/** Was this language built for the current calendar/version (static site)? */
export const built = (id, cal = state.calendar, ver = state.version) =>
  !avail || (avail.combos[`${cal}/${ver}`] ?? []).includes(id);

export const comboBuilt = (cal, ver) => !avail || !!avail.combos[`${cal}/${ver}`];

export const offers = (id) => lang(id)[viewKey()] && built(id);

/** The alternative language for gaps: the user's choice, if it covers this view. */
export function altLangId() {
  if (state.altLang !== state.lang && offers(state.altLang)) return state.altLang;
  if (offers(config.fallbackLanguage)) return config.fallbackLanguage;
  return config.languages.find((l) => offers(l.id))?.id ?? config.fallbackLanguage;
}

/** The language whose data is loaded: the chosen one, or the alternative if it isn't offered here. */
export const shownLangId = () => (offers(state.lang) ? state.lang : altLangId());

/** Chant notation can be shown: the Office of the day, with the chant edition on this site. */
export const chantAvailable = () => state.view === 'office' && state.office === 'day' && !!config.chant && built(config.chant);

/** Chant shown now: chosen, available, and not comparing. Chanting shows the Latin only. */
export const chanting = () => state.chant && chantAvailable() && !state.compare && !slavonicOn();
/** The languages of the Dominican Offices of 1954 and 1909 (matched from Divinum Officium, src/opold.ts). */
const OLD_OP_LANGS = { op1954: ['en', 'it', 'pl', 'fr', 'es', 'pt', 'cs', 'de', 'hu'], op1909: ['en', 'it', 'pl', 'fr', 'es', 'pt'] };
/** The Dominican and Cistercian texts of this app are in Latin and English only (the old Dominican Offices, in the
 *  languages above): in another language, the Latin alone. */
export const cistercianLatinOnly = () =>
  shownLangId() !== 'en' && (state.version === 'op1962' || (OLD_OP_LANGS[state.version] && !OLD_OP_LANGS[state.version].includes(shownLangId())) || (state.view === 'mass' && ['c1951', 'cav'].includes(state.version)));
export const shownDisplay = () => (slavonicOn() ? (state.slvMode === 'slv' ? 'latin' : 'both') : chanting() || cistercianLatinOnly() ? 'latin' : state.display);

/**
 * The rubrics in the menu, for the version chosen: the Dominican version, the Dominican Missal's only;
 * the Cistercian versions, none (there are no Cistercian rubrics on the site); the Monastic version, the
 * Roman Mass's and the Monastic Breviary's; 1954, 1906 and 1570, the Roman Mass's and the Breviary's before
 * 1955; every other version, the Roman Mass's and Office's (1960).
 */
export function rubricsFor(ver = state.version) {
  if (ver === 'op1962') return ['rubrics-op-mass', 'kalendar-op'];
  if (ver === 'op1954' || ver === 'op1909') return ['kalendar-op'];
  if (ver === 'c1951' || ver === 'cav') return [];
  if (ver === 'm1963' || ver === 'm1963b') return ['rubrics-mass', 'rubrics-monastic'];
  // Before 1955 the Mass followed the Rubricae generales Missalis (with the Additiones of 1920 from 1920 on),
  // not the 1960 Code of Rubrics (in force from 1 Jan 1961), so the 1960 Mass rubrics are not offered; the old
  // Missal rubrics are not on the site yet.
  if (['1954', '1939', '1906', '1888', '1570'].includes(ver)) return ['rubrics-office-old'];
  // Reduced 1955 and the older Monastic versions: their own rubrics are not on the site.
  if (['1955', 'm1930', 'm1617'].includes(ver)) return [];
  return ['rubrics-mass', 'rubrics-office'];
}

/** The version offers the Order of Mass (the Dominican version has the proper texts only). */
export const versionHasOrdinary = (ver = state.version) => config.versions.find((v) => v.id === ver)?.ordinary !== false;
export const fullAvailable = () => lang(shownLangId()).fullMass && versionHasOrdinary();

export const showFull = () => state.massMode === 'full' && fullAvailable();

export const viewName = () => (state.view === 'mass' ? 'the Mass' : 'the Divine Office');

/** The rite of a version: the Dominican and Cistercian have their own; the others are Roman. */
export const RITE_OF = { op1962: 'dominican', op1954: 'dominican', op1909: 'dominican', c1951: 'cistercian', cav: 'cistercian' };
export const riteOf = (v) => RITE_OF[v] ?? 'roman';
/** The Roman rite in Slavonic: chosen in the Rite menu, and a Roman version. */
export const slavonicOn = () => state.slavonic && riteOf(state.version) === 'roman';
/** The rites whose pages are the day's texts (the others, Ambrosian and Sarum, have their own page). */
export const DAY_RITES = ['roman', 'dominican', 'cistercian'];

export const calendarHas = (cal, version) => (config.calendars.find((c) => c.id === cal)?.versions ?? []).includes(version);

export const inRange = (d) => !RANGE || (d >= RANGE.first && d <= RANGE.last);

/** The Hours of the office being shown. */
export function officeHours() {
  if (state.office === 'day') return config.hours.map((h) => h.id);
  return day?.votives?.find((v) => v.id === state.office)?.hours ?? [];
}

export const comboLabel = (cal, ver) =>
  `${t(config.calendars.find((c) => c.id === cal)?.label ?? cal)} · ${t(config.versions.find((v) => v.id === ver)?.label ?? ver)}`;

export function currentPartId() {
  if (state.view !== 'mass') return state.office === 'day' ? state.hour : `${state.office}-${state.hour}`;
  const base = showFull() ? 'massFull' : 'mass';
  return state.massN > 1 ? `${base}-${state.massN}` : base;
}
export function setConfig(value) { config = value; }
export function setDay(value) { day = value; }
export function setAvail(value) { avail = value; }
export function setRANGE(value) { RANGE = value; }
