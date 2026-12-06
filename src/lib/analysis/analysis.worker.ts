/**
 * @file src/lib/analysis/analysis.worker.ts
 * @author Asifur Rahman
 * @description Web Worker that runs the analysis off the main thread, so the page stays
 * responsive while a long track is measured.
 *
 * Receives the decoded channels (transferred, not copied) and posts back progress, then the
 * result or an error.
 */
import { analyse, type AnalysisInput, type Stage } from './analyse';

/** Messages the worker posts back to the page. */
export type WorkerMessage =
  | { type: 'progress'; value: number; stage: Stage }
  | { type: 'done'; result: Awaited<ReturnType<typeof analyse>> }
  | { type: 'error'; message: string };

/** The parts of the worker global used here. The app's TS config has DOM types, not WebWorker. */
interface WorkerScope {
  onmessage: ((e: MessageEvent<AnalysisInput>) => void) | null;
  postMessage(message: WorkerMessage): void;
}

const scope = self as unknown as WorkerScope;
/** The last progress value posted, to throttle messages. */
let last = -1;

scope.onmessage = (e) => {
  analyse(e.data, (value, stage) => {
    // About a hundred progress messages per track is plenty.
    if (value - last < 0.01 && value < 1) return;
    last = value;
    scope.postMessage({ type: 'progress', value, stage });
  })
    .then((result) => scope.postMessage({ type: 'done', result }))
    .catch((err: unknown) =>
      scope.postMessage({
        type: 'error',
        message: err instanceof Error ? err.message : String(err),
      }),
    );
};
