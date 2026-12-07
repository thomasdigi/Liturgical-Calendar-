// The form of the Mass (web/js/massform.js): the prayers of Leo XIII only after a Low Mass
// (they are not part of the Mass); the Communion of the faithful only when chosen (1962 Missal, nn. 502–503).
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const mem = new Map<string, string>();
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
};
let applyMassForm: typeof import("../web/js/massform.js").applyMassForm;
beforeAll(async () => { ({ applyMassForm } = await import('../web/js/massform.js')); });

const sections = [
  { heading: { latin: 'Communio', vernacular: 'Communion' }, latin: 'Gustáte', vernacular: 'Taste' },
  { heading: { latin: '', vernacular: '' }, latin: '<a>Communio</a>', vernacular: '' },
  { heading: { latin: 'Orationes Leonis XIII', vernacular: 'Leonine Prayers' }, latin: 'Ave María', vernacular: 'Hail Mary' },
];
const text = (s: { latin?: string; vernacular?: string }[]) => s.map((x) => `${x.latin ?? ''} ${x.vernacular ?? ''}`).join(' ');

describe('the form of the Mass', () => {
  it('Low Mass without Communion: the Leonine prayers stay, the placeholder goes', () => {
    const out = applyMassForm(sections, 'en');
    expect(text(out)).toMatch(/Ave María/);
    expect(text(out)).not.toMatch(/<a>Communio/);
  });
  it('Solemn Mass with Communion: no Leonine prayers; Ecce Agnus Dei in Latin and English', () => {
    mem.set('massForm', 'solemn');
    mem.set('massCommunion', 'on');
    const out = applyMassForm(sections, 'en');
    expect(text(out)).not.toMatch(/Ave María/);
    expect(text(out)).toMatch(/Ecce Agnus Dei[\s\S]*Behold the Lamb of God/);
    expect(applyMassForm(sections, 'de')[1].vernacular).toBe(''); // no translation of our own but English
  });
  it('the page has the chooser', () => {
    expect(readFileSync('web/index.html', 'utf8')).toMatch(/id="massform"/);
  });
});
