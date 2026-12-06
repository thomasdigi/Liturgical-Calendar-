// The Cistercian versions (c1951, cav): the Office of Divinum Officium and, with LocalTexts.pm, its
// Mass by the Cistercian calendar. Runs DO's real Perl engine.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parsePage } from '../src/parse.ts';
import { renderPart } from '../src/render.ts';
import { useLocalTexts } from '../scripts/localtexts.ts';

const page = async (date: string, part: Parameters<typeof renderPart>[1], version: 'c1951' | 'cav') =>
  parsePage(await renderPart(date, part, version, 'en'));
const text = (p: Awaited<ReturnType<typeof page>>) => p.sections.map((s) => `${s.latin} ${s.vernacular}`.replace(/<[^>]+>/g, '')).join(' ');

describe('the Cistercian Mass and Office', () => {
  const saved = { ...process.env };
  beforeAll(() => useLocalTexts());
  afterAll(() => { for (const k of ['PERL5OPT', 'LOCAL_TEXTS', 'DO_CGI']) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } });

  it.each([['c1951', 'Ordo Cisterciensis - 1951', 'Monastic Tridentinum Cisterciensis 1951'],
    ['cav', 'Ordo Cisterciensis - Abbatia B.M.V. de Altovado', 'Monastic Tridentinum Cisterciensis Altovadensis']] as const)(
    '%s: the Office and the Mass render as themselves', async (id, office, mass) => {
      expect((await page('2026-12-08', 'lauds', id)).versionShown).toBe(office);
      expect((await page('2026-12-08', 'mass', id)).versionShown).toBe(mass);
    });

  it('the Mass keeps the Cistercian feast, as the Office does (St Bernard)', async () => {
    const t = text(await page('2027-08-20', 'mass', 'cav'));
    expect(t).toContain('Bernárdus');
  });

  it('the Mass has the texts of the Cistercian Missal (St Bernard, Christmas, 7 December)', async () => {
    const bernard = text(await page('2027-08-20', 'mass', 'cav'));
    expect(bernard).toContain('In médio Ecclesiæ');
    for (const date of ['2026-12-07', '2026-12-25', '2027-08-26', '2027-03-26']) {
      const t = text(await page(date, 'mass', 'cav'));
      expect(t).not.toMatch(/missing/);
    }
  });

  it('Good Friday is the Mass of the Presanctified, not Palm Sunday', async () => {
    const t = text(await page('2027-03-26', 'mass', 'cav'));
    expect(t).toContain('Exodi 12');
    expect(t).not.toContain('Dómine, ne longe');
  });

  it('the Confiteor of the Cistercian Mass names St Bernard (Latin and English), not the Roman one', async () => {
    const full = async (v: 'cav' | '1962') => {
      const p = parsePage(await renderPart('2027-08-20', 'massFull', v, 'en'));
      return p.sections.map((s) => `${s.latin} ${s.vernacular}`.replace(/<[^>]+>/g, '')).join(' ');
    };
    const cist = await full('cav');
    expect(cist).toContain('Petro et Paulo, beáto Bernárdo, ómnibus Sanctis');
    expect(cist).toContain('Peter and Paul, blessed Bernard, to all the Saints');
    expect(await full('1962')).not.toContain('beáto Bernárdo, ómnibus');
  });

  it('the Little Hours of Lent have their antiphon in English too (not "missing")', async () => {
    const sext = await page('2027-02-16', 'sext', 'c1951');
    expect(text(sext)).not.toMatch(/\bmissing\b/);
    expect(text(sext)).toContain('Let us prove ourselves');
  });
  // Mass commons: for the Mass, the Cistercian commons of virgins and of holy women follow the
  // Roman Missal (as the Cistercian Missal does), not the Breviary's martyrs' texts.
  it('St Margaret (a widow) has the Mass Cognovi, not a martyr\'s Secret', async () => {
    const t = text(await page('2027-06-10', 'mass', 'c1951'));
    expect(t).toContain('Cognóvi, Dómine');
    expect(t).toContain('Accépta tibi sit');
    expect(t).not.toContain('Mártyris tuæ sollemnitáte');
  });
  it('St Gertrude (a virgin) has the Mass Dilexisti, not a virgin martyr\'s Secret', async () => {
    const t = text(await page('2027-11-17', 'mass', 'cav'));
    expect(t).toContain('Quinque prudéntes vírgines');
    expect(t).not.toContain('Vírginis et Mártyris tuæ');
  });
  it('martyrs in Eastertide have their whole Mass (Sts Tiburtius and companions, St Anicetus)', async () => {
    expect(text(await page('2026-04-14', 'mass', 'c1951'))).toContain('regni tui dicent, all');
    expect(text(await page('2026-04-17', 'mass', 'c1951'))).toContain('Protexísti me, Deus');
  });
  it('saints whose files lack a name get it in the prayers (Bl. Eugene III, Sts Cyril and Methodius)', async () => {
    expect(text(await page('2026-07-08', 'mass', 'c1951'))).toContain('beáto Eugénio Confessóre');
    expect(text(await page('2026-07-05', 'mass', 'cav'))).toContain('Cyríllo et Methódio, despícere');
  });
  it('Matins has no gaps: St Basil, the octave of the Visitation', async () => {
    for (const [d, v] of [['2027-06-14', 'cav'], ['2026-07-03', 'c1951']] as const) expect(text(await page(d, 'matins', v))).not.toMatch(/is missing/);
  });
});
