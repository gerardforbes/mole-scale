import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// The app is published at https://gerardforbes.github.io/mole-scale/
// If the GitHub repository is ever renamed, change '/mole-scale/' to match.
export default defineConfig({
  base: '/mole-scale/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
