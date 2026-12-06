/**
 * @file src/components/bass/BassMidiExport.tsx
 * @author Asifur Rahman
 * @description The "Download .mid" button for the bassline. It writes the real notes for the
 * current key and chord loop, at the current tempo.
 */
'use client';

import { currentBassHarmony } from '@/audio/engine';
import { barsTag, downloadMidi, encodeMidi } from '@/lib/midi';
import { bassMidiNotes, exportBars } from '@/theory/bassline';
import { slug } from '@/components/chords/midiNames';
import { BASSLINE_COPY } from '@/content/bassline';
import { useBass } from '@/store/bass';
import { useTransport } from '@/store/transport';

/** Download the bassline as a .mid file, with the real notes for the key and the chord loop. */
export function BassMidiExport() {
  const download = () => {
    // Read the stores now, so the file matches what is playing.
    const t = useTransport.getState();
    const b = useBass.getState();
    const harmony = currentBassHarmony();
    const bars = exportBars(b.bars, harmony.roots.length, harmony.changeEvery);
    const key = slug(t.root, t.scaleIndex);
    downloadMidi(
      encodeMidi(bassMidiNotes(b.line, harmony, bars), {
        bpm: t.bpm,
        name: `Bass ${key}`,
        lengthSteps: bars * 16,
      }),
      `onebar-bass-${key}-${barsTag(bars)}`,
    );
  };

  return (
    <button
      type="button"
      className="opt opt-ghost"
      onClick={download}
      title={BASSLINE_COPY.downloadTitle}
    >
      {BASSLINE_COPY.download}
    </button>
  );
}
