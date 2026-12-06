/**
 * @file src/content/liveSynths.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/liveSynths.ts`: Suite-only flags agree with
 * `editions.ts`, every synth has a note and a place in the learning order, and the resonator and
 * exciter lists are complete.
 */

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SUITE_ONLY, suiteOnly } from './editions';
import {
  EXCITER_TYPES,
  KIND_BLURB,
  LEARNING_ORDER,
  LIVE_SYNTHS,
  RESONATOR_TYPES,
  SYNTH_JOBS,
  SYNTH_KINDS,
  liveSynth,
} from './liveSynths';

const notesDir = fileURLToPath(new URL('./notes/', import.meta.url));

describe("Live's synths", () => {
  it('marks a synth Suite-only exactly when editions.ts does', () => {
    for (const s of LIVE_SYNTHS) {
      expect(s.edition === 'Suite', s.name).toBe(suiteOnly(s.name) !== undefined);
    }
    // The Suite-only synths here are the ones the notes give a Standard route for.
    const suiteSynths = LIVE_SYNTHS.filter((s) => s.edition === 'Suite').map((s) => s.name);
    expect(suiteSynths.sort()).toEqual(['Meld', 'Operator', 'Wavetable']);
    for (const name of suiteSynths) expect(SUITE_ONLY.some((d) => d.name === name)).toBe(true);
  });

  it('has a note for every synth, and a learning order with no gaps', () => {
    for (const s of LIVE_SYNTHS) {
      expect(existsSync(`${notesDir}${s.note}.mdx`), `${s.note}.mdx`).toBe(true);
    }
    expect(LEARNING_ORDER.map((s) => s.learn)).toEqual(LIVE_SYNTHS.map((_, i) => i + 1));
    expect(LEARNING_ORDER[0]?.name).toBe('Drift');
    expect(liveSynth('Operator').kind).toBe('FM');
    expect(() => liveSynth('Nope')).toThrow();
  });

  it('uses every kind and every job, and draws a flow for each synth', () => {
    for (const kind of SYNTH_KINDS) {
      expect(
        LIVE_SYNTHS.some((s) => s.kind === kind),
        kind,
      ).toBe(true);
      expect(KIND_BLURB[kind].length).toBeGreaterThan(20);
    }
    for (const job of SYNTH_JOBS) {
      expect(
        LIVE_SYNTHS.some((s) => s.jobs.includes(job)),
        job,
      ).toBe(true);
    }
    for (const s of LIVE_SYNTHS) {
      expect(s.flow.length, s.name).toBeGreaterThanOrEqual(3);
      expect(s.mods.length, s.name).toBeGreaterThanOrEqual(2);
      expect(s.flow.at(-1)?.parts.join(' '), s.name).toContain('Volume');
    }
  });

  it('lists the seven resonators and the four exciters', () => {
    expect(RESONATOR_TYPES.map((r) => r.name)).toEqual([
      'Beam',
      'Marimba',
      'String',
      'Membrane',
      'Plate',
      'Pipe',
      'Tube',
    ]);
    expect(EXCITER_TYPES.map((e) => e.name)).toEqual([
      'Bow',
      'Hammer',
      'Hammer (bouncing)',
      'Plectrum',
    ]);
  });
});
