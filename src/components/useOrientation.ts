import { useSyncExternalStore } from 'react';
import type { Orientation } from './layout';

const PORTRAIT_QUERY = '(orientation: portrait)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(PORTRAIT_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function current(): Orientation {
  return window.matchMedia(PORTRAIT_QUERY).matches ? 'portrait' : 'landscape';
}

/** Which way the screen is turned. Updates when the iPad rotates. */
export function useOrientation(): Orientation {
  return useSyncExternalStore(subscribe, current, () => 'landscape');
}
