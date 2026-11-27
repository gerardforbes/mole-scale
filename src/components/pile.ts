// The size of the pile in the weigh boat.
//
// The pile's area grows in proportion to its mass, using the SAME scale for
// every element, so 10 g of carbon and 10 g of gold look the same size.
// (Real powders have different volumes; the spec asks us not to imply that.)

import { BALANCE_CAPACITY_GRAMS } from '../config';

/** Widest the pile can spread (half-width), so it stays in the weigh boat. */
export const PILE_MAX_HALF_WIDTH = 60;
/** Height of a full 500 g pile. */
const PILE_MAX_HEIGHT = 115;
/** How much wider than tall the pile is while it can still spread out. */
const SPREAD = 1.6;
/** Area of the rounded mound shape compared with its bounding rectangle half. */
const SHAPE_FACTOR = 1.23;

const AREA_PER_GRAM = (SHAPE_FACTOR * PILE_MAX_HALF_WIDTH * PILE_MAX_HEIGHT) / BALANCE_CAPACITY_GRAMS;

export interface PileSize {
  halfWidth: number;
  height: number;
}

export function pileSize(centigrams: number): PileSize {
  const area = (centigrams / 100) * AREA_PER_GRAM;
  // While the pile is small it spreads out; once it reaches the boat's width it piles up.
  let height = Math.sqrt(area / (SHAPE_FACTOR * SPREAD));
  let halfWidth = SPREAD * height;
  if (halfWidth > PILE_MAX_HALF_WIDTH) {
    halfWidth = PILE_MAX_HALF_WIDTH;
    height = area / (SHAPE_FACTOR * halfWidth);
  }
  return { halfWidth, height };
}

/** Height of the mound's surface at a given distance from its center (0 at the edge). */
export function moundHeightAt(x: number, size: PileSize): number {
  const t = Math.min(1, Math.abs(x) / size.halfWidth);
  return size.height * (1 - Math.pow(t, 1.6));
}

/** SVG path for the mound, with its base centered at (0, 0) and rising upward. */
export function moundPath(size: PileSize): string {
  if (size.height <= 0) return '';
  const steps = 16;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = -size.halfWidth + (2 * size.halfWidth * i) / steps;
    points.push(`${x.toFixed(2)} ${(-moundHeightAt(x, size)).toFixed(2)}`);
  }
  return `M ${points.join(' L ')} Z`;
}
