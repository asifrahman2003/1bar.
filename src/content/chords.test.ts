/**
 * @file src/content/chords.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `src/content/chords.ts`: the Chords page content: Live's MIDI
 * effects, the scale notes, the melody principles and the layering table.
 */

import { describe, expect, it } from 'vitest';
import {
  FX_COMPARISONS,
  LAYER_ROWS,
  LAYERING,
  MELODY_PRINCIPLES,
  MIDI_EFFECTS,
  MIDI_FX_MPE,
  MIDI_FX_REST,
  SCALE_NOTES,
} from './chords';
import { SCALES } from '@/theory/scales';

describe("Live's MIDI effects", () => {
  const added = [...MIDI_FX_REST, ...MIDI_FX_MPE];

  it('gives every added effect a plain-English meaning', () => {
    for (const fx of added) {
      expect(fx.name.length, fx.name).toBeGreaterThan(2);
      expect(fx.meaning.length, fx.name).toBeGreaterThan(20);
    }
  });

  it('lists the rest of the effects once, without repeating a card', () => {
    const names = added.map((fx) => fx.name);
    expect(new Set(names).size).toBe(names.length);
    for (const card of MIDI_EFFECTS) expect(names).not.toContain(card.name);
    for (const name of [
      'Envelope MIDI',
      'Expression Control',
      'Expressive Chords',
      'MIDI Effect Rack',
      'MIDI Monitor',
      'MPE Control',
      'Note Echo',
      'Rotating Rhythm Generator',
      'Shaper MIDI',
    ])
      expect(names).toContain(name);
  });

  it("uses Live's octave numbering in the Chord example", () => {
    const chord = FX_COMPARISONS[0]?.items.find((i) => i.name === 'Chord');
    expect(chord?.example).toContain('A2 + C3 + E3');
  });
});

describe('scale notes', () => {
  const names = new Set(SCALES.map((s) => s.name));

  it("only annotates scales that exist in Live's list", () => {
    for (const name of Object.keys(SCALE_NOTES)) expect(names.has(name), name).toBe(true);
  });

  it('covers every scale in the common table with a character and a use', () => {
    for (const name of [
      'Major',
      'Minor',
      'Dorian',
      'Mixolydian',
      'Lydian',
      'Phrygian',
      'Locrian',
      'Minor Pentatonic',
      'Major Pentatonic',
      'Minor Blues',
      'Harmonic Minor',
      'Melodic Minor',
    ]) {
      expect(SCALE_NOTES[name]?.vibe, name).toBeTruthy();
      expect(SCALE_NOTES[name]?.usefulFor, name).toBeTruthy();
    }
  });

  it('gives every annotated scale a character or a family meaning', () => {
    for (const [name, note] of Object.entries(SCALE_NOTES))
      expect(Boolean(note.vibe || note.family), name).toBe(true);
  });
});

describe('melody principles and layering', () => {
  it('fills in the key and the progression', () => {
    const [key, prog] = MELODY_PRINCIPLES.items;
    expect(key?.body('D Minor')).toContain('within D Minor');
    expect(prog?.body('Dm → B♭ → F → C')).toContain('support Dm → B♭ → F → C');
    expect(LAYERING.example('Am → F → C → G', 'Am', 'A, C, E', 'A Minor')).toContain(
      'When the Am chord is playing, our melody could play A, C, E, or other notes from A Minor',
    );
  });

  it('has the five layers with a sound and a role', () => {
    expect(LAYER_ROWS.map((r) => r.part)).toEqual([
      'Chords',
      'Melody',
      'Bass',
      'Extra harmony',
      'Drums',
    ]);
    for (const r of LAYER_ROWS) expect(r.sound && r.role).toBeTruthy();
  });
});
