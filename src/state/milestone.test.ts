import { describe, expect, it } from 'vitest';
import { crossesWholeMole, type ScaleReading } from './milestone';

const carbon = (centigrams: number): ScaleReading => ({ symbol: 'C', molarMass: 12.011, centigrams });
const sulfur = (centigrams: number): ScaleReading => ({ symbol: 'S', molarMass: 32.06, centigrams });
const empty: ScaleReading = { symbol: null, molarMass: null, centigrams: 0 };

describe('whole-mole milestone', () => {
  it('fires at 1.00 mol pouring in (12.00 g → 12.01 g of carbon shows 0.999 → 1.00)', () => {
    expect(crossesWholeMole(carbon(1200), carbon(1201))).toBe(true);
  });

  it('fires at 1.00 mol removing (12.01 g → 12.00 g of carbon)', () => {
    expect(crossesWholeMole(carbon(1201), carbon(1200))).toBe(true);
  });

  it('fires at 2.00 mol pouring in and removing', () => {
    // 23.96 g shows 1.99 mol, 23.97 g shows 2.00 mol
    expect(crossesWholeMole(carbon(2396), carbon(2397))).toBe(true);
    expect(crossesWholeMole(carbon(2397), carbon(2396))).toBe(true);
  });

  it('fires for sulfur where the display turns to 1.00 mol (32.04 g → 32.05 g)', () => {
    // 32.04 g is 0.999376 mol, shown 0.999; 32.05 g is 0.999688 mol, shown 1.00
    expect(crossesWholeMole(sulfur(3204), sulfur(3205))).toBe(true);
    expect(crossesWholeMole(sulfur(3205), sulfur(3206))).toBe(false);
  });

  it('fires once for a big jump across a whole number', () => {
    expect(crossesWholeMole(carbon(1100), carbon(2100))).toBe(true);
  });

  it('does not fire between whole numbers', () => {
    expect(crossesWholeMole(carbon(1201), carbon(1300))).toBe(false);
    expect(crossesWholeMole(carbon(100), carbon(1100))).toBe(false);
  });

  it('does not fire when the boat is emptied', () => {
    expect(crossesWholeMole(carbon(2500), empty)).toBe(false);
  });

  it('does not fire when switching to a different element', () => {
    expect(crossesWholeMole(carbon(2500), sulfur(100))).toBe(false);
  });

  it('can fire on the first addition to an empty boat if it passes a whole mole', () => {
    expect(crossesWholeMole(empty, carbon(1300))).toBe(true);
    expect(crossesWholeMole(empty, carbon(100))).toBe(false);
  });
});
