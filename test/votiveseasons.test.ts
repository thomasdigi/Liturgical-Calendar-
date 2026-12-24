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

  it('the Pope and the Bishop (II class): the Creed only on a Sunday, as a note (1960 nn. 475 a, 476 c)', async () => {
    await buildVotiveMass('bishop', '1962', 'en', { refresh: true });
    for (const id of ['pope', 'bishop']) {
      const credo = read(id).sections.find((s: { heading: { latin: string } }) => s.heading.latin === 'Credo');
      expect(credo?.vernacular, id).toMatch(/only on a Sunday/);
    }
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

  it('Our Lady in Advent and Lent: no weekday of the build date, a note instead', async () => {
    for (const id of ['bvm-advent', 'bvm-lent'] as const) {
      await buildVotiveMass(id, '1962', 'en', { refresh: true });
      const d = read(id);
      const text = d.sections.map((s: { latin: string; vernacular: string }) => plain(s.latin + s.vernacular)).join(' ');
      expect(text).not.toMatch(/Hebdomadam|Feria (V|Quarta)/);
      expect(text).toMatch(/commemoration of the weekday/i);
    }
  }, 120_000);

  it('Propaganda and the Passion: English Proper', async () => {
    for (const id of ['propaganda', 'passion'] as const) await buildVotiveMass(id, '1962', 'en', { refresh: true });
    const prop = read('propaganda.sept');
    expect(plain(prop.sections.find((s: { heading: { latin: string } }) => /Gradu/.test(s.heading.latin)).vernacular)).toMatch(/Declare his glory among the Gentiles/);
    const pas = read('passion');
    expect(plain(pas.sections[0].vernacular)).toMatch(/humbled himself unto death/);
    expect(plain(pas.sections[0].latin)).not.toMatch(/moretemm|susper/);
  }, 120_000);

  it('no Creed in votive Masses of the 2nd to 4th class (1960 rubrics n. 476; the Pope on a Sunday: see above)', async () => {
    for (const id of ['bvm-advent', 'bvm-pentecost', 'pope', 'first-friday', 'first-saturday', 'c8'] as const) await buildVotiveMass(id, '1962', 'en', { refresh: true });
    const has = (id: string) => read(id).sections.some((s: { heading: { latin: string } }) => s.heading.latin === 'Credo');
    for (const id of ['bvm-advent', 'bvm-pentecost', 'first-friday', 'first-saturday']) expect(has(id), id).toBe(false);
    expect(has('c8')).toBe(true); // the dedication of a church: a feast of the 1st class
  }, 120_000);

  it('the Gloria in votive Masses (1962 rubrics nn. 343 a, 389 a, 129 a)', async () => {
    for (const id of ['joseph', 'passion', 'propaganda', 'c4a', 'c8', 'pope', 'first-friday', 'bvm-pentecost'] as const) await buildVotiveMass(id, '1962', 'en', { refresh: true });
    const gloria = (id: string) => read(id).sections.find((s: { heading: { latin: string } }) => s.heading.latin === 'Gloria');
    for (const id of ['joseph.pasc', 'passion.pasc', 'propaganda.pasc', 'c4a', 'c4a.pasc']) expect(gloria(id), id).toBeUndefined();
    for (const id of ['c8', 'pope', 'first-friday']) expect(gloria(id), id).toBeDefined();
    expect(plain(gloria('bvm-pentecost').vernacular)).toMatch(/only on Saturday/);
  }, 180_000);
  it('the votive Masses of the week (1962 Missal): no Creed; Gloria only for the Angels; their seasons', async () => {
    const heads = (d: { sections: { heading: { latin: string } }[] }) => d.sections.map((x) => x.heading.latin);
    for (const id of ['trinity', 'angels', 'peter-paul', 'holy-ghost', 'high-priest', 'cross', 'sacred-heart'] as const) {
      await buildVotiveMass(id, '1962', 'en', { refresh: true });
      for (const f of [id, `${id}.sept`, `${id}.pasc`]) {
        const d = read(f);
        expect(heads(d)).not.toContain('Credo');
        expect(heads(d).includes('Gloria')).toBe(id === 'angels');
        expect(JSON.stringify(d)).not.toMatch(/missing/i);
      }
    }
    expect(gradual(read('trinity.sept'))).toMatch(/Te Deum Patrem ingénitum/); // the Tract after the Gradual
    expect(gradual(read('trinity.sept'))).not.toMatch(/Allelúia/);
    expect(gradual(read('trinity.pasc'))).toMatch(/Benedicámus Patrem/);
    const pp = read('peter-paul.pasc').sections.find((x: { heading: { latin: string } }) => x.heading.latin === 'Introitus');
    expect(plain(pp.latin)).toMatch(/Protexísti me/); // the paschal Introit
    const hp = plain(read('high-priest').sections.find((x: { heading: { latin: string } }) => x.heading.latin === 'Introitus').latin);
    expect(hp).toMatch(/Iurávit Dóminus/);
    expect(hp).not.toMatch(/Allelúia/); // the paschal Alleluias only in Eastertide
  }, 300_000);
  it('the votive Masses for various needs (1962 Missal): no Creed; Gloria only at a wedding or profession', async () => {
    const heads = (d: { sections: { heading: { latin: string } }[] }) => d.sections.map((x) => x.heading.latin);
    const ids = ['eligendo', 'sponsis', 'profession', 'profession-sisters', 'vocations', 'vocations-keep', 'vocations-religious', 'defence', 'unity', 'war', 'peace', 'pestilence', 'forgiveness', 'pilgrims', 'sick', 'good-death', 'necessity', 'thanksgiving'];
    for (const id of ids) {
      await buildVotiveMass(id as never, '1962', 'en', { refresh: true });
      for (const f of [id, `${id}.sept`, `${id}.pasc`]) {
        const d = read(f);
        expect(heads(d), f).not.toContain('Credo');
        expect(heads(d).includes('Gloria'), f).toBe(['sponsis', 'profession', 'profession-sisters'].includes(id));
        expect(JSON.stringify(d), f).not.toMatch(/missing/i);
      }
    }
    expect(gradual(read('peace.sept'))).toMatch(/Notus in Iudǽa/); // the Tract, borrowed from the Mass for unity
    expect(gradual(read('sick.pasc'))).toMatch(/In Deo sperávit/);
    const th = plain(read('thanksgiving').sections.find((x: { heading: { latin: string } }) => x.heading.latin === 'Oratio').latin);
    expect(th).toMatch(/Trinitátis[\s\S]*cujus misericórdiæ|Trinitátis[\s\S]*cuius misericórdiæ/); // two prayers under one conclusion
  }, 600_000);
  it('the Masses for the dead on the day of death and on the anniversary: their own prayers and readings', async () => {
    for (const id of ['obitus', 'anniversary'] as const) await buildVotiveMass(id, '1962', 'en', { refresh: true });
    const sec = (id: string, h: string) => plain(read(id).sections.find((x: { heading: { latin: string } }) => x.heading.latin === h).latin);
    expect(sec('obitus', 'Oratio')).toMatch(/cui próprium est miseréri[\s\S]*tértium/);
    expect(sec('obitus', 'Lectio')).toMatch(/Thess/);
    expect(sec('obitus', 'Graduale')).toMatch(/Dies iræ/);
    expect(sec('anniversary', 'Oratio')).toMatch(/indulgentiárum Dómine/);
    expect(sec('anniversary', 'Evangelium')).toMatch(/Omne, quod dat mihi Pater/);
  }, 120_000);

  it("Our Lady: each of the five forms has its own Introit and Gospel", async () => {
    const forms: [string, RegExp, RegExp][] = [
      ['bvm-advent', /Roráte/, /Luc 1:26-38/],
      ['bvm-christmas', /Vultum tuum/, /Luc 2:15-20/],
      ['bvm-lent', /Salve, sancta parens/, /Luc 11:27-28/],
      ['bvm-easter', /sæculórum, allelúia, allelúia/, /19:25-27/],
      ['bvm-pentecost', /Salve, sancta parens/, /Luc 11:27-28/],
    ];
    for (const [id, introit, gospel] of forms) {
      await buildVotiveMass(id as never, '1962', 'en', { refresh: true });
      const d = read(id);
      const part = (h: RegExp) => plain(d.sections.find((s: { heading: { latin: string } }) => h.test(s.heading.latin))!.latin);
      expect(part(/Introitus/), id).toMatch(introit);
      expect(part(/Evangelium/), id).toMatch(gospel);
    }
  }, 300_000);
});
