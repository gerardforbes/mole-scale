// The chemistry behind Mole Scale. No screen or React code lives here.
//
//   moles = grams ÷ molar mass
//   atoms = moles × Avogadro's number (6.022 × 10²³)
//
// Mass is always stored as a whole number of hundredths of a gram ("centigrams"),
// because the balance reads to 0.01 g. Everything else is worked out from it.
// Atoms are calculated from the exact moles, not the rounded moles shown on screen.

import { AVOGADRO_NUMBER } from '../config';
import {
  divide,
  fromDecimal,
  fromInteger,
  multiply,
  roundToSigFigs,
  type Fraction,
  type Rounded,
} from './fraction';
import {
  formatFullWithCommas,
  formatGrams,
  formatPlainDecimal,
  formatScientific,
  wholeNumberPart,
} from './format';

/** Moles and atoms are always shown to 3 significant figures. */
export const SIGNIFICANT_FIGURES = 3;

const AVOGADRO = fromDecimal(AVOGADRO_NUMBER);
const CENTIGRAMS_PER_GRAM = fromInteger(100);

/** Avogadro's number as shown on the wire label: "6.022 × 10²³". */
export const AVOGADRO_LABEL = formatScientific(roundToSigFigs(AVOGADRO, 4));

/** Convert grams (like 0.01 or 500) to whole hundredths of a gram. */
export function gramsToCentigrams(grams: number): number {
  return Math.round(grams * 100);
}

/** Exact moles for a mass in hundredths of a gram. */
export function molesFromCentigrams(centigrams: number, molarMass: number): Fraction {
  const grams = divide(fromInteger(centigrams), CENTIGRAMS_PER_GRAM);
  return divide(grams, fromDecimal(molarMass));
}

/** Exact atoms for an exact number of moles. */
export function atomsFromMoles(moles: Fraction): Fraction {
  return multiply(moles, AVOGADRO);
}

export function roundMoles(centigrams: number, molarMass: number): Rounded | null {
  return roundToSigFigs(molesFromCentigrams(centigrams, molarMass), SIGNIFICANT_FIGURES);
}

export function roundAtoms(centigrams: number, molarMass: number): Rounded | null {
  return roundToSigFigs(
    atomsFromMoles(molesFromCentigrams(centigrams, molarMass)),
    SIGNIFICANT_FIGURES,
  );
}

/** Everything the three readouts show, as text, for one scale. */
export interface Readouts {
  /** "12.30" */
  grams: string;
  /** "1.02", or "0" when empty */
  moles: string;
  /** "617,000,000,000,000,000,000,000", or "0" when empty */
  atoms: string;
  /** "6.17 × 10²³", or "0" when empty */
  atomsScientific: string;
  /** For speech: "6.17" and 23, or "0" and 0 when empty */
  atomsMantissa: string;
  atomsExponent: number;
  /** Whole moles as displayed: "1.00" → 1, "0.999" → 0. Used for the milestone pulse. */
  wholeMoles: number;
}

export function computeReadouts(centigrams: number, molarMass: number): Readouts {
  const moles = roundMoles(centigrams, molarMass);
  const atoms = roundAtoms(centigrams, molarMass);
  return {
    grams: formatGrams(centigrams),
    moles: formatPlainDecimal(moles),
    atoms: formatFullWithCommas(atoms),
    atomsScientific: formatScientific(atoms),
    atomsMantissa: atoms ? `${atoms.digits[0]}.${atoms.digits.slice(1)}` : '0',
    atomsExponent: atoms ? atoms.exponent : 0,
    wholeMoles: wholeNumberPart(moles),
  };
}
