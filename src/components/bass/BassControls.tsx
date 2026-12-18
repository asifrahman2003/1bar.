/**
 * @file src/components/bass/BassControls.tsx
 * @author Asifur Rahman
 * @description The Bass page's play row: Drums, Chords and Duck under kick toggles, and the Play
 * bassline button, always the right-most control. Exports BassControls.
 */
'use client';

import { togglePlayback } from '@/audio/engine';
import { Button } from '@/components/v3';
import { useBass } from '@/store/bass';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';

/** Drums, Chords and Duck under kick toggles, then Play bassline. */
export function BassControls() {
  const chordsOn = useBass((s) => s.chordsOn);
  const duckOn = useBass((s) => s.duck);
  const drumsOn = useChords((s) => s.drumsInLoop);
  const playing = useTransport((s) => s.mode === 'bass');

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button pressed={drumsOn} onClick={() => useChords.getState().set({ drumsInLoop: !drumsOn })}>
        Drums
      </Button>
      <Button pressed={chordsOn} onClick={() => useBass.getState().set({ chordsOn: !chordsOn })}>
        Chords
      </Button>
      <Button pressed={duckOn} onClick={() => useBass.getState().set({ duck: !duckOn })}>
        Duck under kick
      </Button>
      {/* Play stays the right-most control, also when the row wraps. */}
      <Button
        variant="primary"
        className="ml-auto"
        aria-pressed={playing}
        onClick={() => togglePlayback('bass')}
      >
        {playing ? 'Stop' : 'Play bassline'}
      </Button>
    </div>
  );
}
