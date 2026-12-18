/**
 * @file src/components/bass/BassMidiExport.tsx
 * @author Asifur Rahman
 * @description The "Download .mid" button for the bassline, in the builder's title bar. It writes the real notes for the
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
import { Button } from '@/components/v3';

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
    // Sits in the panel's title bar, so it shows ".mid" and is named in full.
    <Button
      size="sm"
      variant="ghost"
      icon="download"
      aria-label={BASSLINE_COPY.download}
      title={BASSLINE_COPY.downloadTitle}
      onClick={download}
      className="-mr-2 h-[26px]"
    >
      .mid
    </Button>
  );
}
