/**
 * @file src/lib/analysis/runAnalysis.ts
 * @author Asifur Rahman
 * @description Browser side of the analyser: decodes a file with Web Audio (at 48 kHz, so the
 * published loudness filters apply), then runs the analysis in a Web Worker.
 *
 * Falls back to the main thread, a stage at a time, if workers are unavailable. Nothing leaves
 * the page.
 */
import { analyse, type AnalysisInput, type AnalysisResult, type Stage } from './analyse';
import type { WorkerMessage } from './analysis.worker';

/** Longest stretch analysed, in seconds. */
export const MAX_SECONDS = 15 * 60;
/** Sample rate files are decoded at, in Hz. */
export const ANALYSIS_RATE = 48000;

/** A decoded file, ready for `runAnalysis`. */
export interface DecodedAudio {
  channels: Float32Array[];
  sampleRate: number;
  /** Length of the whole file in seconds, even if only part was kept. */
  duration: number;
  /** True when the file was longer than MAX_SECONDS and was cut. */
  truncated: boolean;
  /** Channels in the file. */
  channelCount: number;
}

/** Thrown when the browser cannot decode the file (unsupported or damaged). */
export class DecodeError extends Error {}

/** Decodes an audio file at 48 kHz and keeps the first two channels and 15 minutes. */
export async function decodeAudio(file: Blob): Promise<DecodedAudio> {
  const data = await file.arrayBuffer();
  // An offline context needs no user gesture and plays nothing. decodeAudioData resamples to
  // the context's rate, so every file arrives at 48 kHz.
  const ctx = new OfflineAudioContext(1, 1, ANALYSIS_RATE);
  let audio: AudioBuffer;
  try {
    audio = await ctx.decodeAudioData(data);
  } catch {
    throw new DecodeError('decode');
  }
  const keep = Math.min(audio.length, Math.round(MAX_SECONDS * audio.sampleRate));
  const channels: Float32Array[] = [];
  for (let c = 0; c < Math.min(2, audio.numberOfChannels); c++) {
    const ch = new Float32Array(keep);
    audio.copyFromChannel(ch, c);
    channels.push(ch);
  }
  return {
    channels,
    sampleRate: audio.sampleRate,
    duration: audio.duration,
    truncated: keep < audio.length,
    channelCount: audio.numberOfChannels,
  };
}

/** Yields to the event loop between stages, so the page can repaint the progress bar. */
const nextTask = () => new Promise<void>((r) => setTimeout(r, 0));

/** The analysis worker, or null where workers are missing or fail to start. */
function createWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  try {
    // This exact `new URL(..., import.meta.url)` form lets the bundler find and build the worker.
    return new Worker(new URL('./analysis.worker.ts', import.meta.url), { type: 'module' });
  } catch {
    return null;
  }
}

/** Runs the analysis in a worker. The channel buffers are transferred, so don't reuse them. */
export function runAnalysis(
  input: AnalysisInput,
  onProgress: (fraction: number, stage: Stage) => void,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  const worker = createWorker();
  if (!worker) return analyse(input, onProgress, nextTask);
  return new Promise((resolve, reject) => {
    const stop = () => {
      worker.terminate();
      reject(new DOMException('Analysis cancelled', 'AbortError'));
    };
    signal?.addEventListener('abort', stop, { once: true });
    const finish = () => {
      signal?.removeEventListener('abort', stop);
      worker.terminate();
    };
    worker.onmessage = (e: MessageEvent<WorkerMessage>) => {
      const m = e.data;
      if (m.type === 'progress') onProgress(m.value, m.stage);
      else if (m.type === 'done') {
        finish();
        resolve(m.result);
      } else {
        finish();
        reject(new Error(m.message));
      }
    };
    worker.onerror = (e) => {
      finish();
      reject(new Error(e.message || 'Worker failed'));
    };
    // Transfer the sample buffers instead of copying them: a long track is hundreds of MB.
    worker.postMessage(
      input,
      input.channels.map((c) => c.buffer as ArrayBuffer),
    );
  });
}
