import { describe, it, expect } from 'vitest';
// @ts-ignore
import { SARUM_VESPERS } from '../web/js/rites/sarum-vespers.js';
// @ts-ignore
import { SARUM_HOURS } from '../web/js/rites/sarum-hours.js';
// @ts-ignore
import { SARUM_MATINS } from '../web/js/rites/sarum-matins.js';
// @ts-ignore
import { SARUM_SUNDAYS, SARUM_O } from '../web/js/rites/sarum-sundays.js';
// @ts-ignore
import { SARUM_TEMPO, SARUM_SANCT } from '../web/js/rites/sarum-tempo.js';
import { readFileSync } from 'node:fs';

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
  it('has Lauds of the seven days and the Little Hours, Latin and English line for line', () => {
    expect(SARUM_HOURS.map(([id]: [string]) => id)).toEqual(['laudes-dominica', 'laudes-feria2', 'laudes-feria3', 'laudes-feria4', 'laudes-feria5', 'laudes-feria6', 'laudes-sabbato', 'prima-dominica', 'prima-feria', 'tertia', 'sexta', 'nona', 'memoriae']);
    for (const [id, , blocks] of SARUM_HOURS) {
      if (id !== 'memoriae') expect(blocks.some((b: any) => b.h?.la === 'Hymnus'), id).toBe(true);
      for (const b of blocks.filter((x: any) => x.prayer)) {
        expect(b.prayer.la.split('\n').length, id + ' ' + b.prayer.la.slice(0, 30)).toBe(b.prayer.en.split('\n').length);
        expect(b.prayer.la + b.prayer.en, id).not.toMatch(/\*|::|\(\d+[a-z]?\)/);
      }
    }
    // Lauds: five psalm groups (Ps 62 with 66, 148 with 149 and 150) and the Benedictus.
    const lauds = SARUM_HOURS[1][2].filter((b: any) => b.h).map((b: any) => b.h.la);
    expect(lauds.filter((h: string) => /^(Psalmus|Canticum)/.test(h)).length).toBe(9);
  });
  it('has the Sunday antiphons, with no misread letters left', () => {
    const [, , blocks] = SARUM_SUNDAYS;
    const heads = blocks.filter((b: any) => b.h && /^Dominica/.test(b.h.la)).length;
    expect(heads).toBe(49);
    const ants = blocks.filter((b: any) => b.prayer);
    expect(ants.length).toBeGreaterThan(110);
    for (const b of ants) {
      expect(b.prayer.la, b.prayer.la).toMatch(/^Ant\. [A-ZÆ]/);
      expect(b.prayer.la + b.prayer.en).not.toMatch(/[|\\{}\[\]¬£■]|\s[,;:]/);
    }
  });
  it('has the nine O antiphons of Advent and O Thoma', () => {
    const ants = SARUM_O[2].filter((b: any) => b.prayer && b.prayer.la.startsWith('Ant. O '));
    expect(ants.length).toBe(9);
    expect(ants[0].prayer.la).toMatch(/^Ant\. O Sapientia/);
    expect(ants[8].prayer.la).toMatch(/^Ant\. O Thoma/);
  });
});

describe('Sarum Matins of the week', () => {
  it('has Sunday with three nocturns and the Te Deum, and six weekdays of twelve psalms, all in English', () => {
    expect(SARUM_MATINS.map(([id]: [string]) => id)).toEqual(['matutinae-dominica', 'matutinae-feria2', 'matutinae-feria3', 'matutinae-feria4', 'matutinae-feria5', 'matutinae-feria6', 'matutinae-sabbato']);
    for (const [id, , blocks] of SARUM_MATINS) {
      const heads = blocks.filter((b: any) => b.h).map((b: any) => b.h.la);
      const ps = heads.filter((h: string) => h.startsWith('Psalmus') && h !== 'Psalmus xciiij.').length;
      expect(ps, id).toBe(id === 'matutinae-dominica' ? 18 : 12);
      expect(heads, id).toContain('Invitatorium.');
      expect(heads, id).toContain('Hymnus.');
      if (id === 'matutinae-dominica') expect(heads).toContain('Canticum Ambrosii et Augustini.');
      expect(heads.filter((h: string) => h.startsWith('Lectio')).length, id).toBe(id === 'matutinae-dominica' ? 9 : 3);
      expect(blocks.filter((b: any) => b.prayer && b.prayer.la.startsWith('℟. ')).length, id).toBe(id === 'matutinae-dominica' ? 9 : 3);
      for (const b of blocks.filter((b: any) => b.prayer)) {
        expect(b.prayer.en, id).toBeTruthy();
        expect(b.prayer.la.split('\n').length, id + ': ' + b.prayer.la.slice(0, 30)).toBe(b.prayer.en.split('\n').length);
        expect(b.prayer.en, id).not.toMatch(/\/:|\s[*+^=_~]\s/);
      }
    }
  });
});

describe('Sarum Matins lessons of the Proper of the Season', () => {
  it('has the ten seasons, each with offices, lessons and English for many of them', () => {
    const seasons = ['adventus', 'nativitas', 'epiphania', 'septuagesima', 'quadragesima',
      'hebdomada-sancta', 'pascha', 'ascensio', 'historiae', 'dedicatio'];
    expect(SARUM_TEMPO.map(([id]: [string]) => id)).toEqual([...seasons.map((k) => `sar-mat-${k}`), ...seasons.map((k) => `sar-lv-${k}`)]);
    let lessons = 0, english = 0;
    for (const [id] of SARUM_TEMPO.filter(([id]: [string]) => id.startsWith('sar-mat-'))) {
      const body = JSON.parse(readFileSync(`web/sarum/${id}.json`, 'utf8'));
      const heads = body.filter((b: any) => b.h);
      expect(heads.length, id).toBeGreaterThan(3);
      for (const h of heads) expect(h.h.en, id).toBeTruthy();
      body.forEach((b: any, i: number) => {
        if (!b.h?.la?.startsWith('Lectio')) return;
        lessons++;
        const p = body[i + 1].prayer;
        expect(p.la, id).toMatch(/Tu autem, Domine, miserere nostri\.\n℟\. Deo gratias\.$/);
        if (p.en) english++;
      });
    }
    expect(lessons).toBeGreaterThan(1000);
    expect(english).toBeGreaterThan(500);
  });
});

describe('Sarum Lauds and Vespers propers of the Proper of the Season', () => {
  it('has sections in every season, with Latin and English of the same length', () => {
    let prayers = 0;
    for (const [id] of SARUM_TEMPO.filter(([id]: [string]) => id.startsWith('sar-lv-'))) {
      const body = JSON.parse(readFileSync(`web/sarum/${id}.json`, 'utf8'));
      expect(body.filter((b: any) => b.h).length, id).toBeGreaterThan(1);
      for (const b of body) {
        if (!b.prayer) continue;
        prayers++;
        expect(b.prayer.en, id).toBeTruthy();
        expect(b.prayer.la.split('\n').length, id).toBe(b.prayer.en.split('\n').length);
      }
    }
    expect(prayers).toBeGreaterThan(600);
  });
});

describe('Sarum collects of the saints', () => {
  it('has about two hundred collects, each under a saint, with English', () => {
    const so = ['12', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'].map((m) => `sar-so-${m}`);
    expect(SARUM_SANCT.map(([id]: [string]) => id)).toEqual([...so, 'sar-sanct-lessons', 'sar-sanct-collects']);
    // the full Office of the saints, month by month: hours, and every text in Latin (English where given, same lines)
    let texts = 0;
    for (const id of so) {
      const b = JSON.parse(readFileSync(`web/sarum/${id}.json`, 'utf8'));
      expect(b.some((x: any) => /Vesper|Matins/.test(x.h?.en ?? ''))).toBe(true);
      for (const x of b.filter((y: any) => y.prayer)) {
        texts++;
        expect(x.prayer.la.length).toBeGreaterThan(3);
        if (!x.prayer.nt) expect(x.prayer.en.split('\n').length).toBe(x.prayer.la.split('\n').length);
      }
    }
    expect(texts).toBeGreaterThan(2500);
    const les = JSON.parse(readFileSync('web/sarum/sar-sanct-lessons.json', 'utf8'));
    expect(les.filter((b: any) => b.prayer).length).toBeGreaterThan(900);
    const body = JSON.parse(readFileSync('web/sarum/sar-sanct-collects.json', 'utf8'));
    const pr = body.filter((b: any) => b.prayer);
    expect(pr.length).toBeGreaterThan(190);
    expect(body.filter((b: any) => b.h).length).toBe(pr.length);
    for (const b of pr) {
      expect(b.prayer.la).toMatch(/^Oratio\. .*(Per|Qui)\b/);
      expect(b.prayer.en).toMatch(/^Collect\. ./);
    }
  });
});
