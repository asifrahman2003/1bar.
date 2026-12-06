/**
 * @file src/components/drums/DrumMidiExport.tsx
 * @author Asifur Rahman
 * @description The "Download .mid" button for the drum machine. It writes every bar of the current
 * beat on MIDI channel 10, mapped to a Drum Rack's default pads.
 */
'use client';

import { DRUM_PATTERNS } from '@/content/drumPatterns';
import { barsTag, downloadMidi, drumHitNotes, encodeMidi } from '@/lib/midi';
import { useDrums } from '@/store/drums';
import { useTransport } from '@/store/transport';

/** Download the current (edited) beat, every bar of it, as a .mid file for a Drum Rack in Live. */
export function DrumMidiExport() {
  const download = () => {
    const d = useDrums.getState();
    const bpm = useTransport.getState().bpm;
    const name = DRUM_PATTERNS[d.patternIndex]?.name ?? 'Beat';
    const file = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadMidi(
      encodeMidi(drumHitNotes(d.hits), {
        bpm,
        name: `Drums ${name}`,
        channel: 9,
        lengthSteps: d.bars * 16,
      }),
      `onebar-drums-${file}-${barsTag(d.bars)}`,
    );
  };

  return (
    <button
      type="button"
      className="opt opt-ghost"
      onClick={download}
      title="The whole loop, straight (no swing). Drop it on a Drum Rack: kick C1, perc C#1, snare D1, clap D#1, closed hat F#1, shaker G#1, open hat A#1. Add swing in Live with a groove."
    >
      Download .mid
    </button>
  );
}
