/**
 * @file src/components/reference/store.ts
 * @author Asifur Rahman
 * @description The Zustand store for the Reference page: one slot each for the reference track and
 * your bounce, holding the file, analysis progress, results and the tempo in use. Exports
 * useReference and the Slot type.
 *
 * Each slot runs at most one analysis at a time. Loading a new file or clearing the slot aborts the
 * job in progress, and every await checks that its job is still live before writing, so a slow,
 * stale analysis can never overwrite a newer one.
 */
'use client';

import { create } from 'zustand';
import { FREQ_BANDS } from '@/content/synths';
import { NOTICES, STAGE_LABELS, type SlotId } from '@/content/reference';
import type { AnalysisResult } from '@/lib/analysis/analyse';
import {
  barFeatures,
  chooseDownbeat,
  detectSections,
  type BarFeatures,
  type Segment,
} from '@/lib/analysis/sections';
import { DecodeError, decodeAudio, runAnalysis } from '@/lib/analysis/runAnalysis';

export interface Slot {
  status: 'empty' | 'working' | 'done' | 'error';
  fileName: string;
  /** 0–1 across decoding and analysis. */
  progress: number;
  stage: string;
  error: string | null;
  notices: string[];
  result: AnalysisResult | null;
  /** The tempo in use: detected, or corrected with ×2 / ÷2. */
  bpm: number;
  bars: BarFeatures | null;
  sections: Segment[];
}

const EMPTY: Slot = {
  status: 'empty',
  fileName: '',
  progress: 0,
  stage: '',
  error: null,
  notices: [],
  result: null,
  bpm: 0,
  bars: null,
  sections: [],
};

interface ReferenceState {
  slots: Record<SlotId, Slot>;
  /** Line the spectra up by LUFS instead of each by its own peak. */
  matchLoudness: boolean;
  load: (id: SlotId, file: File) => Promise<void>;
  clear: (id: SlotId) => void;
  setBpm: (id: SlotId, bpm: number) => void;
  setMatchLoudness: (on: boolean) => void;
}

/** Decoding takes this share of the progress bar; the analysis the rest. */
const DECODE_SHARE = 0.12;

/** The analysis in progress for each slot. Kept outside the store: it is not view state. */
const jobs: Partial<Record<SlotId, AbortController>> = {};

/** The Reference page store: both slots and the spectrum's match-loudness option. */
export const useReference = create<ReferenceState>()((set, get) => {
  // Replaces one slot with a new object, so selectors on the other slot keep their reference.
  const patch = (id: SlotId, p: Partial<Slot>) =>
    set((s) => ({ slots: { ...s.slots, [id]: { ...s.slots[id], ...p } } }));

  return {
    slots: { reference: EMPTY, bounce: EMPTY },
    matchLoudness: true,

    load: async (id, file) => {
      jobs[id]?.abort();
      const job = new AbortController();
      jobs[id] = job;
      // False once a newer load or a clear has replaced this job: check after every await.
      const live = () => !job.signal.aborted;
      patch(id, {
        ...EMPTY,
        status: 'working',
        fileName: file.name,
        stage: STAGE_LABELS.decoding,
        progress: 0.02,
      });
      try {
        const audio = await decodeAudio(file);
        if (!live()) return;
        if (!audio.channels.length || audio.channels[0]!.length === 0) {
          patch(id, { status: 'error', error: NOTICES.empty });
          return;
        }
        const notices: string[] = [];
        if (audio.truncated) notices.push(NOTICES.truncated(Math.round(audio.duration / 60)));
        if (audio.channelCount === 1) notices.push(NOTICES.mono);
        patch(id, { progress: DECODE_SHARE, stage: STAGE_LABELS.loudness, notices });

        const result = await runAnalysis(
          {
            channels: audio.channels,
            sampleRate: audio.sampleRate,
            bands: FREQ_BANDS.map((b) => ({ lo: b.lo, hi: b.hi })),
          },
          (f, stage) => {
            if (live())
              patch(id, {
                progress: DECODE_SHARE + (1 - DECODE_SHARE) * f,
                stage: STAGE_LABELS[stage],
              });
          },
          job.signal,
        );
        if (!live()) return;
        patch(id, {
          status: 'done',
          progress: 1,
          result,
          bpm: result.tempo.bpm,
          bars: result.bars,
          sections: result.sections,
        });
      } catch (err) {
        if (!live()) return;
        const type = file.type;
        const error =
          err instanceof DecodeError
            ? type && !type.startsWith('audio/') && !type.startsWith('video/')
              ? NOTICES.notAudio
              : NOTICES.decodeError
            : NOTICES.failed;
        patch(id, { status: 'error', error });
      } finally {
        if (jobs[id] === job) delete jobs[id];
      }
    },

    clear: (id) => {
      jobs[id]?.abort();
      delete jobs[id];
      patch(id, EMPTY);
    },

    setBpm: (id, bpm) => {
      const slot = get().slots[id];
      const r = slot.result;
      if (!r || bpm <= 0) return;
      const downbeat = chooseDownbeat(r.frames, bpm, r.downbeat, r.duration);
      const bars = barFeatures(r.frames, bpm, downbeat, r.duration);
      patch(id, { bpm, bars, sections: detectSections(bars) });
    },

    setMatchLoudness: (on) => set({ matchLoudness: on }),
  };
});
