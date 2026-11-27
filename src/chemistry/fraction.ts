// Exact fractions for chemistry math.
//
// Ordinary computer numbers are binary approximations: 9.995 is really stored as
// 9.99499999999999989..., which would round the wrong way. To make every readout
// exactly right, we turn each decimal value into an exact fraction of whole numbers
// (BigInt = a whole number of any size) and do the rounding on that.

/** A non-negative exact fraction: num / den. */
export interface Fraction {
  num: bigint;
  den: bigint;
}

/** A value rounded to a fixed number of significant figures: 0.digits × 10^(exponent+1). */
export interface Rounded {
  /** The significant digits, e.g. "617". Always exactly `sigFigs` long. */
  digits: string;
  /** Power of ten of the first digit, e.g. 6.17 × 10²³ has exponent 23. */
  exponent: number;
}

const TEN = 10n;

function pow10(n: number): bigint {
  return TEN ** BigInt(n);
}

/**
 * Turn a decimal number like 12.011 or 6.022e23 into an exact fraction.
 * Uses the shortest decimal text for the number (12.011 → "12.011"),
 * which is exactly what was typed in the source file.
 */
export function fromDecimal(value: number): Fraction {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Expected a non-negative number, got ${value}`);
  }
  const match = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(String(value));
  if (!match) throw new Error(`Cannot read number ${value}`);
  const [, whole, fraction = '', exp = '0'] = match;
  const num = BigInt(whole + fraction);
  const shift = Number(exp) - fraction.length;
  return shift >= 0 ? { num: num * pow10(shift), den: 1n } : { num, den: pow10(-shift) };
}

export function fromInteger(value: number): Fraction {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`Expected a non-negative whole number, got ${value}`);
  }
  return { num: BigInt(value), den: 1n };
}

export function multiply(a: Fraction, b: Fraction): Fraction {
  return { num: a.num * b.num, den: a.den * b.den };
}

export function divide(a: Fraction, b: Fraction): Fraction {
  if (b.num === 0n) throw new Error('Cannot divide by zero');
  return { num: a.num * b.den, den: a.den * b.num };
}

/**
 * Round to `sigFigs` significant figures. Halves round up (9.995 → 10.0).
 * Returns null for zero, which has no significant figures.
 */
export function roundToSigFigs(value: Fraction, sigFigs: number): Rounded | null {
  const { num, den } = value;
  if (num === 0n) return null;

  // Find the power of ten of the leading digit. It is one of two candidates.
  let exponent = num.toString().length - den.toString().length;
  if (!atLeastPowerOfTen(num, den, exponent)) exponent -= 1;

  // Scale so the digits we keep sit left of the decimal point, then round.
  const shift = sigFigs - 1 - exponent;
  const scaledNum = shift >= 0 ? num * pow10(shift) : num;
  const scaledDen = shift >= 0 ? den : den * pow10(-shift);
  let kept = scaledNum / scaledDen;
  const remainder = scaledNum % scaledDen;
  if (remainder * 2n >= scaledDen) kept += 1n;

  // Rounding up can add a digit: 9.995 → 999.5 → 1000 → "100" one power higher.
  if (kept === pow10(sigFigs)) {
    kept = pow10(sigFigs - 1);
    exponent += 1;
  }
  return { digits: kept.toString(), exponent };
}

/** Is num/den ≥ 10^exponent? */
function atLeastPowerOfTen(num: bigint, den: bigint, exponent: number): boolean {
  return exponent >= 0 ? num >= den * pow10(exponent) : num * pow10(-exponent) >= den;
}
