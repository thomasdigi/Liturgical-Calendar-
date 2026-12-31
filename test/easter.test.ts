// Easter (Gregorian) against a published table: the U.S. Census Bureau's Easter dates 1600–2099
// (census.gov, X-13ARIMA-SEATS, "Easter dates"). Every copy of the calculation in the app is checked.
import { describe, expect, it } from 'vitest';
import { easter as easterFasting } from '../src/fasting.ts';
import { easter as easterWeb } from '../web/js/easter.js';
// @ts-expect-error plain JavaScript module, no types
import { easter as easterAmb } from '../web/js/rites/ambrosian-day.js';
// @ts-expect-error plain JavaScript module, no types
import { sarumMass } from '../web/js/rites/sarum-day.js';
// @ts-expect-error plain JavaScript module, no types
import { computus } from '../web/js/computus.js';

// One entry a year from 1600: M or A (March or April) and the day.
const TABLE = [
  'A02A22A07M30A18A10M26A15A06A19A11A03A22A07M30A19A03M26A15M31A19A11M27A16A07M30A12A04A23A15M31A20A11M27A16A08M23A12A04A24A08M31A20A05M27A16A01A21A12A04',
  'A17A09M31A13A05M28A16A01A21A13M28A17A09M25A13A05A25A10A01A21A06M29A17A02M25A14A05A18A10A02A21A06M29A18A02A22A14M30A18A10M26A15A06M22A11A03A22A07M30A19',
  'A11M27A16A08M23A12A04A24A08M31A20A05M27A16A01A21A12M28A17A09M31A13A05M28A16A01A21A13M28A17A09M25A13A05A25A10A01A21A06M29A17A02M25A14A05A18A10A02A14A06',
  'M29A11A02A22A14M30A18A10M26A15A06M22A11A03A22A07M30A19A03M26A15M31A19A11A03A16A07M30A19A04M26A15M31A20A11M27A16A08M23A12A04A24A08M31A20A05M27A16A08M24',
  'A13A05A18A10A01A14A06M29A17A02A22A14M29A18A10M26A14A06M22A11A02A22A07M30A18A03M26A15A06A19A11A03A22A07M30A19A03M26A15M31A19A11M27A16A07M23A12A04A23A08',
  'M31A20A11M27A16A08M23A12A04A24A08M31A20A05M27A16A01A21A12M28A17A09M31A13A05M28A16A01A21A13M28A17A09M25A13A05A25A10A01A21A06M29A17A02M25A14A05A18A10A02',
  'A15A07M30A12A03A23A15M31A19A11M27A16A07M23A12A04A23A08M31A20A04M27A16A01A20A12A04A17A08M31A20A05M27A16A01A21A12M28A17A09M24A13A05A25A09A01A21A06M28A17',
  'A09M25A13A05A18A10A01A21A06M29A17A02A22A14M29A18A10M26A14A06M29A11A02A22A14M30A18A10M26A15A06A19A11A03A22A07M30A19A03M26A15M31A19A11A03A16A07M30A12A04',
  'A23A15M31A20A11M27A16A08M23A12A04A24A08M31A20A05M27A16A01A21A12A04A17A09M31A20A05M28A16A01A21A13M28A17A09M25A13A05A25A10A01A21A06M29A17A09M25A14A05A18',
  'A10A02A21A06M29A18A02A22A14M30A18A10M26A15A06M29A11A03A22A14M30A19A10M26A15A07A19A11A03A23A07M30A19A04M26A15M31A20A11A03A16A08M30A12A04A24A15M31A20A12',
].join('');
const table = (y: number) => { const s = TABLE.slice((y - 1600) * 3, (y - 1600) * 3 + 3); return `${y}-${s[0] === 'M' ? '03' : '04'}-${s.slice(1)}`; };
const iso = (x: string | number) => (typeof x === 'number' ? new Date(x).toISOString().slice(0, 10) : x);

describe('Easter, 1600–2099, against the Census Bureau table', () => {
  it('the table has 500 years', () => expect(TABLE.length).toBe(1500));
  it('every copy of the calculation agrees with it', () => {
    for (let y = 1600; y < 2100; y++) {
      expect(easterFasting(y), String(y)).toBe(table(y));
      expect(easterWeb(y), String(y)).toBe(table(y));
      expect(iso(easterAmb(y)), String(y)).toBe(table(y));
    }
  });
  it('the Sarum calendar has Easter Day on it, and the paschal full moon is in the week before', () => {
    for (let y = 1600; y < 2100; y++) {
      expect(sarumMass(table(y)).id, String(y)).toBe('sar-88');
      const gap = (Date.parse(table(y)) - Date.parse(computus(y).paschalFullMoon)) / 864e5;
      expect(gap >= 1 && gap <= 7, String(y)).toBe(true);
    }
  });
});
