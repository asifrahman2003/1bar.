/**
 * @file eslint.config.mjs
 * @author Asifur Rahman
 * @description ESLint flat config: Next.js core-web-vitals and TypeScript rules, minus build
 * output, the reference prototype and scratch folders.
 */

import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Build output and the original design-canvas prototype (reference only, never run) are not
  // part of the app.
  globalIgnores(['.next/**', 'out/**', 'reference/**', 'next-env.d.ts', 'playwright-report/**']),
]);
