import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lifeKey } from '../web/js/lifekey.js';

const DIR = resolve(import.meta.dirname, '../web/lives');
const read = (f: string) => JSON.parse(readFileSync(resolve(DIR, f), 'utf8'));
const index: Record<string, Record<string, string>> = read('index.json');
const life = (folder: string, title: string) => read(`${index[folder][lifeKey(title)]}.json`);

describe('lives of the saints', () => {
  it('finds a feast by its title as the day shows it', () => {
    const l = life('Sancti', 'S. Francisci Xaverii Confessoris');
    expect(l.title.en).toBe('St. Francis Xavier, Confessor');
    expect(l.lessons.en[0]).toMatch(/^Francis was of noble family/);
    expect(l.lessons.la[0]).toMatch(/^Francíscus/);
    expect(l.short.en).toMatch(/Pamplona/);
    expect(l.martyrology.en).toMatch(/San-Chan/);
  });

  it('takes the Martyrology entry from the day of death when the feast day only announces it', () => {
    expect(life('Sancti', 'S. Hilarii Episcopi Confessoris Ecclesiæ Doctoris').martyrology.en).toMatch(/^At Poitiers/);
  });

  it('gives a commemorated saint without lessons the Martyrology entry', () => {
    const l = life('Sancti', 'S. Sabbæ Abbatis');
    expect(l.lessons.la).toBeUndefined();
    expect(l.martyrology.en).toMatch(/holy Saba, Abbot/);
  });

  it('leaves out lessons that are a sermon, not a life', () => {
    expect(index.Sancti[lifeKey('In Nativitate S. Joannis Baptistæ')]).toBeUndefined(); // St Augustine's sermon
  });

  it('has the Dominican, Monastic and Cistercian saints', () => {
    for (const f of ['SanctiOP', 'SanctiM', 'SanctiCist']) expect(Object.keys(index[f]).length).toBeGreaterThan(80);
    expect(life('SanctiOP', 'S. Dominici Confessoris Patris Nostri').lessons.la?.length).toBeGreaterThan(0);
  });

  it('keeps no source markup in the texts', () => {
    for (const f of readdirSync(DIR)) {
      const s = readFileSync(resolve(DIR, f), 'utf8');
      expect(s, f).not.toMatch(/\((sed|deinde) rubrica|"@[A-Z]|\$Per|&teDeum/);
    }
  });
});
