// The whole-mole milestone: a calm pulse on the moles box when the moles
// shown on screen cross a whole number (1.00, 2.00, 3.00, …), either way.
//
// It follows the DISPLAYED value: 12.01 g of carbon shows "1.00 mol", so it
// pulses there, even though the exact value is 0.99992 mol.

import { roundMoles } from '../chemistry';
import { wholeNumberPart } from '../chemistry/format';

export interface ScaleReading {
  /** Molar mass of the element in the boat, or null when it's empty. */
  molarMass: number | null;
  /** Symbol of the element in the boat, or null when it's empty. */
  symbol: string | null;
  centigrams: number;
}

function wholeMolesShown(reading: ScaleReading): number {
  if (reading.molarMass === null || reading.centigrams === 0) return 0;
  return wholeNumberPart(roundMoles(reading.centigrams, reading.molarMass));
}

/** Did this change carry the displayed moles across a whole number? */
export function crossesWholeMole(before: ScaleReading, after: ScaleReading): boolean {
  // Emptying the boat is not a crossing.
  if (after.centigrams === 0 || after.symbol === null) return false;
  // Switching to a different element is not a crossing (starting from empty is fine).
  if (before.centigrams > 0 && before.symbol !== after.symbol) return false;
  return wholeMolesShown(before) !== wholeMolesShown(after);
}
