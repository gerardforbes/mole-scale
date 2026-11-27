// The element shelf, read from src/data/elements.json (the file the teacher edits).

import elementData from '../data/elements.json';

export interface Element {
  symbol: string;
  name: string;
  /** grams per mole */
  molarMass: number;
  /** display color, like "#e8d23a" */
  color: string;
  /** short description used for the visuals, like "Bright yellow powder" */
  texture: string;
}

export const ELEMENTS: readonly Element[] = elementData;

/** A color written as # followed by six hex digits, like #e8d23a. */
export function isValidColor(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}
