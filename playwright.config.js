import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './docs/tests',
  testMatch: '**/acceptance.mjs',
  use: { headless: true },
});