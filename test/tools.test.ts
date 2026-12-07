// The computus and the rules of the day (web/js/computus.js, web/js/rules.js).
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JavaScript module of the viewer
import { computus } from '../web/js/computus.js';
// @ts-expect-error plain JavaScript module of the viewer
import { rulesOfDay } from '../web/js/rules.js';
import { cumSanctissima, newSaints, PROTECTED } from '../web/js/cumsanctissima.js';
import { classify } from '../scripts/martyrology-masses.ts';

describe('computus', () => {
  it('gives the Martyrology’s figures (2026, as the printed Ordo)', () => {
    expect(computus(2026)).toEqual({ dominical: 'D', golden: 13, epact: 'xi', martyrology: 'l', paschalFullMoon: '2026-04-02', solarCycle: 19, indiction: 4 });
  });
  it('gives two dominical letters in a leap year', () => {
    expect(computus(2024).dominical).toBe('GF');
    expect(computus(2028).dominical).toBe('BA');
  });
});

describe('rules of the day (1962)', () => {
  it('on Rogation days points to the Litany of the Saints (Easter 2027: 28 March; Rogation Monday 3 May)', () => {
    const n = rulesOfDay('2027-05-03', 'IV. classis', '1962').notices.find((x: any) => x.appendix);
    expect(n?.appendix).toBe('litaniae');
    expect(rulesOfDay('2027-05-06', 'I. classis', '1962').notices.some((x: any) => x.appendix)).toBe(false);
  });
  it('closes the marriage season the evening before Advent, and warns of no funeral Mass on Sunday', () => {
    const r = rulesOfDay('2026-11-28', 'IV. classis', '1962');
    expect(r.notices).toHaveLength(2);
    expect(r.masses.find((m: any) => m.name === 'Funeral Mass').ok).toBe(true);
  });
  it('forbids the funeral Mass on a I class Sunday; in Advent the nuptial blessing needs the bishop (can. 1108)', () => {
    const sun = rulesOfDay('2026-11-29', 'I. classis', '1962');
    expect(sun.masses.find((m: any) => m.name === 'Funeral Mass').ok).toBe(false);
    expect(rulesOfDay('2026-12-03', 'III. classis', '1962').masses.find((m: any) => m.name === 'Nuptial Mass').ok).toBe('check');
  });
  it('forbids the funeral Mass on all the days of nos. 1–6 of the Table (n. 406 a)', () => {
    const fun = (d: string) => rulesOfDay(d, 'I. classis', '1962').masses.find((m: any) => m.name === 'Funeral Mass').ok;
    // Christmas Eve, Trinity Sunday, the Sacred Heart, Christ the King (2026)
    for (const d of ['2026-12-24', '2026-05-31', '2026-06-12', '2026-10-25']) expect(fun(d)).toBe(false);
    // All Souls (no. 8): the funeral Mass is allowed (n. 408); on a Sunday, All Souls is on Monday (n. 443 b)
    expect(fun('2025-11-03')).toBe(true);
    expect(rulesOfDay('2025-11-03', 'I. classis', '1962').votive.n).toBe('328, 332');
  });
  it('allows the daily Mass for the dead only on IV class ferias outside Christmastide (n. 423)', () => {
    const daily = (d: string) => rulesOfDay(d, 'IV. classis', '1962', 'Feria').masses.find((m: any) => m.name === 'Daily Mass for the dead').ok;
    expect(daily('2027-01-07')).toBe(false);
    expect(daily('2026-01-20')).toBe(true);
  });
  it('allows anniversary Masses on III and IV class days only (n. 416)', () => {
    const ann = (rank: string) => rulesOfDay('2026-12-18', rank, '1962').masses.find((m: any) => m.name.startsWith('Anniversary')).ok;
    expect(ann('II. classis')).toBe(false);
    expect(ann('III. classis')).toBe(true);
  });
  it('is only for the 1962 version', () => expect(rulesOfDay('2026-11-28', 'Simplex', '1954')).toBeNull());
});

describe('rules of the day: ferias', () => {
  it('knows a IV class feria by its title', () => {
    const daily = (title: string) => rulesOfDay('2026-10-22', 'IV. classis', '1962', title).masses.find((m: any) => m.name === 'Daily Mass for the dead').ok;
    expect(daily('Feria Quinta infra Hebdomadam XXI post Octavam Pentecostes IV. Octobris')).toBe(true);
    expect(daily('Sanctæ Mariæ Sabbato')).toBe(false);
  });
});

describe('Masses of saints (Cum sanctissima)', () => {
  const day = (date: string, title: string, rank: string, commemorations: string[] = []) => cumSanctissima(date, { title, rank, commemorations }, '1962');
  it('allows them on IV class days and on III class feasts not among the 70', () => {
    expect(day('2026-10-22', 'Feria Quinta infra Hebdomadam XXI post Octavam Pentecostes', 'IV. classis').ok).toBe(true);
    expect(day('2026-01-15', 'S. Pauli Primi Eremitæ et Confessoris', 'III. classis').ok).toBe(true);
    expect(day('2026-08-09', 'In Vigilia S. Laurentii', 'III. classis').ok).toBe(true);
  });
  it('refuses them on the 70 feasts and I and II class days; III class ferias: not certain', () => {
    expect(day('2026-01-17', 'S. Antonii Abbatis', 'III. classis').impeded).toBe(true);
    expect(day('2026-12-09', 'Feria IV infra Hebdomadam II Adventus', 'III. classis').ok).toBe('check');
    expect(day('2026-08-14', 'In Vigilia Assumptionis B.M.V.', 'II. classis').ok).toBe(false);
    expect(day('2026-06-29', 'SS. Apostolorum Petri et Pauli', 'I. classis').ok).toBe(false);
  });
  it('lets one of the 70 feasts be kept on a Lenten feria (n. 8)', () => {
    const r = day('2026-03-07', 'Sabbato infra Hebdomadam II in Quadragesima', 'III. classis', ['S. Thomæ de Aquino']);
    expect(r.ok).toBe(false);
    expect(r.lentFeast).toMatch(/Thomae de Aquino/);
  });
  it('has the 70 feasts of the annex', () => expect(Object.keys(PROTECTED)).toHaveLength(70));
  it('knows the saints canonized after 1960 of the day', () => expect(newSaints('2026-10-22')[0].common).toBe('pope'));
  it('is only for the 1962 version', () => expect(cumSanctissima('2026-10-22', { title: 'x', rank: 'Simplex' }, '1954')).toBeNull());
});

describe('the Common of a saint of the Martyrology (2004)', () => {
  it('reads it from the title of the entry', () => {
    expect(classify('Saints Agape and Chionia, virgins and martyrs')).toBe('mm');
    expect(classify('Saint Agnes, virgin and martyr at Rome')).toBe('vm');
    expect(classify('Saint Celsus, bishop of Armagh')).toBe('cb');
    expect(classify('Saint Maximilian Kolbe, Conventual Franciscan priest, martyr at Auschwitz')).toBe('m');
    expect(classify('Saint John Paul II, pope')).toBe('pope');
    expect(classify('Saint Stephen, protomartyr')).toBe('m');
    expect(classify('Saint Monica, widow')).toBe('w');
    expect(classify('Saint Helena, mother of Emperor Constantine')).toBe('w');
    expect(classify('Saint Josephine Bakhita, Canossian virgin')).toBe('v');
    expect(classify('Saint Prisca, martyr at Rome')).toBe('?');
    expect(classify('Saint Luca, abbot')).toBe('a');
    expect(classify('Saint Thomas Aquinas, Dominican priest and doctor of the Church')).toBe('d');
    expect(classify('Saints Simon and Jude, apostles')).toBe('apr');
    expect(classify('Saint Isaiah, prophet')).toBeNull();
  });
});
