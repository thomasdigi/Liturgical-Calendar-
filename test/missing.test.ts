import { describe, expect, it } from 'vitest';
import { markMissing, MISSING } from '../src/parse.ts';

describe('texts missing in Divinum Officium', () => {
  it.each([
    'Sancti/01-21:Ant Vespera 3 is missing!', 'Ant 3 missing', 'Versum 3 missing', 'Introitus missing!',
    'Sancti/12-25m2:Evangelium is missing!', 'Psalterium/Common/Prayers:Alleluia Simplex is missing!',
    'Tempora/Quadp3-3:1-4 is missing!', 'Sancti/11-01:Versum 0 is missing!',
  ])('%s becomes a note', (s) => expect(markMissing(s)).toBe(MISSING));
  it('keeps the text around the note', () => expect(markMissing('Ant. Ant 3 missing, allelúia.')).toBe(`Ant. ${MISSING}, allelúia.`));
  it('leaves ordinary words alone', () => expect(markMissing('the sheep that was missing')).toBe('the sheep that was missing'));
});
