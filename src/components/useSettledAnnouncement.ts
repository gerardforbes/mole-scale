import { useEffect, useRef, useState } from 'react';

/** Wait this long after the last change before speaking, so VoiceOver isn't flooded. */
const SETTLE_MS = 700;

/**
 * Text for a polite live region: announces a scale's summary once its values
 * stop changing (after pouring stops, or a held button is released),
 * never on every frame.
 */
export function useSettledAnnouncement(summaries: string[], busy: boolean): string {
  const [message, setMessage] = useState('');
  const announced = useRef(summaries);
  const key = summaries.join('\n');

  useEffect(() => {
    if (busy) return;
    const timer = window.setTimeout(() => {
      const changed = summaries.filter((s, i) => s !== announced.current[i]);
      announced.current = summaries;
      if (changed.length > 0) setMessage(changed.join(' '));
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [key, busy]);

  return message;
}
