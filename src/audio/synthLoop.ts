/**
 * @file src/audio/synthLoop.ts
 * @author Asifur Rahman
 * @description The Synths page loop: one bar of a pattern, played through the page's synth until
 * stopped. It is there so you can turn the knobs with both hands free.
 *
 * The shared look-ahead scheduler calls `onStep` a moment before each 16th. Every step reads
 * the tempo and the loop's notes from the stores, and every note reads the synth controls
 * when it is scheduled, so nothing here acts on stale settings. Editing the piano roll, or
 * switching the drums and bass on, is heard on the next step.
 *
 * Drums and a bass can play along. Only one player runs at a time on the site, so they are
 * scheduled here, from the same step callback, and not by the Drums and Bass page engine.
 */
import { getAudioContext, masterBus } from './context';
import { StepScheduler, sixteenth } from './scheduler';
import { claimPlayback, releasePlayback } from './exclusive';
import { scheduleSynthNote, silenceScheduledNotes } from './synth';
import { DRUM_VOICES } from './voices';
import { bassNote } from './bassVoice';
import { swingDelay } from './swing';
import { loopIndex } from '@/theory/grid';
import { useTransport } from '@/store/transport';
import { useSynthLoop } from '@/store/synthLoop';
import { drumOutputGain, useDrums } from '@/store/drums';
import { playKeys, type PlayKey, type SynthLoopNote } from '@/content/synths';
import { SCALES } from '@/theory/scales';
import { DRUM_ROW_IDS, type DrumHits, type DrumRow } from '@/content/drumPatterns';

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

/** Notes are held for this share of their length, so repeated notes are heard as separate. */
export const GATE = 0.9;

/** How long a note of `len` 16ths is held, in seconds. */
export const holdSeconds = (len: number, bpm: number): number =>
  Math.max(0.03, len * sixteenth(bpm) * GATE);

/** Anything with notes: a pattern from SYNTH_LOOPS, or the edited loop in the store. */
type HasNotes = { notes: readonly SynthLoopNote[] };

/** The "Play it" keys for the transport's key and scale, read now (never a stale copy). */
export function currentPlayKeys(): PlayKey[] {
  const { root, scaleIndex } = useTransport.getState();
  return playKeys(root, (SCALES[scaleIndex] ?? SCALES[0]!).intervals);
}

/**
 * The notes that start on a step, as MIDI numbers (before the synth's octave switch), played on
 * `keys`: the "Play it" keys of the current key.
 */
export function notesStartingAt(
  loop: HasNotes,
  step: number,
  keys: readonly PlayKey[],
): { midi: number; len: number }[] {
  const out: { midi: number; len: number }[] = [];
  for (const n of loop.notes) {
    const key = keys[n.key];
    if (n.step === step && key) out.push({ midi: key.midi, len: n.len });
  }
  return out;
}

/** Which "Play it" keys are down on a step: every note that has started and not yet ended. */
export function keysDownAt(loop: HasNotes, step: number): number[] {
  return loop.notes.filter((n) => step >= n.step && step < n.step + n.len).map((n) => n.key);
}

/** A step as scheduled: its number and when it starts on the audio clock. */
export interface LoopMark {
  step: number;
  time: number;
}

/** The step that is sounding at `now`, or null before the first one starts. */
export function stepAt(now: number, marks: readonly LoopMark[]): number | null {
  // Marks run ahead of `now` (they are scheduled early), so take the latest one already started.
  let cur: LoopMark | undefined;
  for (const m of marks) if (m.time <= now && (!cur || m.time >= cur.time)) cur = m;
  return cur ? cur.step : null;
}

// ---------------------------------------------------------------------------
// Playing along: drums and bass (pure parts)
// ---------------------------------------------------------------------------

/** The drums and bass sit under the synth: their bus plays at this level. */
export const BACKING_LEVEL = 0.55;

/**
 * The drum rows that hit on a step. `hits` is the Drums page grid, which may be 1 to 4 bars
 * long, so the loop's bar count picks the bar.
 */
export function drumRowsAt(hits: DrumHits, bars: number, bar: number, step: number): DrumRow[] {
  const i = loopIndex(bar, step, bars);
  return DRUM_ROW_IDS.filter((row) => hits[row][i]);
}

/**
 * The bass that plays along: the root of the key between the beats (the "and" of each beat), an
 * octave below the lowest key, so it always fits whatever the keys play.
 */
export const BACKING_BASS = {
  steps: [2, 6, 10, 14],
  /** Length in 16ths. */
  len: 2,
  /** Index into BASS_SOUNDS: Round, which small speakers can still play. */
  sound: 1,
} as const;

/** The bass note that starts on a step, if any: the root of `keys`, an octave down. */
export function backingBassAt(
  step: number,
  keys: readonly PlayKey[],
): { midi: number; len: number } | null {
  const root = keys[0];
  return root && (BACKING_BASS.steps as readonly number[]).includes(step)
    ? { midi: root.midi - 12, len: BACKING_BASS.len }
    : null;
}

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

const ID = 'synth-loop';

let scheduler: StepScheduler | null = null;
let clock: AudioContext | null = null;
/** Recently scheduled steps, so the UI can tell which one is heard now. */
let marks: LoopMark[] = [];
/** Where the drums and bass play, made for each run so stopping can silence them at once. */
let backing: GainNode | null = null;

/** Stop the loop and fade out its notes, with the drums and bass. */
export function stopSynthLoop(): void {
  releasePlayback(ID);
  scheduler?.stop();
  scheduler = null;
  if (backing && clock) {
    // Hits already scheduled a moment ahead play into a silent bus.
    backing.gain.cancelScheduledValues(clock.currentTime);
    backing.gain.setTargetAtTime(0, clock.currentTime, 0.01);
  }
  backing = null;
  clock = null;
  marks = [];
  silenceScheduledNotes();
  if (useSynthLoop.getState().running) useSynthLoop.getState().setRunning(false);
}

/** Start the loop from the top of the bar. Call from a click: it may create the AudioContext. */
export function startSynthLoop(): void {
  const ac = getAudioContext();
  if (!ac) return;
  stopSynthLoop();
  claimPlayback(ID, stopSynthLoop);
  clock = ac;
  const bus = ac.createGain();
  bus.gain.value = BACKING_LEVEL;
  bus.connect(masterBus(ac));
  backing = bus;
  const sched = new StepScheduler({
    now: () => ac.currentTime,
    stepDuration: () => sixteenth(useTransport.getState().bpm),
    onStep: (step, bar, time) => {
      // A late tick from a scheduler that has since been replaced: ignore it.
      if (scheduler !== sched) return;
      marks.push({ step, time });
      if (marks.length > 32) marks.shift();
      // Read everything fresh: the notes, the toggles, the tempo and the Drums page.
      const loop = useSynthLoop.getState();
      const bpm = useTransport.getState().bpm;
      const drums = useDrums.getState();
      // With the drums on, everything follows their swing so the parts lock together.
      const at = time + (loop.drums ? swingDelay(step, sixteenth(bpm), drums.swing) : 0);
      try {
        // The key is read on every step too, so changing it mid-loop is heard at once.
        const keys = currentPlayKeys();
        for (const n of notesStartingAt(loop, step, keys)) {
          scheduleSynthNote(n.midi, at, holdSeconds(n.len, bpm));
        }
        if (loop.drums) {
          for (const row of drumRowsAt(drums.hits, drums.bars, bar, step)) {
            DRUM_VOICES[row](ac, at, drumOutputGain(drums, row), bus);
          }
        }
        const low = loop.bass ? backingBassAt(step, keys) : null;
        if (low) {
          bassNote(ac, at, low.midi, holdSeconds(low.len, bpm), BACKING_BASS.sound, bus);
        }
      } catch (e) {
        console.error(e);
      }
    },
  });
  scheduler = sched;
  useSynthLoop.getState().setRunning(true);
  sched.start();
}

/** Starts the loop, or stops it if it is running. */
export function toggleSynthLoop(): void {
  if (scheduler) stopSynthLoop();
  else startSynthLoop();
}

/** The step sounding right now, for a rAF loop that lights the keys. Null when stopped. */
export function synthLoopStep(): number | null {
  return clock ? stepAt(clock.currentTime, marks) : null;
}
