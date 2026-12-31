// The Ambrosian rite and the Use of Sarum (web/js/rites/): Latin and English for every prayer.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module, no types
import { loadAllRites } from '../web/js/rites/index.js';
const RITES = await loadAllRites();

type Text = { la?: string; en?: string };
type Block = { h?: Text; rubric?: Text; prayer?: Text };
type Part = [string, Text, Block[] | (() => Promise<Block[]>)];
type Edition = { id: string; label: string; source: string; parts: Part[] };

const editions = Object.entries(RITES as Record<string, Record<string, Edition[]>>)
  .flatMap(([rite, modes]) => Object.entries(modes).flatMap(([mode, eds]) => eds.map((ed) => ({ name: `${rite} ${mode} ${ed.id}`, ed }))));
// A section heading in a list of parts is ['§', name]. A long book loads each part from web/ambrosian/<id>.json web/sarum/<id>.json or web/slavonic/<id>.json.
const parts = (ed: Edition) => ed.parts.filter(([id]) => id !== '§')
  .map(([id, title, b]) => [id, title, typeof b === 'function' ? JSON.parse(readFileSync(`web/${id.startsWith('sar-') ? 'sarum' : id.startsWith('slv-') ? 'slavonic' : 'ambrosian'}/${id}.json`, 'utf8')) : b] as [string, Text, Block[]]);

describe('other rites', () => {
  it('the Slavonic Mass has its Latin beside every prayer, line for line', () => {
    for (const [id, , blocks] of parts(RITES.slavonic.mass[0])) {
      for (const b of blocks) {
        const x = (b.prayer ?? b.h) as Text & { lat?: string } | undefined;
        if (!x) continue;
        expect(x.lat, `${id}: ${x.la!.slice(0, 40)}`).toBeTruthy();
        expect(x.lat!.split('\n').length, `${id}: ${x.la!.slice(0, 40)}`).toBe(x.la!.split('\n').length);
      }
    }
  });
  it('the Slavonic dictionary of the day view finds the Slavonic of a Latin prayer (web/slavonic/dict.json)', () => {
    // The same key as web/js/slavonic-day.js: letters only, no accents, æ → ae, j → i; length, then the first 40.
    const norm = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\([^)]*\)/g, '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
      .replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/j/g, 'i').replace(/[^a-z]/g, '');
    const key = (s: string) => { const n = norm(s); return `${n.length}:${n.slice(0, 40)}`; };
    const D = JSON.parse(readFileSync('web/slavonic/dict.json', 'utf8')) as Record<string, string>;
    expect(Object.keys(D).length).toBeGreaterThan(1000);
    expect(D[key('Orémus.')]).toBe('Pomolim se.');
    expect(D[key('Excita, quǽsumus, Dómine, poténtiam tuam, et veni: ut ab imminéntibus peccatórum nostrórum perículis, te mereámur protegénte éripi, te liberánte salvári:')]).toMatch(/^Vzbudi, prosim, Gospodi/);
    // The end of a prayer, shortened as in the Missal.
    expect(D['@perdominumnost']).toBe('Gospodem našim.');
    // No Latin left where the Slavonic should be.
    for (const [k, v] of Object.entries(D)) if ((k.split(':')[1] ?? '').length > 30) expect(norm(v), k).not.toBe(k.split(':')[1]);
  });
  it('Ambrosian and Sarum each have a Mass and an Office', () => {
    for (const r of ['ambrosian', 'sarum']) {
      expect(RITES[r].mass.length, r).toBeGreaterThan(0);
      expect(RITES[r].office.length, r).toBeGreaterThan(0);
    }
  });
  it('every edition has a label, a source and parts with Latin and English names', () => {
    for (const { name, ed } of editions) {
      expect(ed.label && ed.source, name).toBeTruthy();
      const ids = parts(ed).map(([id]) => id);
      expect(new Set(ids).size, name).toBe(ids.length);
      for (const [id, title, blocks] of parts(ed)) {
        expect(title.la && title.en, `${name} ${id}`).toBeTruthy();
        expect(blocks.length, `${name} ${id}`).toBeGreaterThan(0);
      }
    }
  });
  it('every prayer and heading in Latin and English, with the same number of lines', () => {
    for (const { name, ed } of editions) {
      for (const [id, , blocks] of parts(ed)) {
        for (const b of blocks) {
          if (b.rubric) expect(b.rubric.en, `${name} ${id}`).toBeTruthy();
          const x = b.prayer ?? b.h;
          if (!x) continue;
          if ((x as { nt?: boolean }).nt && !x.en) { expect(x.la, `${name} ${id}`).toBeTruthy(); continue; } // no English yet (Ambrosian middle way); a part partly translated has en
          expect(x.la && x.en, `${name} ${id}`).toBeTruthy();
          expect(x.la!.split('\n').length, `${name} ${id}: ${x.la!.slice(0, 40)}`).toBe(x.en!.split('\n').length);
          expect(`${x.la} ${x.en}`, `${name} ${id}`).not.toMatch(/undefined|ă/);
        }
      }
    }
  });
  it('the Ambrosian Mass has its own Libera nos (with St Ambrose) and the Sarum Mass its Last Gospel', () => {
    expect(JSON.stringify(RITES.ambrosian.mass[0].parts)).toMatch(/Ambros/);
    expect(JSON.stringify(RITES.sarum.mass[0].parts)).toMatch(/In principio erat verbum/i);
  });
});

describe('the Ambrosian calendar (web/js/rites/ambrosian-day.js)', async () => {
  // @ts-expect-error plain JavaScript module, no types
  const { ambrosianMass } = await import('../web/js/rites/ambrosian-day.js');
  const ids = new Set((RITES.ambrosian.mass[0].parts as Part[]).map(([id]) => id));
  it('chooses the Mass of the season and of the saints', () => {
    expect(ambrosianMass('2026-11-15').id).toBe('adventus-1'); // the Sunday after St Martin
    expect(ambrosianMass('2026-12-20').id).toBe('adventus-6');
    expect(ambrosianMass('2026-12-09').id).toBe('amb-127'); // St Syrus
    expect(ambrosianMass('2027-03-19').id).toBe('amb-156'); // St Joseph, even on a Friday of Lent
    expect(ambrosianMass('2027-03-12').id).toBeNull(); // no Mass on the Fridays of Lent
    expect(ambrosianMass('2027-03-28').id).toBe('amb-63'); // Easter
    expect(ambrosianMass('2027-10-31').id).toBe('amb-108'); // Christ the King
    expect(ambrosianMass('2026-12-27').id).toBe('amb-13'); // St John on a Sunday: the Sunday after Christmas is after the octave
    expect(ambrosianMass('2027-01-03').id).toBe('amb-18'); // the Sunday after Christmas
    expect(ambrosianMass('2027-01-07').id).toBe('amb-21'); // the Christophoria
    expect(ambrosianMass('2027-01-09').id).toBe('amb-21-1'); // a day in the octave of the Epiphany
    // A saint on a Friday of Lent: no Mass, and the note names the saint (2028: St Peter Damian, 7 April).
    expect(ambrosianMass('2028-04-07').id).toBe(null);
    expect(ambrosianMass('2028-04-07').note.join(' ')).toContain('Damiani');
    expect(ambrosianMass('2026-08-14').id).toBe('amb-237-1'); // the vigil of the Assumption on a free Friday
    expect(ambrosianMass('2028-06-28').id).toBe('amb-200'); // the vigil of Ss Peter and Paul
    expect(ambrosianMass('2026-12-17').id).toBe('adventus-5'); // de Exceptato only from week VI this year
    expect(ambrosianMass('2026-12-21').id).toBe('amb-7');
    expect(ambrosianMass('2029-12-17').id).toBe('amb-7'); // Christmas on a Tuesday: week V
  });
  it('names only Masses that are on the site, every day of thirty years', () => {
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2056, 0, 1); t += 864e5) {
      const r = ambrosianMass(new Date(t).toISOString().slice(0, 10));
      if (r.id) expect(ids.has(r.id), r.id).toBe(true);
    }
  });
});

describe('the Ambrosian Vespers of a date (web/js/rites/ambrosian-office.js)', async () => {
  // @ts-expect-error plain JavaScript module, no types
  const { ambrosianVespers } = await import('../web/js/rites/ambrosian-office.js');
  const ids = new Set((RITES.ambrosian.office[0].parts as Part[]).map(([id]) => id));
  const has = (id: string) => ids.has(id);
  it('chooses the Vespers of Advent and Christmas, and the weekday Vespers on other days', () => {
    expect(ambrosianVespers('2026-11-14', has).id).toBe('vesp-adv1-sab'); // the Saturday before the first Sunday
    expect(ambrosianVespers('2026-11-15', has).id).toBe('vesp-adv1-dom');
    expect(ambrosianVespers('2026-11-18', has).id).toBe('vesp-s1118'); // St Romanus (Privil.), his own Vespers, before the Advent feria
    expect(ambrosianVespers('2026-11-10', has).id).toBe('vesp-s1111a'); // First Vespers of St Martin
    expect(ambrosianVespers('2026-11-11', has).id).toBe('vesp-s1111');
    expect(ambrosianVespers('2027-07-21', has).id).toBe('vesp-s0722a'); // St Mary Magdalene, First Vespers
    expect(ambrosianVespers('2027-07-22', has).id).toBe('vesp-s0722'); // her Second Vespers, before St Apollinaris
    expect(ambrosianVespers('2027-07-23', has).id).toBe('vesp-s0723');
    expect(ambrosianVespers('2026-11-18', has).orat).toBe('1118'); // with his own prayers
    expect(ambrosianVespers('2026-12-15', has).id).toBe('vesp-adv5-f2');
    expect(ambrosianVespers('2026-11-21', has).id).toBe('vesp-adv1-f6');
    expect(ambrosianVespers('2026-11-22', has).id).toBe('vesp-adv2-dom');
    expect(ambrosianVespers('2026-12-05', has).id).toBe('vesp-adv3-f6');
    expect(ambrosianVespers('2026-12-10', has).id).toBe('vesp-adv4-f4');
    expect(ambrosianVespers('2026-12-15', has).id).toBe('vesp-adv5-f2');
    expect(ambrosianVespers('2026-12-24', has).id).toBe('vesp-nat1');
    expect(ambrosianVespers('2027-02-03', has).id).toBe('vesp-c-mart2'); // St Blaise: the Common of one Martyr
    expect(ambrosianVespers('2027-10-13', has).id).toBe('vesp-c-mart1'); // no saint today: First Vespers of St Callistus (the 1864 Ordo)
    expect(ambrosianVespers('2027-06-30', has)).toEqual({ id: 'vesp-3', note: [] }); // no saint here: the psalter
    expect(ambrosianVespers('2026-12-18', has).id).toBe('vesp-adv5-f5'); // Christmas 2026 is a Friday: week V as usual
    expect(ambrosianVespers('2026-12-19', has).id).toBe('vesp-adv5-f6'); // de Incarnatione
    expect(ambrosianVespers('2026-12-20', has).id).toBe('vesp-adv6-dom');
    expect(ambrosianVespers('2026-12-21', has).id).toBe('vesp-exc-f1');
    expect(ambrosianVespers('2026-12-23', has).id).toBe('vesp-exc-f3');
    // Christmas 2024 was a Wednesday: de Exceptato in week V, and a proper Monday after Sunday VI.
    expect(ambrosianVespers('2024-12-16', has).id).toBe('vesp-exc-f1');
    expect(ambrosianVespers('2024-12-21', has).id).toBe('vesp-exc-sab');
    expect(ambrosianVespers('2024-12-22', has).id).toBe('vesp-adv6-dom');
    expect(ambrosianVespers('2024-12-23', has).id).toBe('vesp-exc-f1b');
  });
  it('chooses the Vespers of the Christmas season up to the Purification', () => {
    const v = (iso: string) => ambrosianVespers(iso, has).id;
    expect(v('2026-12-25')).toBe('vesp-nat2');
    expect(v('2026-12-26')).toBe('vesp-s1227'); // the eve of St John
    expect(v('2026-12-31')).toBe('vesp-s0101'); // First Vespers of the Circumcision
    expect(v('2027-01-01')).toBe('vesp-s0102a');
    expect(v('2027-01-02')).toBe('vesp-s0102');
    expect(v('2027-01-03')).toBe('vesp-natdom'); // a Sunday
    expect(v('2027-01-04')).toBe('vesp-natfer');
    expect(v('2026-01-31')).toBe('vesp-s0131'); // no First Vespers of St Cyril, who gives way to the Sunday
    expect(v('2027-01-05')).toBe('vesp-s0106a');
    expect(v('2027-01-06')).toBe('vesp-s0106');
    expect(v('2027-01-07')).toBe('vesp-s0107');
    expect(v('2027-01-08')).toBe('vesp-epioct');
    expect(v('2027-01-10')).toBe('vesp-epi1'); // Sunday within the octave
    expect(v('2027-01-12')).toBe('vesp-epi6');
    expect(v('2027-01-13')).toBe('vesp-epioct');
    expect(v('2027-01-17')).toBe('vesp-epi6s'); // Septuagesima 2027 is 24 January: the sixth Sunday comes first
    expect(v('2027-01-24')).toBe('vesp-sept');
    expect(v('2027-02-01')).toBe('vesp-s0202a');
    expect(v('2027-02-02')).toBe('vesp-s0202');
    // 2030: Easter 21 April, Septuagesima 17 February.
    expect(v('2030-01-20')).toBe('vesp-epi2');
    expect(v('2030-01-27')).toBe('vesp-sfam'); // First Vespers of the Holy Family on the evening of Sunday III
    expect(v('2030-01-28')).toBe('vesp-sfam');
    expect(v('2030-02-03')).toBe('vesp-epi4');
    expect(v('2030-02-10')).toBe('vesp-epi6s');
    // 2025: 2 February is Sunday before Septuagesima (16 February): kept on the day.
    expect(v('2025-02-01')).toBe('vesp-s0202a');
  });
  it('chooses the Vespers from Septuagesima to Good Friday', () => {
    const v = (iso: string) => ambrosianVespers(iso, has);
    // 2027: Easter 28 March, Septuagesima 24 January, Lent I 14 February, Palm Sunday 21 March.
    expect(v('2027-01-26').id).toBe('vesp-c-pont1'); // a weekday before Lent: the First Vespers of St John Chrysostom, from the Common
    expect(v('2027-01-31').id).toBe('vesp-sexag');
    expect(v('2027-02-07').id).toBe('vesp-quinq');
    expect(v('2027-02-13').id).toBe('vesp-sab-quadr');
    expect(v('2027-02-14').id).toBe('vesp-q1-dom');
    expect(v('2027-02-17').id).toBe('vesp-q1-f3');
    expect(v('2027-02-27').id).toBe('vesp-q2-sab');
    expect(v('2027-03-12').id).toBe('vesp-q4-f5');
    expect(v('2027-03-20').id).toBe('vesp-q5-sab');
    expect(v('2027-03-21').id).toBe('vesp-hs-dom');
    expect(v('2027-03-25').id).toBe('vesp-hs-f4'); // the Annunciation is moved after Easter
    expect(v('2027-03-26').id).toBe('vesp-hs-f5');
    expect(v('2027-03-27').id).toBe('vesp-pasch1'); // Holy Saturday: First Vespers of Easter
    // 2026: Easter 5 April; 25 March is a Wednesday, with First Vespers on Tuesday.
    expect(v('2026-03-23').id).toBe('vesp-q5-f1');
    expect(v('2026-03-24').id).toBe('vesp-s0325');
    expect(v('2026-03-25').id).toBe('vesp-s0325');
    expect(v('2026-03-26').id).toBe('vesp-q5-f4');
    // 2012: 25 March is the fifth Sunday of Lent: the feast is on Monday, and Sunday keeps its Vespers.
    expect(v('2012-03-25').id).toBe('vesp-q5-dom');
    expect(v('2012-03-25').note[0]).toMatch(/Annunciation/);
    expect(v('2012-03-26').id).toBe('vesp-s0325');
  });
  it('chooses the Vespers from Easter to Advent', () => {
    const v = (iso: string) => ambrosianVespers(iso, has).id;
    // 2027: Easter 28 March, Ascension 6 May, Pentecost 16 May, Corpus Christi 27 May.
    expect(v('2027-03-28')).toBe('vesp-pasch2');
    expect(v('2027-03-31')).toBe('vesp-pasch-f3');
    expect(v('2027-04-03')).toBe('vesp-pasch-sab');
    expect(v('2027-04-04')).toBe('vesp-albis');
    expect(v('2027-04-05')).toBe('vesp-s0325'); // the Annunciation, moved after Low Sunday
    expect(v('2027-04-07')).toBe('vesp-c-pont2'); // St Peter Damian (Sol. majus) keeps his Second Vespers over St Frances (Sol.)
    expect(v('2027-04-11')).toBe('vesp-pa2-dom');
    expect(v('2027-04-21')).toBe('vesp-pa1-f3'); // the weekdays repeat the first week
    expect(v('2027-05-02')).toBe('vesp-pa5-dom'); // a Sunday evening keeps its Vespers before the Holy Cross
    expect(v('2027-05-03')).toBe('vesp-s0503-2');
    expect(v('2027-05-05')).toBe('vesp-asc1');
    expect(v('2027-05-06')).toBe('vesp-asc2');
    expect(v('2027-05-09')).toBe('vesp-asc-dom');
    expect(v('2027-05-10')).toBe('vesp-lit1');
    expect(v('2027-05-12')).toBe('vesp-lit3');
    expect(v('2027-05-15')).toBe('vesp-pent1');
    expect(v('2027-05-16')).toBe('vesp-pent2');
    expect(v('2027-05-19')).toBe('vesp-pent-f1');
    expect(v('2027-05-20')).toBe('vesp-pent-f2');
    expect(v('2027-05-22')).toBe('vesp-pent-sab');
    expect(v('2027-05-23')).toBe('vesp-trin');
    expect(v('2027-05-26')).toBe('vesp-corp1');
    expect(v('2027-05-28')).toBe('vesp-corp2');
    expect(v('2027-05-30')).toBe('vesp-pp2');
    expect(v('2027-06-03')).toBe('vesp-cor1');
    expect(v('2027-06-04')).toBe('vesp-cor2');
    expect(v('2027-06-08')).toBe('vesp-c-martn1'); // a weekday after Pentecost: First Vespers of SS Primus and Felician (the 1864 Ordo)
    expect(v('2027-08-29')).toBe('vesp-pp15');
    expect(v('2027-09-05')).toBe('vesp-dec1');
    expect(v('2027-09-13')).toBe('vesp-s0914');
    expect(v('2027-10-03')).toBe('vesp-oct1');
    expect(v('2027-10-16')).toBe('vesp-ded1');
    expect(v('2027-10-17')).toBe('vesp-ded2');
    expect(v('2027-10-24')).toBe('vesp-pded1');
    expect(v('2027-10-30')).toBe('vesp-rex1');
    expect(v('2027-10-31')).toBe('vesp-rex2');
    expect(v('2027-11-07')).toBe('vesp-pded3');
    expect(v('2027-11-13')).toBe('vesp-adv1-sab');
  });
  it('names only Vespers that are on the site, every day of thirty years', () => {
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2056, 0, 1); t += 864e5) {
      const r = ambrosianVespers(new Date(t).toISOString().slice(0, 10), has);
      expect(ids.has(r.id), r.id).toBe(true);
    }
  });
});

describe('the Ambrosian Full Mass (web/js/rites/ambrosian-full.js)', async () => {
  // @ts-expect-error plain JavaScript module, no types
  const { fullMass, kindOf } = await import('../web/js/rites/ambrosian-full.js');
  // @ts-expect-error plain JavaScript module, no types
  const { ORDINARIUM } = await import('../web/js/rites/ambrosian.js');
  type B = { h?: { la: string }; prayer?: { la: string }; slot?: string };
  const parts = RITES.ambrosian.mass[0].parts as Part[];
  const heads = (list: B[]) => list.filter((b) => b.h).map((b) => b.h!.la);
  it('knows the places of the Proper', () => {
    expect(kindOf('Ingressa')).toBe('ingressa');
    expect(kindOf('Léctio sancti Evangélii secundum Matthæum (c. 24)')).toBe('evangelium');
    expect(kindOf('Lectio Isaiæ Prophetæ (c. 51)')).toBe('lectio');
    expect(kindOf('Antiphona post Evangelium')).toBe('postev');
    expect(kindOf('Oratio post Communionem')).toBe('transitorium');
    expect(kindOf('Hallelujah')).toBe('epistola');
  });
  it('puts the day\'s parts in the Ordinary, in order, and keeps the whole of both', () => {
    const proper = parts.find(([id]) => id === 'adventus-1')![2] as B[];
    const full = fullMass(ORDINARIUM, proper) as B[];
    const h = heads(full);
    const at = (x: string) => (h.includes(x) ? h.indexOf(x) : h.findIndex((y) => y.startsWith(x)));
    expect(at('Ad gradus altaris')).toBe(0);
    for (const [a, b] of [['Ingressa et Gloria', 'Ingressa'], ['Ingressa', 'Oratio super populum'], ['Oratio super populum', 'Lectio Isai'],
      ['Psalmellus', 'Epistola'], ['Epistola', 'Léctio sancti Evang'], ['Antiphona post', 'Oratio super sindonem'],
      ['Oratio super sindonem', 'Offertorium'], ['Symbolum', 'Oratio super oblatam'], ['Canon', 'Confractorium'], ['Transitorium', 'Conclusio']])
      expect(at(a), `${a} before ${b}`).toBeLessThan(at(b));
    // Every prayer of the Proper is there, and the common Preface gives way to the proper one.
    const text = full.map((b) => b.prayer?.la ?? '');
    for (const b of proper) if (b.prayer) expect(text).toContain(b.prayer.la);
    expect(text.some((x) => x.startsWith('Vere quia dignum') && x.includes('* per Christum'))).toBe(false);
    expect(text.some((x) => x.startsWith('Te ígitur'))).toBe(true);
    expect(full.some((b) => b.slot)).toBe(false);
  });
  it('makes a Full Mass of every Proper without losing a block', () => {
    for (const [id, , body] of parts) {
      if (typeof body !== 'object' || ['ordinarium', 'kalendarium', 'rubricae'].includes(id)) continue;
      const full = fullMass(ORDINARIUM, body) as B[];
      const text = full.map((b) => b.prayer?.la);
      for (const b of body as B[]) if (b.prayer) expect(text, id).toContain(b.prayer.la);
    }
  });
});

describe('the Sarum calendar (web/js/rites/sarum-day.js)', async () => {
  // @ts-expect-error plain JavaScript module, no types
  const { sarumMass } = await import('../web/js/rites/sarum-day.js');
  const ids = new Set((RITES.sarum.mass[0].parts as Part[]).map(([id]) => id));
  it('chooses the Mass of the season and of the saints', () => {
    expect(sarumMass('2026-11-29').id).toBe('adventus-1'); // the Sunday nearest St Andrew
    expect(sarumMass('2026-12-16').id).toBe('sar-9'); // Ember Wednesday, after St Lucy
    expect(sarumMass('2027-03-28').id).toBe('sar-88'); // Easter
    expect(sarumMass('2027-06-22').id).toBe('sar-224'); // St Alban
    expect(sarumMass('2027-05-30').id).toBe('sar-119'); // the first Sunday after Trinity
  });
  it('follows the rubrics for Sundays, Lent and Easter', () => {
    expect(sarumMass('2027-04-05').id).toBe('sar-193'); // the Annunciation, Maundy Thursday → after the octave of Easter
    expect(sarumMass('2027-04-06').id).toBe('sar-195'); // St Ambrose, from Low Sunday
    expect(sarumMass('2027-04-03').id).toBe('sar-94'); // St Richard on Holy Saturday: nothing
    expect(sarumMass('2027-03-01').id).toBe('sar-184'); // St David, nine lessons, on a weekday of Lent
    expect(sarumMass('2027-03-17').id).not.toBe('sar-188'); // St Patrick, three lessons, in Lent: nothing
    expect(sarumMass('2026-12-06').id).toBe('adventus-2'); // St Nicholas on a Sunday of Advent …
    expect(sarumMass('2026-12-07').id).toBe('sar-158'); // … is kept on the Monday
    expect(sarumMass('2027-06-20').id).toBe('sar-223'); // a feast of nine lessons takes a Sunday after Trinity
    expect(sarumMass('2026-11-08').id).not.toBe('sar-309'); // one of three lessons does not
    expect(sarumMass('2027-03-18').id).not.toBe('sar-190'); // St Edward (nine lessons) in Passion week: nothing
    expect(sarumMass('2027-11-21').id).toBe('sar-148'); // the Sunday before Advent: Excita
    expect(sarumMass('2018-05-29').note[0]).toMatch(/moved from 26 May/); // Whitsun week: to the Tuesday after Trinity
    expect(sarumMass('2026-11-29').note[0]).toMatch(/chapter house/); // a vigil on a Sunday
    expect(sarumMass('2016-08-21').id).toBe('sar-259'); // 26 Sundays: one Sunday Mass put off in the Assumption octave
    expect(sarumMass('2016-11-13').id).toBe('sar-147');
    expect(sarumMass('2027-01-23').id).toBe('sar-342'); // a Saturday: the service of Our Lady (before the Purification)
    expect(sarumMass('2027-07-10').id).toBe('sar-350'); // with a memory of a feast of three lessons
    expect(sarumMass('2027-06-26').id).toBe('sar-226'); // SS John and Paul prevent it
    expect(sarumMass('2026-04-20').id).toBe('sar-350'); // St Mark on the Saturday: to the Monday of that week
    expect(sarumMass('2026-12-05').id).toBe('sar-340'); // Advent: "Rorate"
    expect(sarumMass('2026-12-19').id).toBe('sar-11'); // not in the third week of Advent
    expect(sarumMass('2026-02-17').id).toBe('sar-350'); // the Tuesday after Quinquagesima
    expect(sarumMass('2026-05-16').id).toBe('sar-106'); // not on the Saturday in the octave of the Ascension
    expect(sarumMass('2029-09-16').note[0]).toMatch(/historia/); // St Edith on the Sunday "Peto Domine" begins
    expect(sarumMass('2029-09-17').id).toBe('sar-275');
    expect(sarumMass('2026-09-14').id).toBe('sar-274'); // the Holy Cross (a double) keeps it
    expect(sarumMass('2026-12-30').id).toBe('sar-22'); // the sixth day after Christmas
    expect(sarumMass('2027-01-02').id).toBe('sar-19'); // the octave day of St Stephen
    expect(sarumMass('2027-08-15').note[1]).toMatch(/put off/); // the Assumption on a Sunday puts off one Sunday Mass
    expect(sarumMass('2027-08-22').id).toBe('sar-262'); // its octave day
  });
  it('names only Masses that are on the site, every day of thirty years', () => {
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2056, 0, 1); t += 864e5) {
      const r = sarumMass(new Date(t).toISOString().slice(0, 10));
      expect(ids.has(r.id), `${new Date(t).toISOString().slice(0, 10)} ${r.id}`).toBe(true);
    }
  });
});

describe('the season’s own parts of Terce, Sext and None (web/ambrosian/hor-temp.json)', async () => {
  // @ts-expect-error plain JavaScript module, no types
  const { ambrosianHoursSet } = await import('../web/js/rites/ambrosian-day.js');
  const sets = JSON.parse(readFileSync('web/ambrosian/hor-temp.json', 'utf8')) as Record<string, Record<string, unknown>>;
  it('chooses the set by the date', () => {
    expect(ambrosianHoursSet('2026-11-15')).toBe('adv1');
    expect(ambrosianHoursSet('2026-11-18')).toBe('adv1'); // a feria keeps the Sunday's
    expect(ambrosianHoursSet('2026-12-20')).toBe('adv6');
    expect(ambrosianHoursSet('2026-12-24')).toBe('natv'); // the Vigil: its own prayers
    expect(ambrosianHoursSet('2027-01-08')).toBe('epi'); // within the octave
    expect(ambrosianHoursSet('2027-01-10')).toBeNull(); // the Sunday within it
    expect(ambrosianHoursSet('2027-02-19')).toBe('lentfri');
    expect(ambrosianHoursSet('2027-03-19')).toBe('lentfri5');
    expect(ambrosianHoursSet('2027-03-12')).toBe('lentfri'); // week IV: as week I
    expect(ambrosianHoursSet('2027-02-26')).toBe('lentfri2');
    expect(sets.lentfri3.litania).toBeTruthy();
    expect(ambrosianHoursSet('2027-03-22')).toBe('hebd2');
    expect(ambrosianHoursSet('2027-03-24')).toBe('hebd4');
    expect(ambrosianHoursSet('2027-03-25')).toBe('hebd5');
    expect(ambrosianHoursSet('2027-03-26')).toBe('parasc');
    expect(ambrosianHoursSet('2027-03-27')).toBe('sabb');
    expect(ambrosianHoursSet('2027-05-22')).toBe('pent');
    expect(ambrosianHoursSet('2026-12-25')).toBe('nat');
    expect(ambrosianHoursSet('2027-01-05')).toBe('nat');
    expect(ambrosianHoursSet('2027-01-06')).toBe('epi');
    expect(ambrosianHoursSet('2027-01-07')).toBe('christoph');
    expect(ambrosianHoursSet('2027-01-17')).toBe('jesu');
    expect(ambrosianHoursSet('2027-03-28')).toBe('pasch');
    expect(ambrosianHoursSet('2027-05-06')).toBe('asc');
    expect(ambrosianHoursSet('2027-05-10')).toBe('rog1'); // the Rogation days: only the Litanies after Terce
    expect(sets.rog1.litania).toBeTruthy();
    expect(sets.rog1.tertia).toBeUndefined();
    expect(ambrosianHoursSet('2026-12-21')).toBe('exc2'); // Monday "de Exceptato", week VI
    expect(ambrosianHoursSet('2029-12-19')).toBe('exc4v'); // Christmas on a Tuesday: week V
    expect(ambrosianHoursSet('2026-12-24')).toBe('natv');
    expect(sets.exc3.litania).toBeTruthy();
    expect(ambrosianHoursSet('2027-05-16')).toBe('pent');
    expect(ambrosianHoursSet('2027-05-27')).toBe('corp');
    expect(ambrosianHoursSet('2027-06-04')).toBe('cor');
    expect(ambrosianHoursSet('2027-10-17')).toBe('ded');
    expect(ambrosianHoursSet('2027-03-03')).toBeNull(); // Lent: the psalter's parts
  });
  it('has Terce, Sext and None for every set the dates choose', () => {
    for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2028, 0, 1); t += 864e5) {
      const k = ambrosianHoursSet(new Date(t).toISOString().slice(0, 10));
      if (k && !k.startsWith('rog')) for (const h of ['tertia', 'sexta', 'nona']) expect(sets[k]?.[h] ?? (sets[k]?.pr as Record<string, unknown> | undefined)?.[h], `${k} ${h}`).toBeTruthy();
    }
  });
});
