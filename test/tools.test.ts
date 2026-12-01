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
  it('closes the marriage season the evening before Advent, and warns of no funeral Mass on Sunday', () => {
    const r = rulesOfDay('2026-11-28', 'IV. classis', '1962');
    expect(r.notices).toHaveLength(2);
    expect(r.masses.find((m: any) => m.name === 'Funeral Mass').ok).toBe(true);
  });
  it('forbids the funeral Mass on a I class Sunday and the nuptial Mass in Advent', () => {
    const sun = rulesOfDay('2026-11-29', 'I. classis', '1962');
    expect(sun.masses.find((m: any) => m.name === 'Funeral Mass').ok).toBe(false);
    expect(rulesOfDay('2026-12-03', 'III. classis', '1962').masses.find((m: any) => m.name === 'Nuptial Mass').ok).toBe(false);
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
  it('refuses them on the 70 feasts, III class ferias, and I and II class days', () => {
    expect(day('2026-01-17', 'S. Antonii Abbatis', 'III. classis').impeded).toBe(true);
    expect(day('2026-12-09', 'Feria IV infra Hebdomadam II Adventus', 'III. classis').ok).toBe(false);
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

describe('the Common of a saint of the Martyrology', () => {
  it('reads it from the entry', () => {
    expect(classify('Anágniæ sanctæ Secundínæ, Vírginis et Mártyris; quæ sub Décio Imperatóre passa est.')).toBe('vm');
    expect(classify('Arvérnis, in Gállia, sancti Boníti, Epíscopi et Confessóris.')).toBe('cb');
    expect(classify('Arétii, in Túscia, sanctórum Mártyrum Pergentíni et Laurentíni fratrum, qui gládio cæsi sunt.')).toBe('mm');
    expect(classify('Romæ sancti Telésphori, Papæ et Mártyris; qui illústre martýrium duxit.')).toBe('popem');
    expect(classify('Apud civitátem Aulánam, in Palæstína, pássio sancti Petri, qui crucis supplício interémptus est.')).toBe('m');
    expect(classify('Anániæ sanctæ Olívæ Vírginis.')).toBe('v');
    expect(classify('Romæ sanctæ Sílviæ, matris sancti Gregórii Papæ.')).toBe('w');
    expect(classify('In Judǽa sanctórum Hábacuc et Michǽæ Prophetárum.')).toBeNull();
  });
});
