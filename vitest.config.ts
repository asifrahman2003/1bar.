/**
 * @file vitest.config.ts
 * @author Asifur Rahman
 * @description Vitest config for the unit tests (the `*.test.ts` files under `src/`): theory,
 * scheduler, stores and lib code.
 */

import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  // Same `@/` alias as tsconfig.json, so tests import modules the way the app does.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    // Playwright owns tests/e2e; Vitest only picks up unit tests next to the code.
    include: ['src/**/*.test.ts'],
    // No DOM needed: the tested code is pure logic. Tests that touch audio mock AudioContext.
    environment: 'node',
  },
});
