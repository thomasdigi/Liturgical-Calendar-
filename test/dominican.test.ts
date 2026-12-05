// The Dominican version (op1962): the Office and, with our texts (scripts/dominican.ts), the Mass,
// both by the Dominican calendar of Divinum Officium (Tabulae/Kalendaria/OP1962.txt).
// Runs DO's real Perl engine.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { parsePage } from '../src/parse.ts';
import { renderPart } from '../src/render.ts';
import { useLocalTexts } from '../scripts/localtexts.ts';

const page = async (date: string, part: Parameters<typeof renderPart>[1], missa = 1) =>
  parsePage(await renderPart(date, part, 'op1962', 'en', 'general', missa));
const text = (p: Awaited<ReturnType<typeof page>>) => p.sections.map((s) => `${s.latin} ${s.vernacular}`.replace(/<[^>]+>/g, '')).join(' ');

describe('the Dominican Mass and Office', () => {
  const saved = { ...process.env };
  beforeAll(() => useLocalTexts());
  afterAll(() => { for (const k of ['PERL5OPT', 'LOCAL_TEXTS', 'DO_CGI']) { if (saved[k] === undefined) delete process.env[k]; else process.env[k] = saved[k]; } });

  it('the Mass is the Dominican version, not the Roman one', async () => {
    expect((await page('2026-12-08', 'mass')).versionShown).toBe('Ordo Praedicatorum Dominican 1962');
  });

  it('the Mass keeps the feast of the Dominican calendar, as the Office does', async () => {
    for (const date of ['2026-02-13', '2026-09-18', '2026-08-04', '2026-11-12']) {
      expect((await page(date, 'mass')).header.title).toBe((await page(date, 'lauds')).header.title);
    }
  });

  it('a Dominican saint has the right Common and his name, never "N."', async () => {
    // St Catherine de Ricci: her own Mass in the Dominican Missal (DO's Dominican Common gave a
    // martyr's Mass and collect).
    const catherine = text(await page('2026-02-13', 'mass'));
    expect(catherine).toContain('Mihi autem absit');
    expect(catherine).toContain('Catharínæ');
    expect(catherine).toContain('blessed Catherine');
    // Bl. Jordan of Saxony, a confessor (not a bishop's Mass "Statuit").
    const jordan = text(await page('2026-02-14', 'mass'));
    expect(jordan).toMatch(/Os iusti|Os justi/);
    expect(jordan).not.toMatch(/beát[iæ] N\.|blessed N\./);
  });

  it('a feast the Dominican Breviary has in a file of its own keeps the Missal\'s proper Mass', async () => {
    // St Dominic: the Secret of his own Mass, not the Common's.
    expect(text(await page('2026-08-04', 'mass'))).toContain('Múnera tibi, Dómine, dicáta sanctífica');
  });

  it('Eastertide has its Mass texts', async () => {
    expect(text(await page('2026-04-19', 'mass'))).not.toContain('missing');
  });

  it('Christmas has its three Masses', async () => {
    const intro = async (n: number) => text(await page('2026-12-25', 'mass', n)).slice(0, 600);
    expect(await intro(1)).toContain('Dóminus dixit ad me');
    expect(await intro(2)).toContain('Lux fulgébit');
    expect(await intro(3)).toContain('Puer natus est');
  });

  it('the Mass has the texts of the Dominican Missal where they differ from the Roman', async () => {
    // The Holy Name: the Dominican Gradual and Communion, in Latin and English.
    const name = text(await page('2027-01-03', 'mass'));
    expect(name).toContain('Turris fortíssima');
    expect(name).toContain('Bless the Lord, O my soul');
    // Christmas: the prophecy before the Epistle, and the sequence Lætabundus at the third Mass.
    const day = text(await page('2026-12-25', 'mass', 3));
    expect(day).toContain('Quam pulchri super montes');
    expect(day).toContain('Lætabúndus');
    // Easter Monday: the Dominican Alleluia verse.
    expect(text(await page('2026-04-06', 'mass'))).toContain('Nonne cor nostrum');
    // The 4th Sunday of Advent: the Dominican Introit.
    expect(text(await page('2026-12-20', 'mass'))).toContain('Meménto nostri');
    // The 9th Sunday after Pentecost: the Dominican Alleluia verse and Communion.
    const ninth = text(await page('2026-07-26', 'mass'));
    expect(ninth).toContain('Propítius esto');
    expect(ninth).toContain('Primum quǽrite');
  });

  it('the saints of the Order have the Masses of the Dominican Missal', async () => {
    // St Dominic: In medio (the Common of Doctors), the Alleluia "Pie pater" and the sequence.
    const dominic = text(await page('2026-08-04', 'mass'));
    expect(dominic).toContain('Pie pater');
    expect(dominic).toContain('In cælésti');
    expect(dominic).toContain('heavenly hierarchy');
    // St Hyacinth, St Peter Martyr, St Louis Bertrand: their own Masses.
    expect(text(await page('2026-08-17', 'mass'))).toContain('Gaude, fili Hyacínthe');
    expect(text(await page('2026-04-29', 'mass'))).toContain('Felix ex fructu');
    expect(text(await page('2026-10-09', 'mass'))).toContain('Convertísti planctum');
    // All Saints of the Order: its collect and Epistle.
    const all = text(await page('2026-11-12', 'mass'));
    expect(all).toContain('Prædicatórum Órdinem');
    expect(all).toContain('Exhibeámus nosmetípsos');
  });

  it('the Office prays for St Thomas Aquinas by name', async () => {
    const lauds = text(await page('2026-03-07', 'lauds'));
    expect(lauds).toContain('mira eruditióne');
    expect(lauds).not.toMatch(/beát[iæ] N\./);
  });

  it('the full Mass has the Dominican Order of Mass', async () => {
    const { buildDay } = await import('../src/day.ts');
    const day = await buildDay('2026-11-14', 'general', 'op1962', 'en');
    expect(day.parts.some((p) => p.id === 'mass')).toBe(true);
    expect(day.parts.some((p) => p.id === 'massFull')).toBe(true);
    const full = text(await page('2026-12-06', 'massFull'));
    for (const s of ['Actiónes nostras', 'Confitémini Dómino', 'beáto Domínico Patri nostro', 'blessed Dominic our Father',
      'Súscipe, sancta Trínitas, hanc oblatiónem, quam tibi óffero', 'Hæc sacrosáncta commíxtio', 'Benedíctio Dei omnipoténtis', 'Excita, Dómine, corda nostra'])
      expect(full).toContain(s);
    // Not the Roman Order of Mass
    for (const s of ['Introíbo ad altáre Dei', 'Munda cor meum', 'Súscipe, sancte Pater', 'Panem cæléstem accípiam']) expect(full).not.toContain(s);
  });

  it('as in the Saint Dominic Missal: no St Joseph in the Communicantes, nothing answered after the Gospel', async () => {
    const full = text(await page('2026-12-06', 'massFull'));
    expect(full).toContain('Communicántes');
    expect(full).not.toContain('Ioseph, eiúsdem');
    expect(full).not.toContain('Laus tibi');
    expect(full).not.toContain('Praise be to');
  });

  it('Holy Week has the Dominican rites', async () => {
    const palm = text(await page('2027-03-21', 'massFull'));
    expect(palm).toContain('Glória, laus');
    expect(palm).not.toContain('Munda cor meum');
    const thursday = text(await page('2027-03-25', 'massFull'));
    expect(thursday).toContain('Pange língua');
    const friday = text(await page('2027-03-26', 'massFull'));
    for (const s of ['Ecce lignum Crucis', 'Pópule meus', 'Crux fidélis']) expect(friday).toContain(s);
    const saturday = text(await page('2027-03-27', 'massFull'));
    for (const s of ['Exsúltet', 'Ite, missa est, allelúia, allelúia']) expect(saturday).toContain(s);
    expect(saturday).toContain('Sancte Pater Domínice');
  });

  it('a saint "of the Common" has the Dominican Common of the Saint Dominic Missal, not the Roman one', async () => {
    // St Vincent: No. 4 (Lætábitur), not the Roman Common of many martyrs (Intret).
    const vincent = text(await page('2027-01-22', 'mass'));
    expect(vincent).toMatch(/Lætábitur [ij]ustus in Dómino/);
    expect(vincent).not.toContain('Intret in conspéctu');
    expect(vincent).toContain('blessed Vincent');
    // Bl. Martin de Porres: No. 13 (Justus ut palma).
    expect(text(await page('2027-11-05', 'mass'))).toMatch(/[IJ]ustus ut palma florébit/);
  });

  it('a Sunday with Dominican texts keeps the rest of its Mass (and its weekdays too)', async () => {
    // The 22nd and 13th Sundays after Pentecost: the Breviary has no file of them, so ours must
    // start from the Roman day's ("missing" was shown for the whole Mass).
    for (const date of ['2027-10-17', '2027-10-20', '2027-08-18']) {
      const t = text(await page(date, 'mass'));
      expect(t, date).not.toMatch(/missing/i);
    }
    expect(text(await page('2027-10-17', 'mass'))).toContain('Ecce, quam bonum');
  });

  it('found in the full check of the year', async () => {
    // The Annunciation on Holy Thursday is transferred, not commemorated.
    expect((await page('2027-03-25', 'lauds')).header.commemorations).toEqual([]);
    // The Purification: the English has no blessing of candles that the Latin lacks (the sections stay paired).
    const purif = await page('2027-02-02', 'mass');
    expect(purif.sections[0].vernacular).not.toMatch(/blessing of candles/i);
    // St Agapitus: the Secret of a martyr, not of a virgin martyr.
    expect(text(await page('2027-08-18', 'mass'))).toContain('quæ in eius tibi sollemnitáte');
    // The Mementos of the Canon keep "N. et N." without a saint's name after them.
    const { buildDay } = await import('../src/day.ts');
    const day = await buildDay('2026-12-28', 'general', 'op1962', 'en');
    const full = day.parts.find((p) => p.id === 'massFull')!.sections.map((s) => s.latin + s.vernacular).join(' ');
    expect(full).not.toContain('[Innocentium]');
  });

  it('the Roman Mass keeps the Roman Order of Mass', async () => {
    const roman = parsePage(await renderPart('2026-12-06', 'massFull', '1962', 'en'));
    const t = text(roman);
    expect(t).toContain('Súscipe, sancte Pater');
    expect(t).not.toContain('beáto Domínico');
  });
});
