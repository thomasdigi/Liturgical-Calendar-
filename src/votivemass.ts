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

/** Build one votive Mass (unless it is there already). */
export async function buildVotiveMass(id: VotiveMassId, version: VersionId, lang: LanguageId, { refresh = false } = {}) {
  const file = votiveMassPath(version, lang, id);
  if (!refresh && existsSync(file)) return false;
  const m = VOTIVE_MASSES.find((x) => x.id === id)!;
  const page = parsePage(await renderPart(m.date, 'mass', version, lang, 'general', 'missanumber' in m ? m.missanumber : 1, 'do' in m ? m.do : undefined));
  for (const sec of page.sections) supplyNames(sec, page.header.title);
  await mkdir(dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  await writeFile(tmp, JSON.stringify({ id, title: page.title, header: page.header, sections: page.sections }));
  await rename(tmp, file);
  return true;
}
