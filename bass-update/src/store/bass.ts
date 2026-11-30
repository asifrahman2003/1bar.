import { create } from 'zustand';

export interface BassState {
  /** Index into BASS_PATTERNS. */
  patternIndex: number;
  /** Index into BASS_SOUNDS. */
  soundIndex: number;
  /** Play the chord loop with the bass. */
  chordsOn: boolean;
  /** Dip the bass on every kick, like a sidechain. */
  duck: boolean;
  set: (patch: Partial<Omit<BassState, 'set'>>) => void;
}

export const useBass = create<BassState>()((set) => ({
  patternIndex: 1,
  soundIndex: 2,
  chordsOn: true,
  duck: true,
  set: (patch) => set(patch),
}));
