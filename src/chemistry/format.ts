// Turning numbers into the text shown on screen.
// Every string is built digit by digit, never with JavaScript's built-in
// number-to-text conversion, which switches to "e" notation for big numbers.

import type { Rounded } from './fraction';

/** Grams on the balance display, always two decimal places: 1230 → "12.30". */
export function formatGrams(centigrams: number): string {
  const whole = Math.floor(centigrams / 100);
  const hundredths = centigrams % 100;
  return `${whole}.${String(hundredths).padStart(2, '0')}`;
}

/** Plain decimal form, keeping every significant figure: "0.385", "1.00", "16.6". Zero → "0". */
export function formatPlainDecimal(value: Rounded | null): string {
  if (value === null) return '0';
  const { digits, exponent } = value;
  if (exponent < 0) {
    return `0.${'0'.repeat(-exponent - 1)}${digits}`;
  }
  if (exponent + 1 >= digits.length) {
    return digits + '0'.repeat(exponent + 1 - digits.length);
  }
  return `${digits.slice(0, exponent + 1)}.${digits.slice(exponent + 1)}`;
}

/**
 * A whole number written out in full with commas:
 * 6.17 × 10²³ → "617,000,000,000,000,000,000,000". Zero → "0".
 */
export function formatFullWithCommas(value: Rounded | null): string {
  const plain = formatPlainDecimal(value);
  if (plain.includes('.')) return plain; // not a whole number; never happens for atoms
  return groupInThrees(plain);
}

function groupInThrees(digits: string): string {
  const groups: string[] = [];
  for (let end = digits.length; end > 0; end -= 3) {
    groups.unshift(digits.slice(Math.max(0, end - 3), end));
  }
  return groups.join(',');
}

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

/** Scientific notation with a real superscript: "6.17 × 10²³". Zero → "0". */
export function formatScientific(value: Rounded | null): string {
  if (value === null) return '0';
  const { digits, exponent } = value;
  const mantissa = digits.length > 1 ? `${digits[0]}.${digits.slice(1)}` : digits;
  const power = [...String(exponent)].map((c) => SUPERSCRIPT[c]).join('');
  return `${mantissa} × 10${power}`;
}

/**
 * The whole-number part of a rounded value, as a student sees it on screen.
 * "1.00" → 1, "0.999" → 0, "16.6" → 16.
 */
export function wholeNumberPart(value: Rounded | null): number {
  if (value === null || value.exponent < 0) return 0;
  return Number(formatPlainDecimal(value).split('.')[0]);
}
