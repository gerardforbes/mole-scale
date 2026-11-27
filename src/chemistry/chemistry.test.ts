// Tests for the chemistry. These must pass before anything is published.
// Expected answers were worked out separately with exact decimal arithmetic,
// not with this code, so a mistake here can't hide behind itself.

import { describe, expect, it } from 'vitest';
import { AVOGADRO_NUMBER, BALANCE_CAPACITY_GRAMS } from '../config';
import { ELEMENTS, isValidColor } from './elements';
import {
  AVOGADRO_LABEL,
  atomsFromMoles,
  computeReadouts,
  gramsToCentigrams,
  roundAtoms,
  roundMoles,
} from './index';
import { fromDecimal, roundToSigFigs } from './fraction';
import {
  formatFullWithCommas,
  formatGrams,
  formatPlainDecimal,
  formatScientific,
  wholeNumberPart,
} from './format';

const MAX_CENTIGRAMS = gramsToCentigrams(BALANCE_CAPACITY_GRAMS);

function round3(value: number) {
  return roundToSigFigs(fromDecimal(value), 3);
}

describe("Avogadro's number", () => {
  it('is 6.022 × 10²³', () => {
    expect(AVOGADRO_NUMBER).toBe(6.022e23);
  });

  it('is labelled 6.022 × 10²³ on the wire', () => {
    expect(AVOGADRO_LABEL).toBe('6.022 × 10²³');
  });
});

describe('rounding to 3 significant figures', () => {
  it.each([
    [0.385, '385', -1],
    [1.024, '102', 0],
    [16.6, '166', 1],
    [9.994, '999', 0],
    [1234, '123', 3],
    [0.001235, '124', -3],
    [1.005, '101', 0], // the computer stores 1.005 as 1.00499..., we still round up
  ])('%s → digits %s × 10^%s', (value, digits, exponent) => {
    expect(round3(value)).toEqual({ digits, exponent });
  });

  it.each([
    [9.995, '100', 1, '10.0'],
    [0.9995, '100', 0, '1.00'],
    [99.95, '100', 2, '100'],
    [999.5, '100', 3, '1000'],
  ])('%s rounds up across a digit boundary to %s', (value, digits, exponent, shown) => {
    const rounded = round3(value);
    expect(rounded).toEqual({ digits, exponent });
    expect(formatPlainDecimal(rounded)).toBe(shown);
  });

  it('returns nothing for zero', () => {
    expect(round3(0)).toBeNull();
  });
});

describe('moles display (plain decimal)', () => {
  it.each([
    [0.385, '0.385'],
    [1, '1.00'],
    [16.6, '16.6'],
    [41.6, '41.6'],
    [0.0000508, '0.0000508'],
  ])('%s → %s', (value, shown) => {
    expect(formatPlainDecimal(round3(value))).toBe(shown);
  });

  it('shows 0 when empty', () => {
    expect(formatPlainDecimal(null)).toBe('0');
  });
});

describe('atoms display (full length with commas)', () => {
  it.each([
    ['617', 23, '617,000,000,000,000,000,000,000'],
    ['602', 23, '602,000,000,000,000,000,000,000'],
    ['948', 19, '94,800,000,000,000,000,000'],
    ['251', 25, '25,100,000,000,000,000,000,000,000'],
    ['100', 2, '100'],
    ['123', 3, '1,230'],
  ])('%s × 10^%s → %s', (digits, exponent, shown) => {
    expect(formatFullWithCommas({ digits, exponent })).toBe(shown);
  });

  it('shows 0 when empty', () => {
    expect(formatFullWithCommas(null)).toBe('0');
  });
});

describe('atoms display (scientific notation)', () => {
  it.each([
    ['617', 23, '6.17 × 10²³'],
    ['251', 25, '2.51 × 10²⁵'],
    ['100', 24, '1.00 × 10²⁴'],
    ['948', 19, '9.48 × 10¹⁹'],
    ['508', -5, '5.08 × 10⁻⁵'],
  ])('%s × 10^%s → %s', (digits, exponent, shown) => {
    expect(formatScientific({ digits, exponent })).toBe(shown);
  });

  it('shows 0 when empty', () => {
    expect(formatScientific(null)).toBe('0');
  });

  it('never uses e-notation or ^', () => {
    const text = formatScientific({ digits: '251', exponent: 25 });
    expect(text).not.toMatch(/e|\^/);
  });
});

describe('grams display', () => {
  it.each([
    [0, '0.00'],
    [1, '0.01'],
    [10, '0.10'],
    [1230, '12.30'],
    [3206, '32.06'],
    [50000, '500.00'],
  ])('%s hundredths of a gram → %s', (centigrams, shown) => {
    expect(formatGrams(centigrams)).toBe(shown);
  });

  it('converts grams to whole hundredths without drift', () => {
    expect(gramsToCentigrams(0.01)).toBe(1);
    expect(gramsToCentigrams(0.1)).toBe(10);
    expect(gramsToCentigrams(32.06)).toBe(3206);
    expect(gramsToCentigrams(500)).toBe(50000);
  });
});

// The approved molar masses from the spec. Changing one needs the teacher's approval.
const APPROVED_MOLAR_MASS: Record<string, number> = {
  C: 12.011, Mg: 24.305, Al: 26.982, S: 32.06, Ca: 40.078,
  Fe: 55.845, Cu: 63.546, Zn: 65.38, Ag: 107.87, Au: 196.97,
};

// [symbol, grams, expected moles (digits, exponent), expected atoms (digits, exponent)]
// Worked out separately with exact decimal arithmetic.
const REFERENCE: [string, number, string, number, string, number][] = [
  ['C', 10, '833', -1, '501', 23],
  ['C', 0.01, '833', -4, '501', 20],
  ['C', 500, '416', 1, '251', 25],
  ['Mg', 10, '411', -1, '248', 23],
  ['Mg', 0.01, '411', -4, '248', 20],
  ['Mg', 500, '206', 1, '124', 25],
  ['Al', 10, '371', -1, '223', 23],
  ['Al', 0.01, '371', -4, '223', 20],
  ['Al', 500, '185', 1, '112', 25],
  ['S', 10, '312', -1, '188', 23],
  ['S', 0.01, '312', -4, '188', 20],
  ['S', 500, '156', 1, '939', 24],
  ['Ca', 10, '250', -1, '150', 23],
  ['Ca', 0.01, '250', -4, '150', 20],
  ['Ca', 500, '125', 1, '751', 24],
  ['Fe', 10, '179', -1, '108', 23],
  ['Fe', 0.01, '179', -4, '108', 20],
  ['Fe', 500, '895', 0, '539', 24],
  ['Cu', 10, '157', -1, '948', 22],
  ['Cu', 0.01, '157', -4, '948', 19],
  ['Cu', 500, '787', 0, '474', 24],
  ['Zn', 10, '153', -1, '921', 22],
  ['Zn', 0.01, '153', -4, '921', 19],
  ['Zn', 500, '765', 0, '461', 24],
  ['Ag', 10, '927', -2, '558', 22],
  ['Ag', 0.01, '927', -5, '558', 19],
  ['Ag', 500, '464', 0, '279', 24],
  ['Au', 10, '508', -2, '306', 22],
  ['Au', 0.01, '508', -5, '306', 19],
  ['Au', 500, '254', 0, '153', 24],
];

function molarMassOf(symbol: string): number {
  return APPROVED_MOLAR_MASS[symbol];
}

describe('conversions for every element', () => {
  it.each(REFERENCE)(
    '%s: %s g → %s×10^%s mol → %s×10^%s atoms',
    (symbol, grams, molDigits, molExp, atomDigits, atomExp) => {
      const centigrams = gramsToCentigrams(grams);
      const molarMass = molarMassOf(symbol);
      expect(roundMoles(centigrams, molarMass)).toEqual({ digits: molDigits, exponent: molExp });
      expect(roundAtoms(centigrams, molarMass)).toEqual({ digits: atomDigits, exponent: atomExp });
    },
  );

  it('moles → atoms: 1 mole is 6.02 × 10²³ atoms, 0.5 mole is 3.01 × 10²³', () => {
    expect(roundToSigFigs(atomsFromMoles(fromDecimal(1)), 3)).toEqual({ digits: '602', exponent: 23 });
    expect(roundToSigFigs(atomsFromMoles(fromDecimal(0.5)), 3)).toEqual({ digits: '301', exponent: 23 });
    expect(roundToSigFigs(atomsFromMoles(fromDecimal(2)), 3)).toEqual({ digits: '120', exponent: 24 });
  });
});

describe('the examples from the spec', () => {
  it('12.30 g of carbon is 1.02 mol and 617,000,… atoms (atoms from exact moles)', () => {
    const r = computeReadouts(1230, molarMassOf('C'));
    expect(r.grams).toBe('12.30');
    expect(r.moles).toBe('1.02');
    expect(r.atoms).toBe('617,000,000,000,000,000,000,000');
    expect(r.atomsScientific).toBe('6.17 × 10²³');
    expect(r.atomsMantissa).toBe('6.17');
    expect(r.atomsExponent).toBe(23);
  });

  it('12.01 g of carbon is 1.00 mol and 602,000,… atoms', () => {
    const r = computeReadouts(1201, molarMassOf('C'));
    expect(r.moles).toBe('1.00');
    expect(r.atoms).toBe('602,000,000,000,000,000,000,000');
    expect(r.wholeMoles).toBe(1);
  });

  it('32.06 g of sulfur is exactly 1.00 mol', () => {
    const r = computeReadouts(3206, molarMassOf('S'));
    expect(r.moles).toBe('1.00');
    expect(r.atoms).toBe('602,000,000,000,000,000,000,000');
  });

  it('500 g of carbon (the largest value) is 26 digits', () => {
    const r = computeReadouts(MAX_CENTIGRAMS, molarMassOf('C'));
    expect(r.grams).toBe('500.00');
    expect(r.moles).toBe('41.6');
    expect(r.atoms).toBe('25,100,000,000,000,000,000,000,000');
    expect(r.atoms.replace(/,/g, '')).toHaveLength(26);
    expect(r.atomsScientific).toBe('2.51 × 10²⁵');
  });
});

describe('empty scale', () => {
  it('shows 0.00 g, 0 mol, 0 atoms', () => {
    const r = computeReadouts(0, molarMassOf('S'));
    expect(r).toEqual({
      grams: '0.00',
      moles: '0',
      atoms: '0',
      atomsScientific: '0',
      atomsMantissa: '0',
      atomsExponent: 0,
      wholeMoles: 0,
    });
  });
});

describe('whole moles as displayed (for the milestone pulse)', () => {
  it.each([
    [null, 0],
    [{ digits: '999', exponent: -1 }, 0],
    [{ digits: '100', exponent: 0 }, 1],
    [{ digits: '199', exponent: 0 }, 1],
    [{ digits: '200', exponent: 0 }, 2],
    [{ digits: '416', exponent: 1 }, 41],
  ])('%o → %s', (rounded, whole) => {
    expect(wholeNumberPart(rounded)).toBe(whole);
  });
});

describe('every possible balance reading', () => {
  // Checks all 50,001 readings (0.00 g to 500.00 g) for every element on the shelf.
  it('is well formed, and agrees with an ordinary-number calculation', () => {
    const problems: string[] = [];
    for (const element of ELEMENTS) {
      for (let cg = 1; cg <= MAX_CENTIGRAMS; cg++) {
        const r = computeReadouts(cg, element.molarMass);
        const where = `${element.symbol} ${r.grams} g`;

        if (!/^(0\.0*[1-9]\d\d|[1-9]\.\d\d|[1-9]\d\.\d|[1-9]\d\d)$/.test(r.moles)) {
          problems.push(`${where}: moles "${r.moles}"`);
        }
        if (!/^[1-9]\d{0,2}(,\d{3})+$/.test(r.atoms) || r.atoms.replace(/,/g, '').length > 26) {
          problems.push(`${where}: atoms "${r.atoms}"`);
        }
        if (!/^[1-9]\.\d\d × 10[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(r.atomsScientific)) {
          problems.push(`${where}: scientific "${r.atomsScientific}"`);
        }

        // Cross-check against plain floating-point math, skipping the rare
        // readings that sit right on a rounding halfway point.
        const atoms = (cg / 100 / element.molarMass) * AVOGADRO_NUMBER;
        const tail = Number(atoms.toExponential(6).slice(4, 8)); // digits after the 3rd sig fig
        if (Math.abs(tail - 5000) > 1) {
          const ours = roundAtoms(cg, element.molarMass)!;
          const oursText = `${ours.digits[0]}.${ours.digits.slice(1)}e+${ours.exponent}`;
          if (oursText !== atoms.toExponential(2)) {
            problems.push(`${where}: atoms ${oursText} vs ${atoms.toExponential(2)}`);
          }
        }
        if (problems.length > 20) break;
      }
    }
    expect(problems).toEqual([]);
  });
});

describe('elements.json', () => {
  it('has at least one element', () => {
    expect(ELEMENTS.length).toBeGreaterThan(0);
  });

  it('keeps the approved molar mass for each of the original ten elements', () => {
    for (const element of ELEMENTS) {
      if (element.symbol in APPROVED_MOLAR_MASS) {
        expect(element.molarMass, element.symbol).toBe(APPROVED_MOLAR_MASS[element.symbol]);
      }
    }
  });

  it.each(ELEMENTS.map((e) => [e.symbol, e]))('%s has valid data', (_symbol, element) => {
    expect(element.molarMass).toBeGreaterThan(0);
    expect(Number.isFinite(element.molarMass)).toBe(true);
    expect(isValidColor(element.color)).toBe(true);
    expect(element.symbol).toMatch(/^[A-Z][a-z]?$/);
    expect(element.name.trim()).not.toBe('');
    expect(element.texture.trim()).not.toBe('');
  });

  it('has no duplicate symbols', () => {
    const symbols = ELEMENTS.map((e) => e.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
  });
});
