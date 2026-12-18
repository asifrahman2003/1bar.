/**
 * @file src/components/chords/MidiExport.tsx
 * @author Asifur Rahman
 * @description The "Download .mid" button for the chord loop and the melody sketch. Exports
 * `MidiExport`; the encoding itself lives in `src/lib/midi.ts`.
 */
'use client';

import { Button } from '@/components/v3';
import { currentChordLoop, currentLoop } from '@/audio/engine';
import { activeLoopNotes, barsTag, downloadMidi, encodeMidi, melodyNotes } from '@/lib/midi';
import { melodyRowMidis } from '@/theory/melody';
import { SCALES } from '@/theory/scales';
import { slug } from './midiNames';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';

/** Download the chord loop or the melody as a .mid file to drag into Live. */
export function MidiExport({ what }: { what: 'loop' | 'melody' }) {
  const download = () => {
    // Read the stores now, so the file matches what is playing.
    const t = useTransport.getState();
    const c = useChords.getState();
    const scale = SCALES[t.scaleIndex]!;
    const key = slug(t.root, t.scaleIndex);
    if (what === 'loop') {
      // The progression and rhythm that play, edited or not: one full pass, at least one bar.
      const { notes } = activeLoopNotes(currentChordLoop(), currentLoop());
      downloadMidi(
        encodeMidi(notes, { bpm: t.bpm, name: `Chords ${key}` }),
        `onebar-chords-${key}`,
      );
    } else {
      const midis = melodyRowMidis(t.root, scale.intervals);
      // Every bar of the melody, 16 steps each.
      const steps = c.melody
        .slice(0, c.melodyBars * 16)
        .map((row) => (row >= 0 ? (midis[row] ?? null) : null));
      downloadMidi(
        encodeMidi(melodyNotes(steps), {
          bpm: t.bpm,
          name: `Melody ${key}`,
          lengthSteps: c.melodyBars * 16,
        }),
        `onebar-melody-${key}-${barsTag(c.melodyBars)}`,
      );
    }
  };

  return (
    <Button
      size="sm"
      icon="download"
      onClick={download}
      title="Download a MIDI clip. Drag it onto a MIDI track in Live."
      className="self-start"
    >
      {what === 'loop' ? 'Download loop .mid' : 'Download melody .mid'}
    </Button>
  );
}
