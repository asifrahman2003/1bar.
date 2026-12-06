/**
 * @file src/lib/analysis/analyse.ts
 * @author Asifur Rahman
 * @description Runs every analysis on one decoded track: loudness, spectrum and bands, key,
 * tempo, downbeat and sections.
 *
 * Pure: takes channel data and a sample rate, so it runs in the Web Worker, on the main thread
 * as a fallback, and in Node tests.
 */
import { measureLoudness, type LoudnessResult } from './loudness';
import { bandLevels, smoothSpectrum, spectralPass, type FrameFeatures } from './spectrum';
import { addChroma, estimateKey, type KeyGuess } from './key';
import { estimateTempo, onsetEnvelope, type TempoResult } from './tempo';
import {
  barFeatures,
  chooseDownbeat,
  detectSections,
  type BarFeatures,
  type Segment,
} from './sections';

/** A decoded track, plus the bands to measure. */
export interface AnalysisInput {
  /** One or two channels. A mono file is measured as if it plays on both speakers. */
  channels: Float32Array[];
  sampleRate: number;
  /** Band edges for the band levels, e.g. the frequency map's seven bands. */
  bands: readonly { lo: number; hi: number }[];
}

/** Everything measured about one track. */
export interface AnalysisResult {
  /** Length in seconds. */
  duration: number;
  sampleRate: number;
  channelCount: number;
  loudness: LoudnessResult;
  /** 1/6-octave smoothed average spectrum on a log grid, in dB (not normalised). */
  spectrum: { freqs: number[]; db: number[] };
  /** Total power in each band from `AnalysisInput.bands`, in dB. */
  bands: number[];
  tempo: TempoResult;
  /** All 24 keys, best first. */
  keys: KeyGuess[];
  /** Energy per pitch class (C to B) over the whole track, before normalising. */
  chroma: number[];
  /** Time of the beat taken as bar 1, beat 1, in seconds. */
  downbeat: number;
  /** Long-window frame features, kept so sections can be redone when the tempo changes. */
  frames: FrameFeatures;
  bars: BarFeatures;
  sections: Segment[];
}

/** The analysis stages, in order, as reported to the progress bar. */
export type Stage = 'loudness' | 'spectrum' | 'tempo' | 'sections';

/** Share of the work each stage takes, for one progress bar. */
const WEIGHTS: Record<Stage, [number, number]> = {
  loudness: [0, 0.3],
  spectrum: [0.3, 0.7],
  tempo: [0.7, 0.97],
  sections: [0.97, 1],
};

/** Averages channels into one. */
export function mixToMono(channels: readonly Float32Array[]): Float32Array {
  const first = channels[0];
  if (!first) return new Float32Array(0);
  if (channels.length === 1) return first;
  const out = new Float32Array(first.length);
  const g = 1 / channels.length;
  for (const ch of channels) for (let i = 0; i < out.length; i++) out[i] = out[i]! + ch[i]! * g;
  return out;
}

/**
 * Analyses a track. `onProgress` gets 0–1 overall and the current stage. `pause` is
 * awaited between stages, so a main-thread fallback can let the page repaint.
 */
export async function analyse(
  input: AnalysisInput,
  onProgress?: (fraction: number, stage: Stage) => void,
  pause: () => Promise<void> = async () => {},
): Promise<AnalysisResult> {
  const { channels, sampleRate } = input;
  const length = channels[0]?.length ?? 0;
  // Maps a stage's own 0–1 progress into its slice of the overall bar.
  const at = (stage: Stage) => (f: number) => {
    const [a, b] = WEIGHTS[stage];
    onProgress?.(a + (b - a) * f, stage);
  };

  // Loudness is defined for stereo: a mono file is fed to both channels.
  const stereo = channels.length === 1 ? [channels[0]!, channels[0]!] : channels.slice(0, 2);
  const loudness = measureLoudness(stereo, sampleRate, at('loudness'));
  await pause();

  const mono = mixToMono(channels.slice(0, 2));
  // One pass over the spectrum feeds the average spectrum, the frame features and the chroma.
  const chroma = new Float64Array(12);
  const pass = spectralPass(mono, sampleRate, {
    perFrame: (p, binHz) => addChroma(chroma, p, binHz),
    onProgress: at('spectrum'),
  });
  await pause();

  const tempo = estimateTempo(onsetEnvelope(mono, sampleRate, at('tempo')));
  await pause();

  const duration = length / sampleRate;
  const downbeat = chooseDownbeat(pass.frames, tempo.bpm, tempo.firstBeat, duration);
  const bars = barFeatures(pass.frames, tempo.bpm, downbeat, duration);
  const sections = detectSections(bars);
  at('sections')(1);

  return {
    duration,
    sampleRate,
    channelCount: channels.length,
    loudness,
    spectrum: smoothSpectrum(pass.avgPower, pass.binHz),
    bands: bandLevels(pass.avgPower, pass.binHz, input.bands),
    tempo,
    keys: estimateKey(chroma),
    chroma: Array.from(chroma),
    downbeat,
    frames: pass.frames,
    bars,
    sections,
  };
}
