/**
 * @file src/audio/homePads.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `homePads`: the 4×4 pad layout in minor and major keys,
 * note and bass registers (Live octave numbers), drum pads lighting with their rows, and
 * five-note scales.
 */
import { describe, expect, it } from 'vitest';
import { buildPads } from './homePads';
import { diatonicChords } from '@/theory/chords';
import { scaleNoteNames } from '@/theory/notes';
import { SCALES } from '@/theory/scales';

const scale = (name: string) => SCALES.find((s) => s.name === name)!;

function padsFor(root: number, scaleName: string) {
  const sc = scale(scaleName);
  return buildPads(
    root,
    sc.intervals,
    scaleNoteNames(root, sc.intervals),
    diatonicChords(root, sc, { doubleRoot: true }),
  );
}

describe('home pads', () => {
  it('lays out A minor as in the design', () => {
    const pads = padsFor(9, 'Minor');
    expect(pads).toHaveLength(16);
    expect(pads.map((p) => p.label)).toEqual([
      'A',
      'C',
      'E',
      'A',
      'Am',
      'F',
      'C',
      'G',
      'Hat',
      'Open hat',
      'Clap',
      'Rim',
      'Kick',
      'Bass A',
      'Bass F',
      'Bass C',
    ]);
    expect(pads.map((p) => p.row)).toEqual([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
  });

  it('plays the scale notes from the root in octave 3 (MIDI 69 = A3 in Live)', () => {
    const pads = padsFor(9, 'Minor');
    const midis = pads.slice(0, 4).map((p) => (p.sound.kind === 'notes' ? p.sound.midis : []));
    expect(midis).toEqual([[69], [72], [76], [81]]);
  });

  it('plays the chords and puts the bass an octave under each chord root', () => {
    const pads = padsFor(9, 'Minor');
    const am = pads[4]!.sound;
    expect(am.kind === 'notes' && am.midis).toEqual([57, 60, 64, 69]);
    const bass = pads.slice(13).map((p) => (p.sound.kind === 'notes' ? p.sound.midis[0] : -1));
    expect(bass).toEqual([45, 41, 36]); // A1, F1, C1
  });

  it('uses I V vi IV in a major key', () => {
    const pads = padsFor(0, 'Major');
    expect(pads.slice(4, 8).map((p) => p.label)).toEqual(['C', 'G', 'Am', 'F']);
    expect(pads.slice(13).map((p) => p.label)).toEqual(['Bass C', 'Bass G', 'Bass A']);
  });

  it('lights the drum pads with the matching drum-machine rows', () => {
    const pads = padsFor(9, 'Minor');
    expect(pads.slice(8, 13).map((p) => p.lightsWith)).toEqual(['c', 'o', 'cl', undefined, 'k']);
  });

  it('keeps sixteen pads for a five-note scale and leaves the chord row silent', () => {
    const pads = padsFor(9, 'Minor Pentatonic');
    expect(pads).toHaveLength(16);
    expect(pads.slice(0, 4).map((p) => p.label)).toEqual(['A', 'D', 'G', 'A']);
    expect(pads.slice(4, 8).every((p) => p.sound.kind === 'none')).toBe(true);
    expect(pads[13]!.label).toBe('Bass A');
  });
});
