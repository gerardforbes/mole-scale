import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// The app is published at https://gerardforbes.github.io/mole-scale/
// If the GitHub repository is ever renamed, change '/mole-scale/' to match.
const BASE = '/mole-scale/';

export default defineConfig({
  base: BASE,
  plugins: [
    react(),
    // Makes the app installable ("Add to Home Screen") and work offline.
    VitePWA({
      // We register the service worker ourselves (src/serviceWorker.ts) so the
      // page never reloads by itself mid-lesson.
      injectRegister: false,
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'apple-touch-icon-152.png', 'apple-touch-icon-167.png'],
      manifest: {
        name: 'Mole Scale',
        short_name: 'Mole Scale',
        description: 'A virtual lab balance for understanding the mole: grams, moles, and atoms together.',
        start_url: BASE,
        scope: BASE,
        display: 'standalone',
        orientation: 'any',
        background_color: '#e3e0da',
        theme_color: '#e3e0da',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Save every file of the app on the device, so it works with no internet.
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        // A new version takes over quietly; it is used the next time the app is opened.
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
