// Votive Masses and Commons in their seasonal forms (Septuagesima to Easter: a Tract, no Alleluia;
// Eastertide: the paschal Alleluia), with no commemoration of the day they were rendered on.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { useLocalTexts } from '../scripts/localtexts.ts';
import { buildVotiveMass, votiveMassPath } from '../src/votivemass.ts';
import { votiveSeason } from '../web/js/easter.js';

useLocalTexts();
const read = (id: string) => JSON.parse(readFileSync(votiveMassPath('1962', 'en', id), 'utf8'));
const plain = (h: string) => h.replace(/<span class="initial">([^<])<\/span>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const gradual = (d: { sections: { heading: { latin: string }; latin: string }[] }) =>
  plain(d.sections.find((s) => /Gradual|Allel/i.test(s.heading.latin))!.latin);

describe('votive Masses through the year', () => {
  it('the season of a date', () => {
    expect(votiveSeason('2027-01-24')).toBe('sept'); // Septuagesima Sunday 2027
    expect(votiveSeason('2027-03-27')).toBe('sept'); // Holy Saturday
    expect(votiveSeason('2027-03-28')).toBe('pasc'); // Easter
    expect(votiveSeason('2027-05-22')).toBe('pasc'); // Saturday after Pentecost
    expect(votiveSeason('2027-05-23')).toBe('');
  });

  it('St Joseph: Tract from Septuagesima, paschal Alleluia in Eastertide; no saint of the day', async () => {
    await buildVotiveMass('joseph', '1962', 'en', { refresh: true });
    const [year, sept, pasc] = ['joseph', 'joseph.sept', 'joseph.pasc'].map(read);
    expect(gradual(year)).toMatch(/Allelúia, allelúia/);
    expect(gradual(sept)).not.toMatch(/Allelúia/);
    expect(gradual(sept)).toMatch(/Beátus vir/); // the Tract
    expect(gradual(pasc)).toMatch(/De quacúmque tribulatióne/);
    expect(gradual(pasc)).not.toMatch(/prævenísti/); // no Gradual in Eastertide
    for (const d of [year, sept, pasc]) expect(JSON.stringify(d.sections)).not.toMatch(/Commemoratio/);
  }, 120_000);

  it('the Pope: the Gradual before the Tract; an Alleluia after each paschal verse', async () => {
    await buildVotiveMass('pope', '1962', 'en', { refresh: true });
    expect(gradual(read('pope.sept'))).toMatch(/Exáltent eum[\s\S]*Tu es Petrus/);
    expect((gradual(read('pope.pasc')).match(/allelúia/gi) || []).length).toBe(4);
  }, 120_000);

  it('First Saturday: the Immaculate Heart without the martyrs of 22 August', async () => {
    await buildVotiveMass('first-saturday', '1962', 'en', { refresh: true });
    const d = read('first-saturday');
    const text = JSON.stringify(d.sections);
    expect(text).not.toMatch(/Timothe|Timothy/);
    for (const h of ['Oratio', 'Secreta', 'Postcommunio']) {
      const s = d.sections.find((x: { heading: { latin: string } }) => x.heading.latin === h);
      expect(plain(s.latin).trim()).toMatch(/Amen\.$/);
      expect(plain(s.vernacular).trim()).toMatch(/Amen\.$/);
    }
  }, 120_000);
});
