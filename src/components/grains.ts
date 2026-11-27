// Powder and granule visuals: small shapes in an element's color, with slight
// variation in shade and size so they read as real material, not flat dots.
// Positions come from a fixed "random" sequence per element, so the same
// element always looks the same.

export type GrainStyle = 'powder' | 'granules' | 'filings' | 'turnings';

export interface Grain {
  /** Position between 0 and 1, mapped onto whatever shape holds the grains. */
  u: number;
  v: number;
  size: number;
  angle: number;
  color: string;
}

/** Pick a grain shape from the element's texture description in elements.json. */
export function grainStyle(texture: string): GrainStyle {
  const t = texture.toLowerCase();
  if (t.includes('turning')) return 'turnings';
  if (t.includes('filing')) return 'filings';
  if (t.includes('granule')) return 'granules';
  return 'powder';
}

const SIZE_RANGE: Record<GrainStyle, [number, number]> = {
  powder: [0.9, 1.7],
  granules: [1.6, 2.8],
  filings: [3, 6],
  turnings: [4, 7],
};

/** A fixed list of grains for an element. Take the first N you need. */
export function makeGrains(symbol: string, color: string, texture: string, count: number): Grain[] {
  const random = seededRandom(symbol);
  const [minSize, maxSize] = SIZE_RANGE[grainStyle(texture)];
  const grains: Grain[] = [];
  for (let i = 0; i < count; i++) {
    grains.push({
      u: random(),
      v: random(),
      size: minSize + random() * (maxSize - minSize),
      angle: random() * 180,
      color: shade(color, (random() - 0.5) * 0.5),
    });
  }
  return grains;
}

/** Lighten (amount > 0) or darken (amount < 0) a #rrggbb color. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const target = amount > 0 ? 255 : 0;
    return Math.round(c + (target - c) * Math.abs(amount));
  });
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

function seededRandom(seedText: string): () => number {
  let seed = 0;
  for (const char of seedText) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  // mulberry32: a tiny, well-known pseudo-random generator
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
