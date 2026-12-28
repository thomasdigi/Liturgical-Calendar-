import { describe, it, expect } from 'vitest';
// @ts-ignore
import { SARUM_VESPERS } from '../web/js/rites/sarum-vespers.js';

describe('Sarum Vespers of the week', () => {
  it('has the seven days, each with five psalms, a hymn and the Magnificat', () => {
    expect(SARUM_VESPERS.map(([id]: [string]) => id)).toEqual(['dominica', 'feria2', 'feria3', 'feria4', 'feria5', 'feria6', 'sabbato']);
    for (const [id, , blocks] of SARUM_VESPERS) {
      const heads = blocks.filter((b: any) => b.h).map((b: any) => b.h.la);
      expect(heads.filter((h: string) => h.startsWith('Psalmus')).length, id).toBe(5);
      expect(heads, id).toContain('Hymnus');
      expect(blocks.some((b: any) => b.prayer?.la.startsWith('Magnificat: anima mea')), id).toBe(true);
    }
  });
  it('gives Latin and English line for line, with no verse marks left', () => {
    for (const [id, , blocks] of SARUM_VESPERS)
      for (const b of blocks.filter((x: any) => x.prayer)) {
        expect(b.prayer.la.split('\n').length, id + ' ' + b.prayer.la.slice(0, 30)).toBe(b.prayer.en.split('\n').length);
        expect(b.prayer.la + b.prayer.en, id).not.toMatch(/\*|\(\d+[a-z]?\)|::/);
      }
  });
});
