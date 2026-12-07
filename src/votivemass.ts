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
  return (m.group === 'votive' && !id.startsWith('bvm')) || (m.group === 'commons' && !/p$/.test(id)) ? ['', 'sept', 'pasc'] : [''];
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

/** Build one votive Mass (unless it is there already), in each of its seasonal forms. */
export async function buildVotiveMass(id: VotiveMassId, version: VersionId, lang: LanguageId, { refresh = false } = {}) {
  let built = false;
  for (const season of seasonalForms(id)) {
    const file = votiveMassPath(version, lang, season ? `${id}.${season}` : id);
    if (!refresh && existsSync(file)) continue;
    const m = VOTIVE_MASSES.find((x) => x.id === id)!;
    const date = m.group === 'votive' && !id.startsWith('bvm') || m.group === 'commons' || id === 'requiem' ? seasonDate(version, season) : m.date;
    const page = parsePage(await renderPart(date, 'mass', version, lang, 'general', 'missanumber' in m ? m.missanumber : 1, 'do' in m ? m.do : undefined));
    for (const sec of page.sections) {
      supplyNames(sec, page.header.title);
      if (m.group === 'first') { sec.latin = dropCommemorations(sec.latin); sec.vernacular = dropCommemorations(sec.vernacular); }
    }
    await mkdir(dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    await writeFile(tmp, JSON.stringify({ id, season, title: page.title, header: page.header, sections: page.sections }));
    await rename(tmp, file);
    built = true;
  }
  return built;
}
