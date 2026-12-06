/**
 * @file src/audio/automationDemo.ts
 * @author Asifur Rahman
 * @description The "Hear it" player for the automation shapes on the Arrange page, plus the pure
 * maths that turns a shape into an AudioParam curve.
 *
 * It holds one saw chord for two bars at the site tempo and lets the shape
 * drive one control: the cutoff of a low-pass filter, or the volume. A soft
 * kick on every beat stays outside the shape, so you can hear where in the bar
 * each move lands, and one more kick marks the downbeat after the two bars.
 *
 * The whole curve is written onto the AudioParam up front, on the audio clock.
 * Nothing is timed with setTimeout except the clean-up at the end.
 */
import { getAudioContext, masterBus } from './context';
import { claimPlayback, releasePlayback } from './exclusive';
import { sampleShape, type ShapeFn } from '@/theory/automation';
import { useTransport } from '@/store/transport';

// ---------------------------------------------------------------------------
// Pure maths
// ---------------------------------------------------------------------------

/** The control the shape drives. */
export type AutomationTarget = 'filter' | 'volume';

/** Every shape plays across two bars. */
export const DEMO_BARS = 2;

/** Beats in a bar of 4/4. */
export const BEATS_PER_BAR = 4;

/** Points in the curve given to the AudioParam. A multiple of 64, so jumps land on a point. */
export const CURVE_POINTS = 512;

/** The filter's range. The shape moves between these, evenly in pitch. */
export const CUTOFF_MIN = 110;
export const CUTOFF_MAX = 7000;

/** Where the filter sits when the shape drives the volume instead. */
export const CUTOFF_OPEN = 2400;

/** Gap between the click and the first sound, in seconds. */
export const LEAD = 0.06;

/** How long the last kick rings after the two bars, in seconds. */
export const TAIL = 0.45;

/** The chord: A minor 7 (A1 A2 C3 E3 G3 in Live's octave numbers). */
export const DEMO_CHORD: readonly number[] = [45, 57, 60, 64, 67];

/** Seconds the shape lasts at a tempo. */
export const demoSeconds = (bpm: number): number => (DEMO_BARS * BEATS_PER_BAR * 60) / bpm;

/** Filter cutoff in hertz for a level from 0 to 1. Equal steps in level are equal steps in pitch. */
export const cutoffHz = (level: number): number =>
  CUTOFF_MIN * (CUTOFF_MAX / CUTOFF_MIN) ** Math.min(1, Math.max(0, level));

/** Gain for a level from 0 to 1. Squared, so half way up sounds about half as loud. */
export const volumeGain = (level: number): number => Math.min(1, Math.max(0, level)) ** 2;

/** The shape as values for the AudioParam it drives. */
export function automationCurve(fn: ShapeFn, target: AutomationTarget): Float32Array {
  const map = target === 'filter' ? cutoffHz : volumeGain;
  return Float32Array.from(sampleShape(fn, CURVE_POINTS), map);
}

/** When each kick plays, in seconds from the start: every beat, plus the downbeat after. */
export function beatOffsets(bpm: number): number[] {
  const beat = 60 / bpm;
  return Array.from({ length: DEMO_BARS * BEATS_PER_BAR + 1 }, (_, i) => i * beat);
}

/** How far through the shape the sound is (0–1), or null before it starts or after it ends. */
export function shapeProgress(now: number, start: number, seconds: number): number | null {
  if (seconds <= 0 || now < start) return null;
  const f = (now - start) / seconds;
  return f > 1 ? null : f;
}

/** Equal temperament: MIDI 69 is A at 440 Hz, and each semitone is a factor of 2^(1/12). */
const midiHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

const OWNER = 'automation';

interface Run {
  id: string;
  ac: AudioContext;
  start: number;
  seconds: number;
  out: GainNode;
  sources: OscillatorNode[];
}

let run: Run | null = null;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());

/** A soft kick: a sine that drops in pitch. Built here so this file needs no other voice. */
function softKick(ac: AudioContext, time: number, level: number, dest: AudioNode): OscillatorNode {
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, time);
  osc.frequency.exponentialRampToValueAtTime(46, time + 0.09);
  amp.gain.setValueAtTime(level, time);
  amp.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
  osc.connect(amp);
  amp.connect(dest);
  osc.start(time);
  osc.stop(time + 0.26);
  return osc;
}

/** Stop the shape that is playing, if any. */
export function stopAutomationDemo(): void {
  releasePlayback(OWNER);
  if (endTimer) clearTimeout(endTimer);
  endTimer = null;
  const was = run;
  run = null;
  if (!was) return;
  const now = was.ac.currentTime;
  try {
    // A short fade so stopping in the middle does not click.
    was.out.gain.cancelScheduledValues(now);
    was.out.gain.setTargetAtTime(0, now, 0.015);
    for (const s of was.sources) {
      try {
        s.stop(now + 0.1);
      } catch {
        // Already stopped.
      }
    }
  } catch (e) {
    console.error(e);
  }
  // Unplug the output once the fade is over.
  setTimeout(() => was.out.disconnect(), 250);
  emit();
}

/** Play a shape across two bars. `id` tells the UI which shape is running. */
export function startAutomationDemo(id: string, fn: ShapeFn, target: AutomationTarget): void {
  const ac = getAudioContext();
  if (!ac) return;
  stopAutomationDemo();
  claimPlayback(OWNER, stopAutomationDemo);

  // The tempo is read now, when the curve is written. The sound is one short pass.
  const bpm = useTransport.getState().bpm;
  const seconds = demoSeconds(bpm);
  const start = ac.currentTime + LEAD;
  const end = start + seconds;

  const out = ac.createGain();
  out.gain.value = 1;
  out.connect(masterBus(ac));
  const current: Run = { id, ac, start, seconds, out, sources: [] };
  run = current;

  try {
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 3;
    const level = ac.createGain();
    const pad = ac.createGain();
    filter.connect(level);
    level.connect(pad);
    pad.connect(out);

    // The shape drives one control. The other one holds still.
    const curve = automationCurve(fn, target);
    const first = curve[0] ?? 0;
    if (target === 'filter') {
      // Set the first value now too: the curve only takes over at `start`.
      filter.frequency.value = first;
      filter.frequency.setValueCurveAtTime(curve, start, seconds);
      level.gain.value = 1;
    } else {
      filter.frequency.value = CUTOFF_OPEN;
      level.gain.value = first;
      level.gain.setValueCurveAtTime(curve, start, seconds);
    }

    // The chord fades in quickly and is cut on the bar line, like a drop.
    pad.gain.setValueAtTime(0, start);
    pad.gain.linearRampToValueAtTime(1, start + 0.02);
    pad.gain.setValueAtTime(1, end);
    pad.gain.linearRampToValueAtTime(0, end + 0.06);

    for (const midi of DEMO_CHORD) {
      // Two saws per note, 12 cents apart, for a wider, chorused sound.
      for (const cents of [-6, 6]) {
        const osc = ac.createOscillator();
        const amp = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = midiHz(midi);
        osc.detune.value = cents;
        // Ten oscillators sum together, so each one is quiet.
        amp.gain.value = 0.05;
        osc.connect(amp);
        amp.connect(filter);
        osc.start(start);
        osc.stop(end + 0.08);
        current.sources.push(osc);
      }
    }

    const beats = beatOffsets(bpm);
    beats.forEach((offset, i) => {
      const downbeatAfter = i === beats.length - 1;
      current.sources.push(softKick(ac, start + offset, downbeatAfter ? 0.6 : 0.34, out));
    });
  } catch (e) {
    console.error(e);
  }

  endTimer = setTimeout(
    () => {
      endTimer = null;
      if (run === current) stopAutomationDemo();
    },
    // Milliseconds: the lead-in, the shape and the last kick's tail.
    (LEAD + seconds + TAIL) * 1000,
  );
  emit();
}

/** Start the shape, or stop it if it is the one already playing. */
export function toggleAutomationDemo(id: string, fn: ShapeFn, target: AutomationTarget): void {
  if (run?.id === id) stopAutomationDemo();
  else startAutomationDemo(id, fn, target);
}

/** Id of the shape that is playing, or null. Stable between changes, for useSyncExternalStore. */
export function automationDemoId(): string | null {
  return run?.id ?? null;
}

/** Subscribe to start and stop. Returns an unsubscribe function. */
export function subscribeAutomationDemo(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Playhead position (0–1 across the drawing) of the playing shape, for a rAF loop. */
export function automationDemoPlayhead(): number | null {
  if (!run) return null;
  return shapeProgress(run.ac.currentTime, run.start, run.seconds);
}
