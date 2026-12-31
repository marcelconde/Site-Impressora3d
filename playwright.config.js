import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests', testMatch: '*.spec.js', workers: 1,
  // channel 'chrome' localiza o Google Chrome instalado no macOS, Windows e Linux.
  use: { baseURL: 'http://localhost:3000', serviceWorkers: 'block', headless: true, channel: 'chrome' },
});
