/**
 * @file src/content/synths.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/synths.ts`: the synth roles and their buttons, the synth
 * presets, and the synths to learn first, including agreement with `editions.ts` on which need
 * Suite.
 */

import { describe, expect, it } from 'vitest';
import {
  INSTRUMENTS,
  LEARN_FIRST,
  MORE_ROLES,
  playKeys,
  ROLES,
  SYNTH_LOOPS,
  SYNTH_PRESETS,
  instrumentAnchor,
  synthPreset,
} from './synths';
import { SUITE_ONLY, suiteOnly } from './editions';
import { DEFAULT_SYNTH, envSeconds } from '@/theory/synth';

describe('playKeys', () => {
  it('spells the eight keys in the key: F major has B♭, not A♯', () => {
    const fMajor = playKeys(5, [0, 2, 4, 5, 7, 9, 11]);
    expect(fMajor.map((k) => k.name)).toEqual(['F', 'G', 'A', 'B♭', 'C', 'D', 'E', 'F']);
    // F2 to F3 in Live's numbering.
    expect(fMajor[0]!.midi).toBe(53);
    expect(fMajor[7]!.midi).toBe(65);
  });

  it('keeps the root between C2 and B2, so the keys never jump far', () => {
    for (let root = 0; root < 12; root++) {
      const k = playKeys(root, [0, 2, 3, 5, 7, 8, 10]);
      expect(k[0]!.midi).toBeGreaterThanOrEqual(48);
      expect(k[0]!.midi).toBeLessThan(60);
      expect(k[7]!.midi - k[0]!.midi).toBe(12);
    }
  });

  it('runs a five-note scale on into the next octave', () => {
    const pent = playKeys(0, [0, 2, 4, 7, 9]);
    expect(pent.map((k) => k.midi)).toEqual([48, 50, 52, 55, 57, 60, 62, 64]);
  });
});

describe('synth roles', () => {
  it('lists the eight ways to use a synth, in order', () => {
    expect(ROLES.map((r) => r.name)).toEqual([
      'Bass',
      'Lead',
      'Pad',
      'Pluck',
      'Chords and stabs',
      'Arpeggio',
      'FX and risers',
      'Percussion',
    ]);
  });

  it('says what each one does, how to make it and what to use in Live', () => {
    for (const r of ROLES) {
      expect(r.does, r.name).toMatch(/\.$/);
      expect(r.make, r.name).toMatch(/\.$/);
      expect(r.sound.length, r.name).toBeGreaterThan(10);
      expect(r.where.length, r.name).toBeGreaterThan(10);
      expect(r.live.length, r.name).toBeGreaterThan(3);
    }
  });

  it('every role can be heard, or says why not', () => {
    for (const r of [...ROLES, ...MORE_ROLES]) {
      expect(r.hear.length > 0 || !!r.limit, r.name).toBe(true);
    }
    // All eight synth roles have a sound; the two that fall short say so.
    for (const r of ROLES) expect(r.hear.length, r.name).toBeGreaterThan(0);
    for (const name of ['FX and risers', 'Percussion']) {
      expect(ROLES.find((r) => r.name === name)?.limit, name).toBeTruthy();
    }
    expect(MORE_ROLES.find((r) => r.name === 'Vocal chop')?.hear).toEqual([]);
  });

  it('each button names a real preset and plays notes, or starts a real loop', () => {
    for (const r of [...ROLES, ...MORE_ROLES]) {
      for (const h of r.hear) {
        expect(() => synthPreset(h.preset), `${r.name}: ${h.preset}`).not.toThrow();
        if (h.loop === undefined) {
          expect(h.notes.length, r.name).toBeGreaterThan(0);
          for (const n of h.notes) {
            expect(n, r.name).toBeGreaterThanOrEqual(24);
            expect(n, r.name).toBeLessThanOrEqual(84);
          }
        } else {
          expect(SYNTH_LOOPS[h.loop], r.name).toBeDefined();
          expect(h.notes, r.name).toEqual([]);
        }
      }
      // Two buttons on one card need a name each.
      if (r.hear.length > 1) {
        const labels = r.hear.map((h) => h.label);
        expect(labels.every(Boolean), r.name).toBe(true);
        expect(new Set(labels).size, r.name).toBe(labels.length);
      }
    }
  });

  it('the bass card keeps both layers, the sub an octave under the mid', () => {
    const bass = ROLES[0]!;
    expect(bass.hear.map((h) => h.label)).toEqual(['Sub bass', 'Mid bass']);
    expect(bass.hear[0]!.notes).toEqual([36]);
    expect(bass.hear[1]!.notes).toEqual([48]);
    expect(synthPreset('Sub bass').params.wave).toBe('sine');
  });

  it('the stab is a chord in the key of the keyboard, and the arpeggio starts the Arp loop', () => {
    const stab = ROLES.find((r) => r.name === 'Chords and stabs')!;
    // The Stab preview is written in C minor, the keyboard's key before this followed the site.
    const keys = playKeys(0, [0, 2, 3, 5, 7, 8, 10]).map((k) => k.midi % 12);
    expect(stab.hear[0]!.notes).toHaveLength(3);
    for (const n of stab.hear[0]!.notes) expect(keys).toContain(n % 12);
    const arp = ROLES.find((r) => r.name === 'Arpeggio')!;
    expect(SYNTH_LOOPS[arp.hear[0]!.loop!]!.name).toBe('Arp');
  });

  it('marks the cards that are new', () => {
    expect(ROLES.filter((r) => r.source === 'added').map((r) => r.name)).toEqual([
      'Arpeggio',
      'Percussion',
    ]);
  });
});

describe('synth presets', () => {
  it('have unique names and name every control', () => {
    const names = SYNTH_PRESETS.map((p) => p.name);
    expect(new Set(names).size).toBe(names.length);
    const keys = Object.keys(DEFAULT_SYNTH).sort();
    for (const p of SYNTH_PRESETS) expect(Object.keys(p.params).sort(), p.name).toEqual(keys);
    expect(() => synthPreset('Nope')).toThrow();
  });

  it('the short sounds have no sustain and the riser has the longest attack', () => {
    for (const name of ['Pluck', 'Stab', 'Zap', 'Riser']) {
      expect(synthPreset(name).params.s, name).toBe(0);
    }
    const riser = synthPreset('Riser').params;
    expect(riser.a).toBe(100);
    expect(envSeconds(riser.a)).toBeCloseTo(2, 1);
    expect(riser.fenv).toBe(100);
    // The zap is over in well under a tenth of a second.
    expect(envSeconds(synthPreset('Zap').params.d)).toBeLessThan(0.08);
  });

  it('a preview chord stays inside the octave of keys', () => {
    for (const p of SYNTH_PRESETS) {
      for (const n of p.preview ?? []) {
        expect(n, p.name).toBeGreaterThanOrEqual(48);
        expect(n, p.name).toBeLessThanOrEqual(72);
      }
    }
  });
});

describe('synths to learn first', () => {
  it('lists five, the Standard ones first', () => {
    expect(LEARN_FIRST.map((s) => s.name)).toEqual([
      'Drift',
      'Analog',
      'Operator',
      'Wavetable',
      'Meld',
    ]);
  });

  it('agrees with editions.ts on which need Suite', () => {
    const suite = LEARN_FIRST.filter((s) => suiteOnly(s.name)).map((s) => s.name);
    expect(suite).toEqual(['Operator', 'Wavetable', 'Meld']);
    for (const name of suite) expect(SUITE_ONLY.some((d) => d.name === name)).toBe(true);
    // Nobody is told to start on a synth they may not have.
    expect(suiteOnly(LEARN_FIRST[0]!.name)).toBeUndefined();
    expect(suiteOnly(LEARN_FIRST[1]!.name)).toBeUndefined();
  });

  it('every synth has a card to link to', () => {
    const anchors = INSTRUMENTS.map((i) => instrumentAnchor(i.name));
    expect(new Set(anchors).size).toBe(anchors.length);
    for (const s of LEARN_FIRST) {
      expect(
        INSTRUMENTS.some((i) => i.name === s.name),
        s.name,
      ).toBe(true);
      expect(s.best, s.name).toMatch(/\.$/);
      expect(s.why, s.name).toMatch(/\.$/);
    }
    expect(instrumentAnchor('CV Instrument / CV Triggers')).toBe(
      'instrument-cv-instrument-cv-triggers',
    );
  });
});
