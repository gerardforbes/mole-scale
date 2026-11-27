// Tests for the riskiest rules: mass limits and switching elements.

import { describe, expect, it } from 'vitest';
import { computeReadouts, gramsToCentigrams } from '../chemistry';
import { POUR_RATE_GRAMS_PER_SECOND, TAP_STEPS_GRAMS } from '../config';
import { CAPACITY_CENTIGRAMS, initialLabState, labReducer, type LabAction, type LabState } from './labState';
import { centigramsPouredAfter } from './pour';

function run(actions: LabAction[], start: LabState = initialLabState): LabState {
  return actions.reduce(labReducer, start);
}

const add = (symbol: string, grams: number): LabAction => ({
  type: 'add',
  scaleIndex: 0,
  symbol,
  centigrams: gramsToCentigrams(grams),
});
const remove = (grams: number): LabAction => ({
  type: 'remove',
  scaleIndex: 0,
  centigrams: gramsToCentigrams(grams),
});

describe('mass limits', () => {
  it('never goes below 0.00 g', () => {
    const state = run([add('S', 1), remove(10)]);
    expect(state.scales[0]).toEqual({ element: null, centigrams: 0 });
  });

  it('removing from an empty boat does nothing', () => {
    const state = run([remove(0.01)]);
    expect(state.scales[0].centigrams).toBe(0);
  });

  it('never goes above the 500.00 g capacity', () => {
    const state = run([add('Au', 499), add('Au', 10)]);
    expect(state.scales[0].centigrams).toBe(CAPACITY_CENTIGRAMS);
    expect(CAPACITY_CENTIGRAMS).toBe(50000);
    const more = labReducer(state, add('Au', 0.01));
    expect(more.scales[0].centigrams).toBe(50000);
  });

  it('empties back to nothing', () => {
    const state = run([add('Fe', 12.5), { type: 'empty', scaleIndex: 0 }]);
    expect(state.scales[0]).toEqual({ element: null, centigrams: 0 });
  });

  it('reaches exactly 32.06 g of sulfur with 10, 1, and 0.01 g steps (= 1.00 mol)', () => {
    const presses = [10, 10, 10, 1, 1, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01].map((g) => add('S', g));
    const state = run(presses);
    expect(state.scales[0]).toEqual({ element: 'S', centigrams: 3206 });
    expect(computeReadouts(3206, 32.06).moles).toBe('1.00');
  });

  it('adding 0.01 g a thousand times gives exactly 10.00 g (no drift)', () => {
    const state = run(Array.from({ length: 1000 }, () => add('C', 0.01)));
    expect(state.scales[0].centigrams).toBe(1000);
  });
});

describe('one element per scale', () => {
  it('adding the same element just adds more', () => {
    const state = run([add('Zn', 5), add('Zn', 5)]);
    expect(state.scales[0]).toEqual({ element: 'Zn', centigrams: 1000 });
    expect(state.pendingSwitch).toBeNull();
  });

  it('adding a different element asks first and changes nothing yet', () => {
    const state = run([add('S', 5), add('Zn', 1)]);
    expect(state.scales[0]).toEqual({ element: 'S', centigrams: 500 });
    expect(state.pendingSwitch).toEqual({ scaleIndex: 0, symbol: 'Zn', centigrams: 100 });
  });

  it('confirming empties the boat, then starts fresh with the new element', () => {
    const state = run([add('S', 5), add('Zn', 1), { type: 'confirmSwitch' }]);
    expect(state.scales[0]).toEqual({ element: 'Zn', centigrams: 100 });
    expect(state.pendingSwitch).toBeNull();
    expect(state.selected).toBe('Zn');
  });

  it('confirming a switch from pouring empties the boat and adds nothing', () => {
    const state = run([
      add('S', 5),
      { type: 'requestSwitch', scaleIndex: 0, symbol: 'Cu', centigrams: 0 },
      { type: 'confirmSwitch' },
    ]);
    expect(state.scales[0]).toEqual({ element: null, centigrams: 0 });
    expect(state.selected).toBe('Cu');
  });

  it('cancelling keeps the boat as it was', () => {
    const state = run([add('S', 5), add('Zn', 1), { type: 'cancelSwitch' }]);
    expect(state.scales[0]).toEqual({ element: 'S', centigrams: 500 });
    expect(state.pendingSwitch).toBeNull();
  });

  it('nothing is added while the question is showing', () => {
    const state = run([add('S', 5), add('Zn', 1), add('S', 1), add('Zn', 1)]);
    expect(state.scales[0]).toEqual({ element: 'S', centigrams: 500 });
  });

  it('a different element can go straight onto an emptied boat', () => {
    const state = run([add('S', 5), { type: 'empty', scaleIndex: 0 }, add('Zn', 1)]);
    expect(state.scales[0]).toEqual({ element: 'Zn', centigrams: 100 });
    expect(state.pendingSwitch).toBeNull();
  });
});

describe('settings in config.ts', () => {
  it('every + / − step is a positive whole number of hundredths of a gram', () => {
    for (const grams of TAP_STEPS_GRAMS) {
      expect(grams).toBeGreaterThan(0);
      expect(Math.abs(grams * 100 - gramsToCentigrams(grams))).toBeLessThan(1e-9);
    }
  });

  it('the pour rate is a sensible positive number of grams per second', () => {
    expect(POUR_RATE_GRAMS_PER_SECOND).toBeGreaterThan(0);
    expect(POUR_RATE_GRAMS_PER_SECOND).toBeLessThanOrEqual(50);
  });
});

describe('pour rate', () => {
  it(`pours ${POUR_RATE_GRAMS_PER_SECOND} g per second`, () => {
    expect(centigramsPouredAfter(1000)).toBe(POUR_RATE_GRAMS_PER_SECOND * 100);
    expect(centigramsPouredAfter(5000)).toBe(POUR_RATE_GRAMS_PER_SECOND * 500);
  });

  it('is the same however unevenly the frames arrive', () => {
    const frameTimes = [0, 16.7, 33.4, 90, 91, 140.2, 400, 401.5, 1000];
    // Each frame adds only what is new since the last frame, as the pour loop does.
    let state = initialLabState;
    let pouredSoFar = 0;
    for (const t of frameTimes) {
      const total = centigramsPouredAfter(t);
      state = labReducer(state, { type: 'add', scaleIndex: 0, symbol: 'C', centigrams: total - pouredSoFar });
      pouredSoFar = total;
    }
    expect(state.scales[0].centigrams).toBe(POUR_RATE_GRAMS_PER_SECOND * 100);
  });

  it('pours nothing before it starts', () => {
    expect(centigramsPouredAfter(0)).toBe(0);
    expect(centigramsPouredAfter(-5)).toBe(0);
  });
});

describe('compare', () => {
  const on: LabAction = { type: 'toggleCompare' };
  const addTo = (scaleIndex: number, symbol: string, grams: number): LabAction => ({
    type: 'add',
    scaleIndex,
    symbol,
    centigrams: gramsToCentigrams(grams),
  });

  it('turning Compare on adds an empty second scale and keeps the first', () => {
    const state = run([add('C', 12.01), on]);
    expect(state.compare).toBe(true);
    expect(state.scales).toEqual([
      { element: 'C', centigrams: 1201 },
      { element: null, centigrams: 0 },
    ]);
  });

  it('the two scales are independent and each holds its own element', () => {
    const state = run([on, addTo(0, 'C', 12.01), addTo(1, 'Au', 196.97), addTo(1, 'Au', 1)]);
    expect(state.scales[0]).toEqual({ element: 'C', centigrams: 1201 });
    expect(state.scales[1]).toEqual({ element: 'Au', centigrams: 19797 });
    expect(state.pendingSwitch).toBeNull();
  });

  it('1.00 mol of carbon and 1.00 mol of gold show the same atoms, different grams', () => {
    const carbon = computeReadouts(1201, 12.011);
    const gold = computeReadouts(19697, 196.97);
    expect(carbon.moles).toBe('1.00');
    expect(gold.moles).toBe('1.00');
    expect(carbon.atoms).toBe(gold.atoms);
    expect(carbon.grams).not.toBe(gold.grams);
  });

  it('switching elements on one scale does not touch the other', () => {
    const state = run([on, addTo(0, 'C', 5), addTo(1, 'Au', 5), addTo(1, 'S', 1), { type: 'confirmSwitch' }]);
    expect(state.scales[0]).toEqual({ element: 'C', centigrams: 500 });
    expect(state.scales[1]).toEqual({ element: 'S', centigrams: 100 });
  });

  it('turning Compare off removes the second scale and its contents', () => {
    const state = run([on, addTo(0, 'C', 5), addTo(1, 'Au', 5), on]);
    expect(state.compare).toBe(false);
    expect(state.scales).toEqual([{ element: 'C', centigrams: 500 }]);
  });

  it('turning Compare on again starts the second scale empty', () => {
    const state = run([on, addTo(1, 'Au', 5), on, on]);
    expect(state.scales[1]).toEqual({ element: null, centigrams: 0 });
  });

  it('turning Compare off cancels a pending question about the second scale', () => {
    const state = run([on, addTo(1, 'Au', 5), addTo(1, 'S', 1), on]);
    expect(state.pendingSwitch).toBeNull();
  });
});
