import { POUR_RATE_GRAMS_PER_SECOND } from '../config';

/**
 * How much has poured (in hundredths of a gram) after a jar has been tipped
 * over the boat for this many milliseconds. Worked out from elapsed time, not
 * by counting screen frames, so the rate stays exact even if the iPad stutters.
 */
export function centigramsPouredAfter(milliseconds: number): number {
  if (milliseconds <= 0) return 0;
  return Math.floor((milliseconds * POUR_RATE_GRAMS_PER_SECOND * 100) / 1000);
}
