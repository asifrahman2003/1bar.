/**
 * @file src/audio/engine.ts
 * @author Asifur Rahman
 * @description The shared playback engine for the drum machine, the Chords loop builder and the
 * Bass page, plus one-shot previews of chords, notes and bass sounds.
 *
 * It never captures settings when it starts. Every step reads the stores with
 * getState(), so changing the pattern, tempo, key, progression, rhythm,
 * "change chord every" or a loop length while it plays takes effect on the
 * next step.
 *
 * The scheduler counts 16ths (0–15) and bars. The drum and melody loops can be
 * 1–4 bars long, so each step is mapped into its loop with loopIndex().
 */
import { getAudioContext, masterBus } from './context';
import { StepScheduler, sixteenth } from './scheduler';
import { DRUM_VOICES, chordStab } from './voices';
import { stopMixDemo } from './mixDemo';
import { claimPlayback, releasePlayback } from './exclusive';
import { swingDelay } from './swing';
import { clearMeterHits, noteMeterHit, setMeterClock } from './drumMeters';
import { bassBus, bassNote, duck } from './bassVoice';
import { chordIndexAt } from '@/theory/progressions';
import { activeLoop, loopChordNotes, type ActiveLoop } from '@/theory/loop';
import { melodyRowMidis } from '@/theory/melody';
import { loopIndex } from '@/theory/grid';
import { bassNoteFor } from '@/theory/bass';
import { SOFT_GAIN, bassPitch, type BassNote, type Harmony } from '@/theory/bassline';
import { SCALES } from '@/theory/scales';
import { useTransport } from '@/store/transport';
import { useChords } from '@/store/chords';
import { chordOutputGain, drumOutputGain, rowGain, stripGain, useDrums } from '@/store/drums';
import { useBass } from '@/store/bass';
import { DRUM_ROW_IDS } from '@/content/drumPatterns';

let scheduler: StepScheduler | null = null;
/** Melody notes in the loop sit a little above the chords (0.9 against 0.8 at the defaults). */
const MELODY_LIFT = 0.9 / 0.8;
/** Pending playhead updates, cleared on stop so a late one cannot move a stopped playhead. */
const uiTimers = new Set<ReturnType<typeof setTimeout>>();

/** The loop that plays (progression, rhythm, "change chord every"), read fresh from the stores. */
export function currentLoop(): ActiveLoop {
  return activeLoop(useChords.getState(), SCALES[useTransport.getState().scaleIndex]!);
}

/**
 * The chord loop as MIDI notes, derived fresh from the stores: voice-led when
 * Smooth voicing is on, root position when it is off. The bass reads roots
 * (currentBassRoots), not these notes.
 */
export function currentChordLoop(): number[][] {
  const t = useTransport.getState();
  const c = useChords.getState();
  const scale = SCALES[t.scaleIndex]!;
  const loop = activeLoop(c, scale);
  if (!loop.hasChords) return [];
  return loopChordNotes(loop.degrees, t.root, scale, c);
}

function playDrumStep(ac: AudioContext, step: number, bar: number, time: number, dest: AudioNode) {
  // Read the mixer and the length every step, so faders, mutes, solos and the
  // loop length act on the next hit.
  const d = useDrums.getState();
  const i = loopIndex(bar, step, d.bars);
  // Swing is read per step, so moving the control changes the groove live.
  const at = time + swingDelay(step, sixteenth(useTransport.getState().bpm), d.swing);
  for (const row of DRUM_ROW_IDS) {
    if (!d.hits[row][i]) continue;
    DRUM_VOICES[row](ac, at, drumOutputGain(d, row), dest);
    noteMeterHit(row, at, rowGain(d, row));
  }
}

/** What the engine plays: the drum machine, the Chords loop, or the Bass page's line. */
export type EngineMode = 'drums' | 'loop' | 'bass';

function playChordStep(ac: AudioContext, step: number, bar: number, time: number, dest: AudioNode) {
  const t = useTransport.getState();
  const loop = currentLoop();
  // The rhythm holds, per step, how many 16ths the chord lasts; 0 means no chord starts here.
  const hold = loop.rhythm[step] ?? 0;
  if (!hold) return;
  const seq = currentChordLoop();
  if (!seq.length) return;
  const chord = seq[chordIndexAt(bar, step, loop.changeEvery, seq.length)]!;
  const len = Math.max(0.12, hold * sixteenth(t.bpm));
  chordStab(ac, time, chord, len, chordOutputGain(useDrums.getState()), dest);
  noteChordMeter(time, len);
}

function playMelodyStep(
  ac: AudioContext,
  step: number,
  bar: number,
  time: number,
  dest: AudioNode,
) {
  const t = useTransport.getState();
  const c = useChords.getState();
  const row = c.melody[loopIndex(bar, step, c.melodyBars)] ?? -1;
  if (row < 0) return;
  const note = melodyRowMidis(t.root, SCALES[t.scaleIndex]!.intervals)[row];
  if (note === undefined) return;
  // A touch over an 8th note, so melody notes overlap slightly and sound legato.
  const len = sixteenth(t.bpm) * 2.2;
  chordStab(ac, time, [note], len, chordOutputGain(useDrums.getState()) * MELODY_LIFT, dest);
  noteChordMeter(time, len);
}

/** Roots of the chord loop as pitch classes, or the key root when the scale has no chords. */
export function currentBassRoots(): number[] {
  const t = useTransport.getState();
  const scale = SCALES[t.scaleIndex]!;
  const loop = activeLoop(useChords.getState(), scale);
  if (!loop.hasChords || !loop.degrees.length) return [t.root];
  return loop.degrees.map((d) => (t.root + scale.intervals[d]!) % 12);
}

/** What the bass needs to turn roles into pitches: chord roots, "change chord every" and the scale. */
export function currentBassHarmony(): Harmony {
  const t = useTransport.getState();
  return {
    roots: currentBassRoots(),
    changeEvery: currentLoop().changeEvery,
    scalePcs: SCALES[t.scaleIndex]!.intervals.map((iv) => (t.root + iv) % 12),
  };
}

function playBassStep(ac: AudioContext, step: number, bar: number, time: number) {
  const t = useTransport.getState();
  const b = useBass.getState();
  const c = useChords.getState();
  const d = useDrums.getState();
  const bus = bassBus(ac);
  const stepDur = sixteenth(t.bpm);
  // Bass follows the drums' swing so the two lock together.
  const at = time + swingDelay(step, stepDur, d.swing);
  if (b.duck && c.drumsInLoop && d.hits.k[loopIndex(bar, step, d.bars)]) duck(bus, at);

  // The editable line, read fresh every step. Its loop may be a different length
  // from the drums; the chords follow the absolute position, as the chord loop does.
  const i = loopIndex(bar, step, b.bars);
  const n = b.line[i];
  if (!n) return;
  const midi = bassPitch(n, bar * 16 + step, currentBassHarmony());
  // 92% of the written length leaves a small gap, so repeated notes are heard as separate.
  const dur = Math.max(0.08, n.length * stepDur * 0.92);
  bassNote(ac, at, midi, dur, b.soundIndex, bus, n.accent ? 1 : SOFT_GAIN);
}

/** Show a chord on the Chords meter (strip level, before Main), up to 0.4 s. */
function noteChordMeter(at: number, dur: number) {
  noteMeterHit('ch', at, stripGain(useDrums.getState(), 'ch'), Math.min(0.4, dur));
}

/** Starts the engine in `mode`, stopping anything else that plays. Call from a user gesture. */
export function startPlayback(mode: EngineMode): void {
  const ac = getAudioContext();
  if (!ac) return;
  stopPlayback();
  stopMixDemo();
  claimPlayback('engine', stopPlayback);
  const dest = masterBus(ac);
  setMeterClock(() => ac.currentTime);
  const transport = useTransport.getState();
  transport.setMode(mode);

  scheduler = new StepScheduler({
    now: () => ac.currentTime,
    stepDuration: () => sixteenth(useTransport.getState().bpm),
    onStep: (step, bar, time) => {
      try {
        if (mode === 'drums' || useChords.getState().drumsInLoop)
          playDrumStep(ac, step, bar, time, dest);
        if (mode === 'loop' || (mode === 'bass' && useBass.getState().chordsOn))
          playChordStep(ac, step, bar, time, dest);
        if (mode === 'loop') playMelodyStep(ac, step, bar, time, dest);
        if (mode === 'bass') playBassStep(ac, step, bar, time);
      } catch (e) {
        // Log and carry on: one bad step must not kill the scheduler's timer.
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

/** Stops the engine and the playhead. Leaves the Mix page's mode alone. */
export function stopPlayback(): void {
  releasePlayback('engine');
  scheduler?.stop();
  scheduler = null;
  uiTimers.forEach(clearTimeout);
  uiTimers.clear();
  clearMeterHits();
  if (useTransport.getState().mode !== 'mix') useTransport.getState().setMode(null);
}

/** Stops if `mode` is already playing, otherwise starts it. */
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

/** One-shot preview of a note of the bassline at `step`, with the chord under that step. */
export function previewBassNote(n: BassNote, step: number): void {
  const ac = getAudioContext();
  if (!ac) return;
  const b = useBass.getState();
  const dur = Math.min(0.6, Math.max(0.12, n.length * sixteenth(useTransport.getState().bpm)));
  bassNote(
    ac,
    ac.currentTime + 0.03,
    bassPitch(n, step, currentBassHarmony()),
    dur,
    b.soundIndex,
    bassBus(ac),
    n.accent ? 1 : SOFT_GAIN,
  );
}

/**
 * One-shot preview of a chord, a note, or a run of notes. It plays through the
 * drum mixer's Chords strip and Main, read when the preview is played.
 */
export function previewChord(midis: readonly number[], dur = 1.4, delay = 0): void {
  const ac = getAudioContext();
  if (!ac) return;
  // 30 ms ahead: enough for the nodes to be built before the note is due.
  const at = ac.currentTime + 0.03 + delay;
  chordStab(ac, at, midis, dur, chordOutputGain(useDrums.getState()), masterBus(ac));
  setMeterClock(() => ac.currentTime);
  noteChordMeter(at, dur);
}

/** Plays `chords` one after another, `gap` seconds apart, each lasting `dur` seconds. */
export function previewSequence(
  chords: readonly (readonly number[])[],
  gap: number,
  dur: number,
): void {
  chords.forEach((c, i) => previewChord(c, dur, i * gap));
}
