import { getAudioContext, masterBus } from './context';
import { StepScheduler, sixteenth } from './scheduler';
import { chordStab, closedHat, kick, openHat, snare } from './voices';
import { stopMixDemo } from './mixDemo';
import { bassBus, bassNote, duck } from './bassVoice';
import { diatonicChords } from '@/theory/chords';
import { chordIndexAt, progressionsFor } from '@/theory/progressions';
import { CHORD_RHYTHMS } from '@/theory/rhythms';
import { melodyRowMidis } from '@/theory/melody';
import { BASS_PATTERNS, bassNoteFor } from '@/theory/bass';
import { SCALES } from '@/theory/scales';
import { useTransport } from '@/store/transport';
import { useChords } from '@/store/chords';
import { rowGain, useDrums } from '@/store/drums';
import { useBass } from '@/store/bass';

/**
 * The shared playback engine for the drum machine and the Chords loop builder.
 *
 * It never captures settings when it starts. Every step reads the stores with
 * getState(), so changing the pattern, tempo, key, progression, rhythm or
 * "change chord every" while it plays takes effect on the next step.
 */

let scheduler: StepScheduler | null = null;
const uiTimers = new Set<ReturnType<typeof setTimeout>>();

/** The chord loop as MIDI notes, derived fresh from the stores. */
export function currentChordLoop(): number[][] {
  const t = useTransport.getState();
  const c = useChords.getState();
  const scale = SCALES[t.scaleIndex]!;
  const progs = progressionsFor(scale);
  if (progs.length === 0) return [];
  const prog = progs[Math.min(c.progIndex, progs.length - 1)]!;
  const chords = diatonicChords(t.root, scale, { seventh: c.seventh, doubleRoot: c.doubleRoot });
  return prog.degrees.map((d) => chords[d]!.midi);
}

function playDrumStep(ac: AudioContext, step: number, time: number, dest: AudioNode) {
  const d = useDrums.getState();
  if (d.hits.k[step]) kick(ac, time, rowGain(d, 'k'), dest);
  if (d.hits.s[step]) snare(ac, time, rowGain(d, 's'), dest);
  if (d.hits.c[step]) closedHat(ac, time, rowGain(d, 'c'), dest);
  if (d.hits.o[step]) openHat(ac, time, rowGain(d, 'o'), dest);
}

export type EngineMode = 'drums' | 'loop' | 'bass';

/** Roots of the chord loop as pitch classes, or the key root when the scale has no chords. */
export function currentBassRoots(): number[] {
  const t = useTransport.getState();
  const c = useChords.getState();
  const scale = SCALES[t.scaleIndex]!;
  const progs = progressionsFor(scale);
  if (progs.length === 0) return [t.root];
  const prog = progs[Math.min(c.progIndex, progs.length - 1)]!;
  return prog.degrees.map((d) => (t.root + scale.intervals[d]!) % 12);
}

function playChordStep(ac: AudioContext, step: number, bar: number, time: number, dest: AudioNode) {
  const t = useTransport.getState();
  const c = useChords.getState();
  const rhythm = CHORD_RHYTHMS[c.rhythmIndex]!;
  const seq = currentChordLoop();
  if (seq.length && rhythm.hits.includes(step)) {
    const chord = seq[chordIndexAt(bar, step, c.changeEvery, seq.length)]!;
    chordStab(ac, time, chord, Math.max(0.12, rhythm.length * sixteenth(t.bpm)), 0.8, dest);
  }
}

function playMelodyStep(ac: AudioContext, step: number, time: number, dest: AudioNode) {
  const t = useTransport.getState();
  const row = useChords.getState().melody[step] ?? -1;
  if (row < 0) return;
  const note = melodyRowMidis(t.root, SCALES[t.scaleIndex]!.intervals)[row];
  if (note !== undefined) chordStab(ac, time, [note], sixteenth(t.bpm) * 2.2, 0.9, dest);
}

function playBassStep(ac: AudioContext, step: number, bar: number, time: number) {
  const t = useTransport.getState();
  const b = useBass.getState();
  const c = useChords.getState();
  const bus = bassBus(ac);
  if (b.duck && c.drumsInLoop && useDrums.getState().hits.k[step]) duck(bus, time);

  const roots = currentBassRoots();
  const scalePcs = SCALES[t.scaleIndex]!.intervals.map((i) => (t.root + i) % 12);
  const ci = chordIndexAt(bar, step, c.changeEvery, roots.length);
  const next = chordIndexAt(bar + 1, 0, c.changeEvery, roots.length);
  const stepDur = sixteenth(t.bpm);
  for (const hit of BASS_PATTERNS[b.patternIndex]!.hits) {
    if (hit.step !== step) continue;
    const midi = bassNoteFor(hit.role, roots[ci]!, roots[next]!, scalePcs);
    bassNote(ac, time, midi, Math.max(0.08, hit.length * stepDur * 0.92), b.soundIndex, bus);
  }
}

export function startPlayback(mode: EngineMode): void {
  const ac = getAudioContext();
  if (!ac) return;
  stopPlayback();
  stopMixDemo();
  const dest = masterBus(ac);
  const transport = useTransport.getState();
  transport.setMode(mode);

  scheduler = new StepScheduler({
    now: () => ac.currentTime,
    stepDuration: () => sixteenth(useTransport.getState().bpm),
    onStep: (step, bar, time) => {
      try {
        if (mode === 'drums' || useChords.getState().drumsInLoop)
          playDrumStep(ac, step, time, dest);
        if (mode === 'loop' || (mode === 'bass' && useBass.getState().chordsOn))
          playChordStep(ac, step, bar, time, dest);
        if (mode === 'loop') playMelodyStep(ac, step, time, dest);
        if (mode === 'bass') playBassStep(ac, step, bar, time);
      } catch (e) {
        console.error(e);
      }
      // Move the playhead when the step is heard, not when it is scheduled.
      const id = setTimeout(
        () => {
          uiTimers.delete(id);
          if (scheduler?.running) useTransport.getState().setPosition(step, bar);
        },
        Math.max(0, (time - ac.currentTime) * 1000),
      );
      uiTimers.add(id);
    },
  });
  scheduler.start();
}

export function stopPlayback(): void {
  scheduler?.stop();
  scheduler = null;
  uiTimers.forEach(clearTimeout);
  uiTimers.clear();
  if (useTransport.getState().mode !== 'mix') useTransport.getState().setMode(null);
}

export function togglePlayback(mode: EngineMode): void {
  if (useTransport.getState().mode === mode) stopPlayback();
  else startPlayback(mode);
}

/** One-shot preview of a bass sound on the key root. */
export function previewBass(sound: number): void {
  const ac = getAudioContext();
  if (!ac) return;
  const root = useTransport.getState().root;
  bassNote(
    ac,
    ac.currentTime + 0.03,
    bassNoteFor('R', root, root, [root]),
    0.6,
    sound,
    bassBus(ac),
  );
}

/** One-shot preview of a chord, a note, or a run of notes. */
export function previewChord(midis: readonly number[], dur = 1.4, delay = 0): void {
  const ac = getAudioContext();
  if (!ac) return;
  chordStab(ac, ac.currentTime + 0.03 + delay, midis, dur, 0.9, masterBus(ac));
}

export function previewSequence(
  chords: readonly (readonly number[])[],
  gap: number,
  dur: number,
): void {
  chords.forEach((c, i) => previewChord(c, dur, i * gap));
}
