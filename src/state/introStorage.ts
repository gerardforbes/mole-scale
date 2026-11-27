// Remembers, on this iPad only, that the intro card was dismissed.
// This is the only thing the app ever stores. It holds no student information.
// Storage can be blocked (private browsing, school settings), so every use is
// wrapped in try/catch, and the app works normally without it.

const KEY = 'moleScale.introSeen';

export function hasSeenIntro(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'yes';
  } catch {
    return false;
  }
}

export function rememberIntroSeen(): void {
  try {
    window.localStorage.setItem(KEY, 'yes');
  } catch {
    // Storage unavailable: the card will simply show again next time.
  }
}
