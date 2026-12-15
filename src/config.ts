import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Everything the app offers, in one place. To add a version, calendar or language,
 * add an entry here; the builder, server and viewer pick it up automatically.
 */

/** Rubrical versions. `office`/`mass` are DO's own version names (see Tabulae/data.txt). */
export const VERSIONS = [
  {
    id: '1962',
    label: '1962 (Rubrics 1960)',
    office: 'Rubrics 1960 - 1960',
    mass: 'Rubrics 1960 - 1960',
  },
  {
    id: '1954',
    label: 'Divino Afflatu 1954',
    office: 'Divino Afflatu - 1954',
    mass: 'Divino Afflatu - 1954',
  },
  {
    id: '1955',
    label: 'Reduced 1955',
    office: 'Reduced - 1955',
    mass: 'Reduced - 1955',
  },
  {
    id: '1939',
    label: 'Divino Afflatu 1939',
    office: 'Divino Afflatu - 1939',
    mass: 'Divino Afflatu - 1939',
  },
  {
    id: '1906',
    label: 'Tridentine 1906',
    office: 'Tridentine - 1906',
    // DO's missal has no separate 1906 setting; its nearest is the 1910 missal.
    mass: 'Tridentine - 1910',
  },
  {
    id: '1888',
    label: 'Tridentine 1888',
    office: 'Tridentine - 1888',
    // Office only: DO has no 1888 missal (it would show the 1910 missal, whose calendar differs).
    mass: null,
  },
  {
    id: '1570',
    label: 'Tridentine 1570',
    office: 'Tridentine - 1570',
    mass: 'Tridentine - 1570',
  },
  {
    id: 'op1962',
    label: 'Dominican 1962',
    office: 'Ordo Praedicatorum - 1962',
    // DO has the Dominican Breviary but not the Dominican Missal. Its Mass of this name follows the
    // Dominican calendar (OP1962, as the Office), with the proper texts of the Roman Missal and the
    // collects of the Dominican Breviary (texts/, scripts/dominican.ts), and the Dominican Order of
    // Mass of texts/missa/*/Ordo/OrdoOP.txt (DO's own is an unfinished draft it doesn't use).
    mass: 'Ordo Praedicatorum Dominican 1962',
  },
  {
    id: 'op1954',
    label: 'Dominican 1954',
    // Not from DO: the Office of the Dominican Breviary before 1955, from dominicanrite.com's Latin with DO's
    // translations matched line by line (src/opold.ts, scripts/py/opold.py). Office only, 1 Nov 2026 – 31 Dec 2027.
    office: 'Ordo Praedicatorum - 1954 (dominicanrite.com)',
    mass: null,
  },
  {
    id: 'op1909',
    label: 'Dominican 1909',
    // As op1954, from the Breviary of 1909 (Cormier).
    office: 'Ordo Praedicatorum - 1909 (dominicanrite.com)',
    mass: null,
  },
  {
    id: 'm1963',
    label: 'Monastic 1963',
    office: 'Monastic - 1963',
    // Office only: DO has no monastic Missal (its Mass page would follow the Roman calendar).
    mass: null,
  },
  {
    id: 'm1963b',
    label: 'Monastic 1963 (Le Barroux)',
    // The Monastic Office of 1963 as kept at the Abbey of Le Barroux (Divinum Officium's own version).
    office: 'Monastic - 1963 - Barroux',
    mass: null,
  },
  {
    id: 'm1930',
    label: 'Monastic 1930',
    office: 'Monastic - 1930',
    mass: null,
  },
  {
    id: 'm1617',
    label: 'Monastic 1617',
    office: 'Monastic - 1617',
    mass: null,
  },
  {
    id: 'c1951',
    label: 'Cistercian 1951',
    office: 'Ordo Cisterciensis - 1951',
    // DO has no Cistercian Missal, but its Mass can follow the Cistercian calendar and Breviary
    // (see LocalTexts.pm), with the texts of the Mariawald Missal (Missale Cisterciense, 1951) where
    // they have been entered (scripts/cistercian.ts).
    mass: 'Monastic Tridentinum Cisterciensis 1951',
  },
  {
    id: 'cav',
    label: 'Cistercian (Mariawald)',
    office: 'Ordo Cisterciensis - Abbatia B.M.V. de Altovado',
    mass: 'Monastic Tridentinum Cisterciensis Altovadensis',
  },
] as const;

/**
 * Calendars (which local feasts are kept). `dioecesis` is DO's calendar setting.
 * A calendar may replace DO's version names for some versions, and if it lists
 * `versions`, it exists only for those.
 */
export const CALENDARS = [
  { id: 'general', label: 'General Roman', dioecesis: 'Generale' },
  {
    id: 'usa',
    label: 'USA',
    dioecesis: 'Generale',
    // In DO the USA calendar is its own version of the 1960 rubrics, with later saints added.
    // The missal reports it as "Rubrics 1960 Newcalendar".
    versions: { '1962': { office: 'Rubrics 1960 - 2020 USA', mass: 'Rubrics 1960 Newcalendar' } },
  },
  { id: 'brazil', label: 'Brazil', dioecesis: 'Brasilia' },
] as const;

/**
 * Second languages shown beside the Latin: every translation DO offers for the Office
 * or the Mass. `do` is DO's folder name under web/www/horas and web/www/missa.
 * Where DO lacks a text in a language, it shows the English instead
 * (for the Bea psalter, the standard Latin).
 */
export const LANGUAGES = [
  { id: 'en', label: 'English', do: 'English' },
  { id: 'la-bea', label: 'Latina (Bea psalter)', do: 'Latin-Bea' },
  { id: 'cs', label: 'Čeština', do: 'Bohemice' },
  { id: 'da', label: 'Dansk', do: 'Dansk' },
  { id: 'de', label: 'Deutsch', do: 'Deutsch' },
  { id: 'es', label: 'Español', do: 'Espanol' },
  { id: 'fr', label: 'Français', do: 'Francais' },
  { id: 'it', label: 'Italiano', do: 'Italiano' },
  { id: 'hu', label: 'Magyar', do: 'Magyar' },
  { id: 'hu-kaldi', label: 'Magyar (Káldi)', do: 'Magyar-Kaldi' },
  { id: 'nl', label: 'Nederlands', do: 'Nederlands' },
  { id: 'pl', label: 'Polski', do: 'Polski' },
  { id: 'pl-newer', label: 'Polski (newer)', do: 'Polski-Newer' },
  { id: 'pt', label: 'Português', do: 'Portugues' },
  { id: 'vi', label: 'Tiếng Việt', do: 'Vietnamice' },
  { id: 'uk', label: 'Українська', do: 'Ukrainian' },
  { id: 'he', label: 'עברית', do: 'Hebrew', rtl: true },
  // Not a language: DO's chant edition of the Office (Gregorian notation, GABC). Shown with the
  // Chant button, never in the language menu. Office only; DO has no chant for the Mass.
  { id: 'la-gabc', label: 'Chant', do: 'Latin-gabc', chant: true },
] as const;

/** The chant edition, stored like a language. */
export const CHANT_LANGUAGE = 'la-gabc';
export const isChant = (id: string) => id === CHANT_LANGUAGE;

/** The language DO fills gaps with; untranslated lines are compared against it. */
export const FALLBACK_LANGUAGE = 'en';
/** The second language a new reader sees. */
export const DEFAULT_LANGUAGE = 'en';

const DO_WWW = resolve(import.meta.dirname, '../vendor/divinum-officium/web/www');

/**
 * The languages DO itself offers for the Office ('horas') or the Mass ('missa'),
 * read from its own menu files.
 */
export function doOffers(kind: 'horas' | 'missa'): Set<string> {
  const dialog = readFileSync(resolve(DO_WWW, kind, `${kind}.dialog`), 'utf8');
  const block = /^\[languages\]\s*\n([^\n]*)/m.exec(dialog)?.[1] ?? '';
  // Entries look like "Français/Francais" (label/folder) or just "Deutsch".
  return new Set(block.split(',').map((e) => e.split('/').pop()!.trim()).filter(Boolean));
}

/** True when DO has this language's own translation of the Ordinary of the Mass. */
export function hasOrdinary(doName: string): boolean {
  return doOffers('missa').has(doName) && existsSync(resolve(DO_WWW, 'missa', doName, 'Ordo/Ordo.txt'));
}

/** The Hours of the Office, in order. `command` is DO's officium.pl command. */
export const HOURS = [
  { id: 'matins', command: 'prayMatutinum', latin: 'Ad Matutinum', label: 'Matins' },
  { id: 'lauds', command: 'prayLaudes', latin: 'Ad Laudes', label: 'Lauds' },
  { id: 'prime', command: 'prayPrima', latin: 'Ad Primam', label: 'Prime' },
  { id: 'terce', command: 'prayTertia', latin: 'Ad Tertiam', label: 'Terce' },
  { id: 'sext', command: 'praySexta', latin: 'Ad Sextam', label: 'Sext' },
  { id: 'none', command: 'prayNona', latin: 'Ad Nonam', label: 'None' },
  { id: 'vespers', command: 'prayVespera', latin: 'Ad Vesperas', label: 'Vespers' },
  { id: 'compline', command: 'prayCompletorium', latin: 'Ad Completorium', label: 'Compline' },
] as const;

/**
 * Votive and special offices, offered beside the Office of the day. `do` is DO's votive code
 * (see the [votives] list in web/www/horas/horas.dialog); `hours` the Hours it has.
 */
export const VOTIVES = [
  // DO, like the Breviary, gives the Office of the Dead as Vespers, Matins and Lauds only.
  { id: 'dead', label: 'Office of the Dead', do: 'C9', hours: ['matins', 'lauds', 'vespers'] },
  { id: 'parvum', label: 'Little Office of Our Lady', do: 'C12', hours: 'all' },
  { id: 'sabbato', label: 'Our Lady on Saturday', do: 'C10', hours: 'all', saturdaysOnly: true },
] as const;
/**
 * Votive Masses and Masses for the Dead (menu → Votive Masses; built by src/votivemass.ts).
 * `do`: DO's votive Mass code (web/www/missa/missa.dialog); `date`: the day it is rendered for
 * (Our Lady's votive Mass changes with the season; All Souls' three Masses are on 2 November).
 */
export const VOTIVE_MASSES = [
  // Of Our Lady: its five forms through the year
  { id: 'bvm-advent', group: 'votive', label: 'Of Our Lady (Advent)', do: 'C10a', date: '2026-12-10' },
  { id: 'bvm-christmas', group: 'votive', label: 'Of Our Lady (Christmas to the Purification)', do: 'C10b', date: '2026-01-08' },
  { id: 'bvm-lent', group: 'votive', label: 'Of Our Lady (Purification to Easter)', do: 'C10c', date: '2026-03-04' },
  { id: 'bvm-easter', group: 'votive', label: 'Of Our Lady (Eastertide)', do: 'C10Pasc', date: '2026-04-29' },
  { id: 'bvm-pentecost', group: 'votive', label: 'Of Our Lady (Pentecost to Advent)', do: 'C10', date: '2026-09-09' },
  { id: 'joseph', group: 'votive', label: 'Of St Joseph', do: 'V4', date: '2026-09-09', day: 3 },
  { id: 'passion', group: 'votive', label: 'Of the Passion of Our Lord', do: 'V6', date: '2026-09-09', day: 5 },
  // The votive Masses of the week (1962 Missal, Missae votivae I; our own files in texts/missa/*/Commune):
  // votive Masses of the IV class, without Gloria (except the Angels, n. 389) and without Creed.
  { id: 'trinity', group: 'week', label: 'Of the Most Holy Trinity', do: 'Trinitas', date: '2026-09-09', day: 1 },
  { id: 'angels', group: 'week', label: 'Of the Angels', do: 'Angeli', date: '2026-09-09', day: 2, gloria: true },
  { id: 'peter-paul', group: 'week', label: 'Of Saints Peter and Paul', do: 'PetrusPaulus', date: '2026-09-09', day: 3 },
  { id: 'apostles', group: 'week', label: 'Of all the Apostles', do: 'Apostoli', date: '2026-09-09', day: 3 },
  { id: 'apostle', group: 'week', label: 'Of one Apostle', do: 'Apostolus', date: '2026-09-09', day: 3 },
  { id: 'holy-ghost', group: 'week', label: 'Of the Holy Ghost', do: 'SpiritusSanctus', date: '2026-09-09', day: 4 },
  { id: 'eucharist', group: 'week', label: 'Of the Most Holy Eucharist', do: 'Eucharistia', date: '2026-09-09', day: 4 },
  { id: 'high-priest', group: 'week', label: 'Of Jesus Christ, the Supreme and Eternal Priest', do: 'Sacerdos', date: '2026-09-09', day: 4 },
  { id: 'cross', group: 'week', label: 'Of the Holy Cross', do: 'Crux', date: '2026-09-09', day: 5 },
  { id: 'sacred-heart', group: 'week', label: 'Of the Sacred Heart of Jesus', do: 'CorJesu', date: '2026-09-09', day: 5 },
  { id: 'immaculate-heart', group: 'week', label: 'Of the Immaculate Heart of Mary', do: 'CorMariae', date: '2026-09-09', day: 6 },
  // Votive Masses for various needs (1962 Missal, Missae votivae II; our own files): no Creed; the
  // Gloria only where the Missal prints it (the Nuptial Mass and the Masses of religious profession).
  { id: 'eligendo', group: 'needs', label: 'For the election of a Pope', do: 'Eligendo', date: '2026-09-09' },
  { id: 'sponsis', group: 'needs', label: 'Nuptial Mass', do: 'Sponsis', date: '2026-09-09', gloria: true },
  { id: 'profession', group: 'needs', label: 'On the day of religious profession (men)', do: 'Professio', date: '2026-09-09', gloria: true },
  { id: 'profession-sisters', group: 'needs', label: 'On the day of religious profession (women)', do: 'Professae', date: '2026-09-09', gloria: true },
  { id: 'vocations', group: 'needs', label: 'To ask for vocations to the priesthood', do: 'ClericiPet', date: '2026-09-09' },
  { id: 'vocations-keep', group: 'needs', label: 'To keep vocations to the priesthood', do: 'ClericiServ', date: '2026-09-09' },
  { id: 'vocations-religious', group: 'needs', label: 'To ask for and foster religious vocations', do: 'Religiosi', date: '2026-09-09' },
  { id: 'defence', group: 'needs', label: 'For the defence of the Church', do: 'Defensio', date: '2026-09-09' },
  { id: 'unity', group: 'needs', label: 'For the unity of the Church', do: 'Unitas', date: '2026-09-09' },
  { id: 'war', group: 'needs', label: 'In time of war', do: 'Bellum', date: '2026-09-09' },
  { id: 'peace', group: 'needs', label: 'For peace', do: 'Pax', date: '2026-09-09' },
  { id: 'pestilence', group: 'needs', label: 'In time of pestilence', do: 'Mortalitas', date: '2026-09-09' },
  { id: 'forgiveness', group: 'needs', label: 'For the forgiveness of sins', do: 'Remissio', date: '2026-09-09' },
  { id: 'pilgrims', group: 'needs', label: 'For pilgrims, travellers and refugees', do: 'Peregrini', date: '2026-09-09' },
  { id: 'sick', group: 'needs', label: 'For the sick', do: 'Infirmi', date: '2026-09-09' },
  { id: 'good-death', group: 'needs', label: 'For the grace of a good death', do: 'BonaMors', date: '2026-09-09' },
  { id: 'necessity', group: 'needs', label: 'In any necessity', do: 'Necessitas', date: '2026-09-09' },
  { id: 'thanksgiving', group: 'needs', label: 'Of thanksgiving', do: 'Gratiae', date: '2026-09-09' },
  { id: 'propaganda', group: 'votive', label: 'For the Propagation of the Faith', do: 'Propaganda', date: '2026-09-09' },
  { id: 'pope', group: 'votive', label: 'For the Pope: the anniversary of his election', do: 'Coronatio', date: '2026-09-09' },
  { id: 'bishop', group: 'votive', label: 'For the Bishop: the anniversary of his election or consecration', do: 'AnnivEpiscopi', date: '2026-09-09' },
  { id: 'wedding-anniversary', group: 'votive', label: 'On the 25th or 50th anniversary of marriage', do: 'AnnivMatrimonii', date: '2026-09-09' },
  // First Friday and First Saturday (the Mass of the feast, 1962 Missal; page opened from the calendar)
  { id: 'first-friday', group: 'first', label: 'First Friday: the Sacred Heart of Jesus', date: '2026-06-12' },
  { id: 'first-saturday', group: 'first', label: 'First Saturday: the Immaculate Heart of Mary', date: '2026-08-22' },
  // The Masses of the Commons, as Divinum Officium lists them among its votive Masses
  { id: 'c2', group: 'commons', label: 'Of one Martyr and Pope: Statuit', do: 'C2', date: '2026-09-09' },
  { id: 'c2-1', group: 'commons', label: 'Of one Martyr and Pope: Sacerdotes Dei', do: 'C2-1', date: '2026-09-09' },
  { id: 'c2a', group: 'commons', label: 'Of one Martyr: In virtute', do: 'C2a', date: '2026-09-09' },
  { id: 'c2a-1', group: 'commons', label: 'Of one Martyr: Laetabitur', do: 'C2a-1', date: '2026-09-09' },
  { id: 'c2b', group: 'commons', label: 'Of one Martyr and Supreme Pontiff: Si diligis', do: 'C2b', date: '2026-09-09' },
  { id: 'c2p', group: 'commons', label: 'Of one Martyr in Paschal Time: Protexisti', do: 'C2p', date: '2026-09-09' },
  { id: 'c3', group: 'commons', label: 'Of several Martyr Popes: Intret in conspectu', do: 'C3', date: '2026-09-09' },
  { id: 'c3a', group: 'commons', label: 'Of several Martyrs: Sapientiam Sanctorum', do: 'C3a', date: '2026-09-09' },
  { id: 'c3a-1', group: 'commons', label: 'Of several Martyrs: Salus autem', do: 'C3a-1', date: '2026-09-09' },
  { id: 'c3b', group: 'commons', label: 'Of several Martyrs, Supreme Pontiffs: Si diligis', do: 'C3b', date: '2026-09-09' },
  { id: 'c3p', group: 'commons', label: 'Of several Martyrs in Paschal Time: Sancti tui', do: 'C3p', date: '2026-09-09' },
  { id: 'c4', group: 'commons', label: 'Of a Confessor and Pope: Statuit', do: 'C4', date: '2026-09-09' },
  { id: 'c4-1', group: 'commons', label: 'Of a Confessor and Pope: Sacerdotes', do: 'C4-1', date: '2026-09-09' },
  { id: 'c4a', group: 'commons', label: 'Of a Doctor and Pope: In medio', do: 'C4a', date: '2026-09-09' },
  { id: 'c4b', group: 'commons', label: 'Of a Confessor, Supreme Pontiff: Si diligis', do: 'C4b', date: '2026-09-09' },
  { id: 'c5', group: 'commons', label: 'Of a Confessor, not a Pope: Os justi', do: 'C5', date: '2026-09-09' },
  { id: 'c5-1', group: 'commons', label: 'Of a Confessor, not a Pope: Justus', do: 'C5-1', date: '2026-09-09' },
  { id: 'c5a', group: 'commons', label: 'Of a Doctor, not a Pope: In medio', do: 'C5a', date: '2026-09-09' },
  { id: 'c5b', group: 'commons', label: 'Of an Abbot: Os justi (second)', do: 'C5b', date: '2026-09-09' },
  { id: 'c6', group: 'commons', label: 'Of one Virgin and Martyr: Loquebar', do: 'C6', date: '2026-09-09' },
  { id: 'c6-1', group: 'commons', label: 'Of one Virgin and Martyr: Me exspectaverunt', do: 'C6-1', date: '2026-09-09' },
  { id: 'c6a', group: 'commons', label: 'Of one Virgin: Dilexisti', do: 'C6a', date: '2026-09-09' },
  { id: 'c6a-1', group: 'commons', label: 'Of one Virgin: Vultum tuum', do: 'C6a-1', date: '2026-09-09' },
  { id: 'c6b', group: 'commons', label: 'Of several Virgins and Martyrs: Me exspectaverunt', do: 'C6b', date: '2026-09-09' },
  { id: 'c7', group: 'commons', label: 'Of one Martyr, not a Virgin: Me exspectaverunt (second)', do: 'C7', date: '2026-09-09' },
  { id: 'c7a', group: 'commons', label: 'Of one Saint, neither Virgin nor Martyr: Cognovi', do: 'C7a', date: '2026-09-09' },
  { id: 'c7b', group: 'commons', label: 'Of several Martyrs, not Virgins: Me exspectaverunt (second)', do: 'C7b', date: '2026-09-09' },
  { id: 'c8', group: 'commons', label: 'Dedication of a Church: Terribilis', do: 'C8', date: '2026-09-09' },
  // Masses for the Dead
  { id: 'obitus', group: 'dead', label: 'On the day of death or burial; the 3rd, 7th and 30th day', do: 'DefunctObitus', date: '2026-09-09' },
  { id: 'anniversary', group: 'dead', label: 'On the anniversary of the dead', do: 'DefunctAnniv', date: '2026-09-09' },
  { id: 'requiem', group: 'dead', label: 'Daily Mass for the Dead', do: 'C9', date: '2026-09-09' },
  { id: 'souls-1', group: 'dead', label: 'All Souls: the first Mass', date: '2026-11-02', missanumber: 1 },
  { id: 'souls-2', group: 'dead', label: 'All Souls: the second Mass', date: '2026-11-02', missanumber: 2 },
  { id: 'souls-3', group: 'dead', label: 'All Souls: the third Mass', date: '2026-11-02', missanumber: 3 },
] as const;
export type VotiveId = (typeof VOTIVES)[number]['id'];
export const getVotive = (id: string) => find(VOTIVES, id, 'votive office');
/** The Hours a votive office has (and, for Our Lady on Saturday, only on Saturdays). */
export function votiveHours(id: VotiveId, date: string): HourId[] {
  const v = getVotive(id);
  if ('saturdaysOnly' in v && v.saturdaysOnly && new Date(`${date}T12:00:00Z`).getUTCDay() !== 6) return [];
  return v.hours === 'all' ? HOURS.map((h) => h.id) : [...v.hours];
}

export type VersionId = (typeof VERSIONS)[number]['id'];
export type CalendarId = (typeof CALENDARS)[number]['id'];
export type LanguageId = (typeof LANGUAGES)[number]['id'];
export type HourId = (typeof HOURS)[number]['id'];
/** A "part" of a day: the Mass propers, the full Mass (with the Ordinary), or one Hour. */
export type PartId = 'mass' | 'massFull' | HourId;
export const PARTS: PartId[] = ['mass', 'massFull', ...HOURS.map((h) => h.id)];

function find<T extends { id: string }>(list: readonly T[], id: string, what: string): T {
  const x = list.find((i) => i.id === id);
  if (!x) throw new Error(`Unknown ${what} "${id}". Known: ${list.map((i) => i.id).join(', ')}`);
  return x;
}
export const getVersion = (id: string) => find(VERSIONS, id, 'version');
export const getCalendar = (id: string) => find(CALENDARS, id, 'calendar');
export const getLanguage = (id: string) => find(LANGUAGES, id, 'language');
export const getHour = (id: string) => find(HOURS, id, 'hour');

/** Does this version offer the full Mass (with the Order of Mass), not only the proper texts? */
export function hasOrdinaryOfMass(version: string): boolean {
  const v = getVersion(version);
  return !('ordinary' in v && v.ordinary === false);
}

/** DO's settings for a calendar + version, or null if that calendar has no such version. */
export function doSettings(calendar: string, version: string): { office: string; mass: string | null; dioecesis: string } | null {
  const c = getCalendar(calendar);
  const v = getVersion(version);
  if ('versions' in c) {
    const o = (c.versions as Record<string, { office: string; mass: string }>)[v.id];
    return o ? { ...o, dioecesis: c.dioecesis } : null;
  }
  return { office: v.office, mass: v.mass, dioecesis: c.dioecesis };
}

/** Is this language offered by DO for the Office / the Mass? */
export function languageOffers(id: string) {
  const l = getLanguage(id);
  return { office: doOffers('horas').has(l.do), mass: doOffers('missa').has(l.do), fullMass: hasOrdinary(l.do) };
}

/** What the viewer needs to know (served as data/config.json). */
export function publicConfig() {
  return {
    // mass: false for versions DO has only as an Office (the Mass is greyed out there).
    // ordinary: false where only the proper texts of the Mass are offered (no full Mass).
    versions: VERSIONS.map((v) => ({ id: v.id, label: v.label, mass: !!v.mass, ordinary: hasOrdinaryOfMass(v.id) })),
    calendars: CALENDARS.map((c) => ({
      id: c.id,
      label: c.label,
      versions: VERSIONS.filter((v) => doSettings(c.id, v.id)).map((v) => v.id),
    })),
    chant: CHANT_LANGUAGE,
    languages: LANGUAGES.filter((l) => !isChant(l.id)).map((l) => ({
      id: l.id,
      label: l.label,
      htmlLang: l.id.split('-')[0],
      rtl: 'rtl' in l && l.rtl,
      ...languageOffers(l.id), // office / mass false: greyed out there
    })),
    // Private visit counts (web/js/analytics.js): the site's GoatCounter code, from the
    // GOATCOUNTER_CODE setting of the publishing workflow; empty = no counting.
    analytics: { goatcounter: process.env.GOATCOUNTER_CODE ?? '' },
    fallbackLanguage: FALLBACK_LANGUAGE,
    defaultLanguage: DEFAULT_LANGUAGE,
    hours: HOURS.map(({ id, label, latin }) => ({ id, label, latin })),
    // Votive Masses and Masses for the Dead (src/votivemass.ts; built under data/votive/)
    votiveMasses: VOTIVE_MASSES.map((m) => ({ id: m.id, group: m.group, label: m.label, ...('day' in m ? { day: m.day } : {}) })),
    votives: VOTIVES.map((v) => ({
      id: v.id,
      label: v.label,
      hours: v.hours === 'all' ? HOURS.map((h) => h.id) : [...v.hours],
      saturdaysOnly: 'saturdaysOnly' in v && v.saturdaysOnly,
    })),
  };
}
