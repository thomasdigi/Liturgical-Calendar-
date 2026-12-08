// The day's commemorations: DO's day heading sometimes leaves out a saint commemorated at Lauds
// (often on a day of Lent or Advent); the app adds them from Lauds, so the year list, the
// calendar feed and the saint pages know of them.
import { describe, expect, it } from 'vitest';
import { useLocalTexts } from '../scripts/localtexts.ts';
import { parsePage } from '../src/parse.ts';
import { renderPart } from '../src/render.ts';

useLocalTexts();
const header = async (date: string, version: string) =>
  parsePage(await renderPart(date, 'lauds', version as never, 'en', 'general')).header;

describe('commemorations of the day', () => {
  it('a saint commemorated on a day of Lent (1962)', async () => {
    expect((await header('2027-03-09', '1962')).commemorations).toEqual(['S. Franciscæ Romanæ Viduæ']);
    expect((await header('2027-03-04', '1962')).commemorations).toEqual(['S. Casimiri Confessoris', 'S. Lucii I Papæ et Martyris']);
  }, 60_000);
  it('no repeat of what the heading already has (J and I alike)', async () => {
    expect((await header('2027-06-16', 'op1962')).commemorations).toEqual(['Ss. Quirici et Julittæ Martyrum']);
  }, 60_000);
  it('Dominican: the Hour is named, not the notice; Latin title of a commemorated saint', async () => {
    const page = parsePage(await renderPart('2027-03-01', 'lauds', 'op1962' as never, 'en', 'general'));
    expect(page.title).toBe('Ad Laudes');
    expect(page.header.commemorations).toEqual(['S. Albini Episcopi et Confessoris']);
  }, 60_000);
  it('an ordinary weekday is not a commemoration ("Tempora:"); a privileged one is', async () => {
    const angela = await header('2026-06-01', '1962'); // St Angela Merici on a weekday after Pentecost
    expect(angela.commemorations).toEqual([]);
    expect(angela.tempora).toBe('Feria Secunda infra Hebdomadam I post Octavam Pentecostes');
    expect((await header('2027-01-25', '1962')).commemorations).toEqual(['S. Petri Apostoli']); // not the Septuagesima weekday
    expect((await header('2026-12-04', '1962')).commemorations[0]).toMatch(/Adventus/); // Advent weekdays are commemorated
  }, 60_000);
  it('a Rogation weekday is white (only the Rogation Mass is violet)', async () => {
    expect((await header('2028-05-23', '1962')).color).toBe('white');
  }, 60_000);
});
