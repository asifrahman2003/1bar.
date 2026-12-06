/**
 * @file src/audio/snareRollDemo.ts
 * @author Asifur Rahman
 * @description The snare roll on its own, for the Arrange page: the same roll the build-and-drop
 * demo plays, over a quiet kick so you can hear it double in speed against the beat, then one
 * kick where the drop would land. Four bars and a beat; it stops itself.
 *
 * It is short and fixed, so every hit is put on the audio clock up front. The tempo is read
 * once at the start: a roll that changed speed half-way would stop being an example.
 */
import { getAudioContext, masterBus } from './context';
import { claimPlayback, releasePlayback } from './exclusive';
import { kick, noiseHit } from './voices';
import { BUILD_BARS, buildTiming, snareRoll } from './buildDemo';
import { useTransport } from '@/store/transport';

const ID = 'snare-roll';

/** How long the example lasts, in bars: the roll, then one beat for the landing. */
export const ROLL_BARS = BUILD_BARS + 0.25;

/** The kicks under the roll, in bars from the start: every beat for three bars, then the drop. */
export const rollKicks = (): number[] => [
  ...Array.from({ length: 12 }, (_, i) => i / 4),
  BUILD_BARS,
];

/** Where the playhead is, 0…1 across the example, or null when it is not playing. */
export function rollFraction(now: number, start: number, barSeconds: number): number | null {
  const f = (now - start) / (ROLL_BARS * barSeconds);
  return f >= 0 && f <= 1 ? f : null;
}

interface Run {
  ac: AudioContext;
  bus: GainNode;
  start: number;
  bar: number;
}

let run: Run | null = null;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Stops the example and silences hits already scheduled. */
export function stopSnareRoll(): void {
  releasePlayback(ID);
  if (endTimer) clearTimeout(endTimer);
  endTimer = null;
  const was = run;
  run = null;
  if (!was) return;
  // Fade the bus, so hits already on the clock are not heard.
  const now = was.ac.currentTime;
  // setTargetAtTime gives a 10 ms exponential fade with no click; disconnect once it is silent.
  was.bus.gain.setTargetAtTime(0, now, 0.01);
  setTimeout(() => was.bus.disconnect(), 200);
  emit();
}

/** Plays the example once from the start. Call from a user gesture. */
export function startSnareRoll(): void {
  const ac = getAudioContext();
  if (!ac) return;
  stopSnareRoll();
  claimPlayback(ID, stopSnareRoll);
  // A bus of its own, so stopping can fade just this example.
  const bus = ac.createGain();
  bus.connect(masterBus(ac));
  const { bar } = buildTiming(useTransport.getState().bpm);
  const start = ac.currentTime + 0.08;
  const current: Run = { ac, bus, start, bar };
  run = current;
  for (const h of snareRoll()) {
    noiseHit(ac, start + h.at * bar, 'bandpass', h.freq ?? 1800, h.dur ?? 0.08, h.vol, bus);
  }
  rollKicks().forEach((at) => kick(ac, start + at * bar, at === BUILD_BARS ? 1 : 0.45, bus));
  endTimer = setTimeout(
    () => {
      endTimer = null;
      if (run === current) stopSnareRoll();
    },
    // Milliseconds: the start delay plus the example, and 250 ms for the last tail.
    (0.08 + ROLL_BARS * bar) * 1000 + 250,
  );
  emit();
}

/** Starts the example, or stops it if it is playing. */
export function toggleSnareRoll(): void {
  if (run) stopSnareRoll();
  else startSnareRoll();
}

/** True while the example plays. Stable between changes, for useSyncExternalStore. */
export const snareRollPlaying = (): boolean => run !== null;

/** Subscribe to start and stop, for useSyncExternalStore. Returns the unsubscribe function. */
export function subscribeSnareRoll(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Playhead position 0…1 for a rAF loop, or null. */
export function snareRollPlayhead(): number | null {
  return run ? rollFraction(run.ac.currentTime, run.start, run.bar) : null;
}
