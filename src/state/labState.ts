// Everything the app remembers while it runs, and the rules for changing it.
// Mass is always a whole number of hundredths of a gram (centigrams).

import { BALANCE_CAPACITY_GRAMS } from '../config';
import { gramsToCentigrams } from '../chemistry';

export const CAPACITY_CENTIGRAMS = gramsToCentigrams(BALANCE_CAPACITY_GRAMS);

export interface ScaleState {
  /** Symbol of the element in the boat, or null when the boat is empty. */
  element: string | null;
  centigrams: number;
}

/** A different element was added to a boat that already holds something: ask first. */
export interface PendingSwitch {
  scaleIndex: number;
  symbol: string;
  /** Amount to add once the student confirms (0 when it came from pouring). */
  centigrams: number;
}

export interface LabState {
  scales: ScaleState[];
  /** The jar the student tapped, or null. */
  selected: string | null;
  pendingSwitch: PendingSwitch | null;
  /** Whether the "What's a mole?" card is showing. */
  introOpen: boolean;
  /** Whether the second scale (Compare) is showing. */
  compare: boolean;
}

export type LabAction =
  | { type: 'toggleSelect'; symbol: string }
  | { type: 'select'; symbol: string }
  | { type: 'add'; scaleIndex: number; symbol: string; centigrams: number }
  | { type: 'remove'; scaleIndex: number; centigrams: number }
  | { type: 'empty'; scaleIndex: number }
  | { type: 'requestSwitch'; scaleIndex: number; symbol: string; centigrams: number }
  | { type: 'confirmSwitch' }
  | { type: 'cancelSwitch' }
  | { type: 'toggleCompare' }
  | { type: 'openIntro' }
  | { type: 'closeIntro' };

const EMPTY_SCALE: ScaleState = { element: null, centigrams: 0 };

export const initialLabState: LabState = {
  scales: [EMPTY_SCALE],
  selected: null,
  pendingSwitch: null,
  introOpen: false,
  compare: false,
};

/** The starting state, showing the intro card unless it was dismissed on this device before. */
export function startingState(introSeen: boolean): LabState {
  return { ...initialLabState, introOpen: !introSeen };
}

/** Would adding this element to this scale need the "switch element?" question? */
export function needsSwitch(scale: ScaleState, symbol: string): boolean {
  return scale.centigrams > 0 && scale.element !== null && scale.element !== symbol;
}

export function labReducer(state: LabState, action: LabAction): LabState {
  switch (action.type) {
    case 'toggleSelect':
      return { ...state, selected: state.selected === action.symbol ? null : action.symbol };

    case 'select':
      return { ...state, selected: action.symbol };

    case 'add': {
      if (state.pendingSwitch || action.centigrams <= 0) return state;
      const scale = state.scales[action.scaleIndex];
      if (!scale) return state;
      if (needsSwitch(scale, action.symbol)) {
        return {
          ...state,
          pendingSwitch: {
            scaleIndex: action.scaleIndex,
            symbol: action.symbol,
            centigrams: action.centigrams,
          },
        };
      }
      return setScale(state, action.scaleIndex, action.symbol, scale.centigrams + action.centigrams);
    }

    case 'remove': {
      const scale = state.scales[action.scaleIndex];
      if (!scale || action.centigrams <= 0) return state;
      return setScale(state, action.scaleIndex, scale.element, scale.centigrams - action.centigrams);
    }

    case 'empty':
      return setScale(state, action.scaleIndex, null, 0);

    case 'requestSwitch':
      return {
        ...state,
        pendingSwitch: {
          scaleIndex: action.scaleIndex,
          symbol: action.symbol,
          centigrams: action.centigrams,
        },
      };

    case 'confirmSwitch': {
      const pending = state.pendingSwitch;
      if (!pending) return state;
      const emptied = setScale(
        { ...state, pendingSwitch: null, selected: pending.symbol },
        pending.scaleIndex,
        null,
        0,
      );
      return pending.centigrams > 0
        ? setScale(emptied, pending.scaleIndex, pending.symbol, pending.centigrams)
        : emptied;
    }

    case 'cancelSwitch':
      return { ...state, pendingSwitch: null };

    case 'toggleCompare':
      if (state.compare) {
        // Turning Compare off removes the second scale and everything on it.
        const pending = state.pendingSwitch?.scaleIndex === 1 ? null : state.pendingSwitch;
        return { ...state, compare: false, scales: state.scales.slice(0, 1), pendingSwitch: pending };
      }
      return { ...state, compare: true, scales: [state.scales[0], EMPTY_SCALE] };

    case 'openIntro':
      return { ...state, introOpen: true };

    case 'closeIntro':
      return { ...state, introOpen: false };
  }
}

/** Set a scale's contents, keeping the mass between 0 and the balance's capacity. */
function setScale(state: LabState, index: number, element: string | null, centigrams: number): LabState {
  const clamped = Math.min(CAPACITY_CENTIGRAMS, Math.max(0, Math.round(centigrams)));
  const scale: ScaleState = clamped === 0 ? EMPTY_SCALE : { element, centigrams: clamped };
  const scales = state.scales.map((s, i) => (i === index ? scale : s));
  return { ...state, scales };
}
