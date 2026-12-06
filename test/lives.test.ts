import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { enWords, lifeKey, sameWord } from '../web/js/lifekey.js';
import { parseButler } from '../scripts/butler.ts';

const DIR = resolve(import.meta.dirname, '../web/lives');
const read = (f: string) => JSON.parse(readFileSync(resolve(DIR, f), 'utf8'));
const index: Record<string, string> = read('index.json');
const saint = (title: string) => {
  const [md, n] = index[lifeKey(title)].split('#');
  return read(`${md}.json`)[+n];
};

describe('lives of the saints', () => {
  it('finds a feast by its title as the day shows it, with every source', () => {
    const s = saint('S. Francisci Xaverii Confessoris');
    expect(s.en).toBe('St. Francis Xavier, Confessor');
    expect(s.roman.lessons.en[0]).toMatch(/^Francis was of noble family/);
    expect(s.roman.lessons.la[0]).toMatch(/^Francíscus/);
    expect(s.roman.short.en).toMatch(/Pamplona/);
    expect(s.martyrology.en).toMatch(/San-Chan/);
  });

  it('keeps the Dominican and Cistercian lessons with the same saint', () => {
    expect(saint('S. Dominici Confessoris Patris Nostri').op.lessons.la.length).toBeGreaterThan(0);
    const bernard = saint('S. Bernardi Abbatis et Ecclesiæ Doctoris');
    expect(bernard.roman).toBeTruthy();
    expect(bernard.cist).toBeTruthy();
  });

  it("adds Butler's life (January to March, July)", () => {
    const a = saint('S. Antonii Abbatis');
    expect(a.butler.title).toBe('St. Antony, Abbot, Patriarch of Monks');
    expect(a.butler.paras.join(' ')).toMatch(/born at Coma/);
    // Butler gives Titus on 4 January, the Breviary on 6 February.
    expect(saint('S. Titi Episcopi et Confessoris').butler.title).toMatch(/^St\. Titus/);
  });

  it('marks the same reading in two Breviaries, not different ones', () => {
    expect(saint('S. Antonii Abbatis').same).toEqual([['roman', 'cist']]);
    expect(saint('S. Francisci Xaverii Confessoris').same).toEqual([['roman', 'op']]);
    // St Bernard: the Cistercian life is its own; the Dominican is the Roman one.
    expect(saint('S. Bernardi Abbatis et Ecclesiæ Doctoris').same).toEqual([['roman', 'op']]);
    expect(saint('S. Dominici Confessoris Patris Nostri').same).toBeUndefined();
  });

  it('takes the Martyrology entry from the day of death when the feast day only announces it', () => {
    expect(saint('S. Hilarii Episcopi Confessoris Ecclesiæ Doctoris').martyrology.en).toMatch(/^At Poitiers/);
  });

  it('leaves out lessons that are a sermon, not a life', () => {
    expect(saint('In Nativitate S. Joannis Baptistæ').roman?.lessons.la).toBeUndefined(); // St Augustine's sermon
  });

  it('matches names spelt differently', () => {
    const has = (a: string, b: string) => enWords(a).every((w) => enWords(b).some((y) => sameWord(w, y)));
    expect(has('Saint Anthony, abbot', 'St. Antony, Abbot')).toBe(true);
    expect(has('Saint Sabas, abbot', 'St. Sabbas, Abbot')).toBe(true);
    expect(has('Saint John Vianney, priest', 'St. Jean-Marie Vianney, Confessor')).toBe(true);
    expect(has('Saint John Almond, priest', 'St. John the Almoner')).toBe(false);
    expect(has('Saint Pius X, pope', 'St. Pius V, Pope')).toBe(false);
  });

  it('splits Butler into lives under each day', () => {
    const lives = parseButler('JANUARY III.\n\nST. GENEVIEVE, OR GENOVEFA, V.\n\nCHIEF PATRONESS OF PARIS.\n\n' + 'HER father\'s name was Severus. '.repeat(10) + '{082}\n\nFootnotes:\n1.  A note.\n');
    expect(lives).toHaveLength(1);
    expect(lives[0].date).toBe('01-03');
    expect(lives[0].heading).toBe('ST. GENEVIEVE, OR GENOVEFA, V. CHIEF PATRONESS OF PARIS.');
    expect(lives[0].paras.join()).not.toMatch(/\{082\}|A note/);
  });

  it('keeps no source markup in the texts', () => {
    for (const f of readdirSync(DIR)) {
      const s = readFileSync(resolve(DIR, f), 'utf8');
      expect(s, f).not.toMatch(/\((sed|deinde) rubrica|"@[A-Z]|\$Per|&teDeum/);
    }
  });
});
