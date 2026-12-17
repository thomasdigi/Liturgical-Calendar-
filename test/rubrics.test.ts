// The rubrics in the menu follow the version (rubricsFor in web/js/state.js); the Latin ones
// (scripts/rubrics-latin.ts) have an English heading for every chapter and section.
import { describe, expect, it, vi } from 'vitest';

describe('the rubrics of each version', () => {
  it('the Dominican, Cistercian, Monastic and Roman versions show their own rubrics only', async () => {
    vi.stubGlobal('location', { search: '' }); // the app's scripts expect a browser
    vi.stubGlobal('window', { innerWidth: 1000 });
    // @ts-expect-error -- the app's own scripts are plain JavaScript
    const { rubricsFor } = await import('../web/js/state.js');
    expect(rubricsFor('op1962')).toEqual(['rubrics-op-mass', 'kalendar-op']);
    expect(rubricsFor('c1951')).toEqual([]);
    expect(rubricsFor('cav')).toEqual([]);
    expect(rubricsFor('m1963')).toEqual(['rubrics-mass', 'rubrics-monastic']);
    expect(rubricsFor('m1963b')).toEqual(['rubrics-mass', 'rubrics-monastic']);
    for (const v of ['1954', '1906', '1570']) expect(rubricsFor(v)).toEqual(['rubrics-office-old']);
    for (const v of ['1962', 'some-future-version']) expect(rubricsFor(v)).toEqual(['rubrics-mass', 'rubrics-office']);
  });

  it.each(['op-missal', 'monastic', 'breviary-additiones', 'breviary-rubricae'])('%s: Latin, with English headings', async (id) => {
    const { default: doc } = await import(`../web/js/devotions/rubrics/${id}.js`);
    expect(doc.lang).toBe('la');
    expect(doc.chapters.length).toBeGreaterThan(5);
    for (const c of doc.chapters) {
      expect(c.title, c.latin).toMatch(/[a-z]/);
      expect(c.html.length, c.latin).toBeGreaterThan(100);
      expect(c.html).not.toMatch(/<span class="rb-h-en">(?:[A-Z]+\. )?<\/span>/); // a section without its English heading
    }
  });
});
