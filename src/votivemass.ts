/**
 * Votive Masses and Masses for the Dead (menu → Votive Masses), as Divinum Officium has them.
 * Not tied to a day: each is built once per version and language into
 * data/votive/<version>/<lang>/<id>.json ({ id, title, header, sections }).
 * `do` is DO's votive code (web/www/missa/missa.dialog, [votives]); `date` the day it is rendered
 * for (Our Lady's votive Mass changes with the season; All Souls' three Masses are on 2 November).
 */
import { existsSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { VOTIVE_MASSES, type LanguageId, type VersionId } from './config.ts';
export { VOTIVE_MASSES };
import { DATA_DIR, supplyNames } from './day.ts';
import { parsePage } from './parse.ts';
import { renderPart } from './render.ts';

export type VotiveMassId = (typeof VOTIVE_MASSES)[number]['id'];

export const votiveMassPath = (version: string, lang: string, id: string) => resolve(DATA_DIR, 'votive', version, lang, `${id}.json`);

/**
 * The seasons whose Mass differs (1962 Missal, Rubricae generales; DO's [GradualeP] and [Tractus]):
 * 'sept', from Septuagesima to Easter (no Alleluia; a Tract after the Gradual), and 'pasc', Eastertide
 * (the paschal Alleluia instead of the Gradual, Alleluias in the chants, the Easter preface).
 * Built for the votive Masses and the Commons (not Our Lady's, which has its own five forms, nor
 * the Commons of Paschal Time, nor the Masses for the Dead).
 */
export type Season = '' | 'sept' | 'pasc';
export const seasonalForms = (id: string): Season[] => {
  const m = VOTIVE_MASSES.find((x) => x.id === id)!;
  return ((m.group === 'votive' || m.group === 'week' || m.group === 'needs') && !id.startsWith('bvm')) || (m.group === 'commons' && !/p$/.test(id)) ? ['', 'sept', 'pasc'] : [''];
};

/** A weekday of that season with no saint in this version's calendar, so that no commemoration of
 * a saint of the day is printed in the votive Mass (each checked in Divinum Officium). */
function seasonDate(version: string, season: Season): string {
  if (season === 'sept') return version === 'op1962' ? '2026-02-16' : /^c|^cav/.test(version) ? '2026-02-09' : '2026-02-13';
  if (season === 'pasc') return version === 'op1962' ? '2026-04-15' : '2026-04-20';
  return '2026-09-07';
}

/** Takes out the commemorations DO adds from the day the Mass is rendered on (each prayer has its
 * own conclusion in the 1962 Missal, so the commemoration and its prayer are cut to the end). */
function dropCommemorations(html: string): string {
  const at = html.indexOf('data-kind="commemoration"');
  if (at < 0) return html;
  let cut = html.lastIndexOf('<span', at);
  const before = html.slice(0, cut);
  // the "Orémus" ("Let us pray", "Prions"…) said before the commemoration's prayer goes with it
  const oremus = before.search(/(<br>\s*)*<span class="initial">[^<]<\/span>[^<]{1,25}<br>\s*$/);
  if (oremus >= 0) cut = oremus;
  return html.slice(0, cut).replace(/(\s|<br>)+$/, '');
}

/**
 * Votive Masses of the 2nd, 3rd and 4th class have no Creed (1960 rubrics n. 476 c, d): Our Lady on
 * Saturday (4th), the Pope's anniversary (2nd, nn. 362 and 365), the First Friday and First Saturday
 * (3rd); the Pope's and the Bishop's keep it on a Sunday, with a note (n. 475 a). DO's files for them carry "Credo" from its older rubrics. Only the Creed of a votive Mass of the
 * 1st class (n. 475 b), such as the Mass at the consecration of a church, is kept. Other versions are DO's.
 */
const NO_CREDO_1960 = new Set(['bvm-advent', 'bvm-christmas', 'bvm-lent', 'bvm-easter', 'bvm-pentecost', 'pope', 'bishop', 'wedding-anniversary', 'first-friday', 'first-saturday']);

/**
 * The Gloria in votive Masses (1962): votive Masses of the 4th class have none, except those of the
 * Angels on any day and of Our Lady on Saturday (n. 389 a); one of the 2nd class has it unless violet is
 * worn (n. 343 a): the Mass for the Propagation of the Faith is violet (n. 129 a). DO adds it in
 * Eastertide and for the Commons of Doctors and Abbots. The Dedication (c8, 1st class) keeps it.
 */
const NO_GLORIA_1962 = (id: string) => ['joseph', 'passion', 'propaganda'].includes(id) || (/^c\d/.test(id) && id !== 'c8');
/** Before 1960 (General Rubrics of the Missal, 1920 edition, VIII 4 and XI): no Gloria in votive
 * Masses, even in Eastertide, except Our Lady on Saturday and the Angels; no Creed, except in solemn
 * votive Masses for a grave or public cause and on the Pope's anniversary. Roman versions only; the First
 * Friday and First Saturday (special privileges), the Pope and the Dedication are left as DO has them. */
const OLD_ROMAN = new Set(['1570', '1906', '1939', '1954', '1955']);
const OLD_PLAIN_VOTIVE = (id: string) => ['joseph', 'passion', 'propaganda'].includes(id) || (/^c\d/.test(id) && id !== 'c8');

/** The Pope's and the Bishop's anniversary (II class) keep the Creed on a Sunday (1960 n. 475 a). */
const SUNDAY_CREDO = { la: 'Credo dicitur tantum in dominica.', en: 'The Creed is said only on a Sunday.' };
const SUNDAY_CREDO_IDS = new Set(['pope', 'bishop']);
const SATURDAY_GLORIA = { la: 'Glória in excélsis dicitur tantum in sabbato.', en: 'The Gloria is said only on Saturday.' };

const FERIA_NOTE = {
  'bvm-advent': { la: 'Commemoratio Feriæ Adventus occurrentis, ut in Missa diei.', en: 'Commemoration of the weekday of Advent, as in the Mass of the day.' },
  'bvm-lent': { la: 'In Quadragesima: commemoratio Feriæ occurrentis, ut in Missa diei.', en: 'In Lent: commemoration of the weekday, as in the Mass of the day.' },
};

/** Build one votive Mass (unless it is there already), in each of its seasonal forms. */
export async function buildVotiveMass(id: VotiveMassId, version: VersionId, lang: LanguageId, { refresh = false } = {}) {
  let built = false;
  for (const season of seasonalForms(id)) {
    const file = votiveMassPath(version, lang, season ? `${id}.${season}` : id);
    if (!refresh && existsSync(file)) continue;
    const m = VOTIVE_MASSES.find((x) => x.id === id)!;
    const date = (m.group === 'votive' || m.group === 'week' || m.group === 'needs') && !id.startsWith('bvm') || m.group === 'commons' || id === 'requiem' ? seasonDate(version, season) : m.date;
    const page = parsePage(await renderPart(date, 'mass', version, lang, 'general', 'missanumber' in m ? m.missanumber : 1, 'do' in m ? m.do : undefined));
    if (OLD_ROMAN.has(version) && (id.startsWith('bvm-') || OLD_PLAIN_VOTIVE(id))) page.sections = page.sections.filter((sec) => sec.heading.latin !== 'Credo' && (id.startsWith('bvm-') || sec.heading.latin !== 'Gloria'));
    // The votive Masses of the week (IV class; before 1960, private votive Masses): no Creed, and no
    // Gloria except in the Mass of the Angels (1960 rubrics n. 389; General Rubrics 1920, VIII 4 and XI).
    // DO adds both on some days (in Eastertide, or from a feast the Mass is taken from).
    if (m.group === 'week' || m.group === 'needs') page.sections = page.sections.filter((sec) => sec.heading.latin !== 'Credo' && ('gloria' in m || sec.heading.latin !== 'Gloria'));
    if (version === '1962' && SUNDAY_CREDO_IDS.has(id)) {
      for (const sec of page.sections) if (sec.heading.latin === 'Credo') {
        sec.latin = `<span class="rubric">${SUNDAY_CREDO.la}</span>`;
        sec.vernacular = `<span class="rubric">${lang === 'en' ? SUNDAY_CREDO.en : SUNDAY_CREDO.la}</span>`;
      }
    } else if (version === '1962' && NO_CREDO_1960.has(id)) page.sections = page.sections.filter((sec) => sec.heading.latin !== 'Credo');
    if (version === '1962' && NO_GLORIA_1962(id)) page.sections = page.sections.filter((sec) => sec.heading.latin !== 'Gloria');
    if ((version === '1962' || OLD_ROMAN.has(version)) && id.startsWith('bvm-')) {
      for (const sec of page.sections) if (sec.heading.latin === 'Gloria') {
        sec.latin = `<span class="rubric">${SATURDAY_GLORIA.la}</span>`;
        sec.vernacular = `<span class="rubric">${lang === 'en' ? SATURDAY_GLORIA.en : SATURDAY_GLORIA.la}</span>`;
      }
    }
    for (const sec of page.sections) {
      supplyNames(sec, page.header.title);
      if (m.group === 'first') { sec.latin = dropCommemorations(sec.latin); sec.vernacular = dropCommemorations(sec.vernacular); }
      // Our Lady in Advent and in Lent: DO adds the weekday of the day it was built on. The weekday of
      // Advent or of Lent is a privileged commemoration, made in every Mass (1960 rubrics n. 109), but it
      // is the weekday of the day the Mass is said: a note points to it instead.
      const note = FERIA_NOTE[id as keyof typeof FERIA_NOTE];
      if (note && /Oratio|Secreta|Postcommunio/.test(sec.heading?.latin ?? '') && sec.latin.includes('data-kind="commemoration"')) {
        const add = (html: string, text: string) => `${dropCommemorations(html)}<br>\n<span class="rubric">${text}</span>`;
        sec.latin = add(sec.latin, note.la);
        sec.vernacular = add(sec.vernacular, lang === 'en' ? note.en : note.la);
      }
    }
    await mkdir(dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    await writeFile(tmp, JSON.stringify({ id, season, title: page.title, header: page.header, sections: page.sections }));
    await rename(tmp, file);
    built = true;
  }
  return built;
}
