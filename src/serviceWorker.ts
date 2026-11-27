// Offline support. The service worker is a small helper the browser keeps that
// saves a copy of the app on the iPad, so it opens with no internet.
//
// Updates are silent: when a new version is published, the iPad downloads it in
// the background and uses it the next time the app is opened. We never reload
// the page or show an "update available" message during a lesson.

export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).catch(() => {
      // If registration fails the app still works; it just won't be available offline.
    });
  });
}
