/**
 * @file src/components/shell/LoopDock.tsx
 * @author Asifur Rahman
 * @description The Arrangement-style strip under the Write pages: the chord loop as clips, the
 * bassline and the kick under it, a playhead, and buttons to play the loop and download it as a
 * .mid clip. Exports LoopDock.
 *
 * It plays through the shared engine (togglePlayback), which claims playback in
 * src/audio/exclusive.ts, so starting it stops anything else that plays. The .mid file is the same
 * one the Chords page's "Download loop .mid" makes.
 */
'use client';

import { currentChordLoop, currentLoop, togglePlayback } from '@/audio/engine';
import { activeLoopNotes, downloadMidi, encodeMidi } from '@/lib/midi';
import { useBass } from '@/store/bass';
import { useChords } from '@/store/chords';
import { useDrums } from '@/store/drums';
import { useTransport } from '@/store/transport';
import { activeLoop } from '@/theory/loop';
import { diatonicChords } from '@/theory/chords';
import { progressionsFor } from '@/theory/progressions';
import { SCALES } from '@/theory/scales';
import { slug } from '@/components/chords/midiNames';
import { Icon, PlayGlyph } from '@/components/v3/Icon';

/** Clip colours for chords 1–8 of a loop, like Live's clip colours. */
const CLIP = [
  '--color-orange',
  '--color-amber',
  '--color-yellow',
  '--color-lime',
  '--color-green',
  '--color-blue',
  '--color-violet',
  '--color-pink',
];

const LANES = [
  { name: 'Chords', color: '--color-amber' },
  { name: 'Bass', color: '--color-orange' },
  { name: 'Drums', color: '--color-pink' },
];

function downloadLoop() {
  // Read the stores now, so the file matches what is playing.
  const t = useTransport.getState();
  const key = slug(t.root, t.scaleIndex);
  const { notes } = activeLoopNotes(currentChordLoop(), currentLoop());
  downloadMidi(encodeMidi(notes, { bpm: t.bpm, name: `Chords ${key}` }), `onebar-chords-${key}`);
}

export function LoopDock() {
  // One value per selector: arrays come straight from the stores, so their references are stable.
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const mode = useTransport((s) => s.mode);
  const step = useTransport((s) => s.step);
  const bar = useTransport((s) => s.bar);
  const degrees = useChords((s) => s.degrees);
  const rhythm = useChords((s) => s.rhythm);
  const changeEvery = useChords((s) => s.changeEvery);
  const chordType = useChords((s) => s.chordType);
  const progIndex = useChords((s) => s.progIndex);
  const progEdited = useChords((s) => s.progEdited);
  const kick = useDrums((s) => s.hits.k);
  const line = useBass((s) => s.line);

  const scale = SCALES[scaleIndex]!;
  const loop = activeLoop({ degrees, rhythm, changeEvery }, scale);
  const chords = diatonicChords(root, scale, { type: chordType });
  const names = loop.degrees.map((d) => chords[d]?.name ?? '?');
  const title = progEdited ? 'Your loop' : (progressionsFor(scale)[progIndex]?.title ?? 'Loop');

  // One pass of the progression, at least a bar: the clip the .mid download makes.
  const bars = Math.max(1, Math.ceil((names.length * changeEvery) / 16));
  const steps = bars * 16;
  const playing = mode === 'loop' || mode === 'bass' || mode === 'drums';
  const pos = playing && step >= 0 ? (((bar * 16 + step) % steps) + 0.5) / steps : null;

  // Each lane is 20px. On desktop the label column sets the height and the lanes share it; on
  // phones the lanes keep their own height rather than shrinking to their 4px marks.
  const lane = 'relative h-5 min-w-0 flex-1 max-[759px]:flex-none';
  return (
    <section
      aria-label="Loop"
      className="v3-dock flex flex-none items-stretch gap-3 border-t border-line bg-side px-4 py-2 max-[759px]:flex-col max-[759px]:gap-2"
    >
      {/* Lane names beside the lanes at every width, like Live's track headers. */}
      <div className="flex min-w-0 flex-1 items-stretch gap-3 max-[759px]:flex-none">
        <div className="flex w-[52px] flex-none flex-col justify-end gap-1 text-[11px] text-dim">
          <span className="v3-label text-[10px]">Loop</span>
          {LANES.map((l) => (
            <span key={l.name} className="flex h-5 items-center gap-1.5 leading-none">
              <span
                aria-hidden="true"
                className="h-3 w-0.5"
                style={{ background: `var(${l.color})` }}
              />
              {l.name}
            </span>
          ))}
        </div>

        {/* A picture of the loop; the title and the buttons beside it say the same in words. */}
        <div className="relative flex min-w-0 flex-1 flex-col gap-1" aria-hidden="true">
          <div className="flex h-4 font-mono text-[10.5px] text-faint">
            {Array.from({ length: bars }, (_, i) => (
              <span key={i} className="flex-1 border-l border-line-strong pl-1">
                {i + 1}
              </span>
            ))}
          </div>
          <div className={`${lane} flex gap-0.5`}>
            {names.length === 0 ? (
              <span className="flex items-center text-[11.5px] text-faint">
                No chords in {scale.name}: pick a seven-note scale.
              </span>
            ) : (
              names.map((n, i) => (
                <span
                  key={i}
                  className="flex min-w-0 items-center truncate rounded-[2px] px-1.5 text-[11.5px] font-semibold text-on-amber opacity-90"
                  style={{ background: `var(${CLIP[i % CLIP.length]})`, flex: changeEvery }}
                >
                  {n}
                </span>
              ))
            )}
          </div>
          <div className={`${lane} flex`}>
            {Array.from({ length: steps }, (_, s) => (
              <span key={s} className="flex flex-1 items-end justify-center">
                {line[s % line.length] ? (
                  <span className="h-1 w-[70%] rounded-[1px] bg-orange" />
                ) : null}
              </span>
            ))}
          </div>
          <div className={`${lane} flex`}>
            {Array.from({ length: steps }, (_, s) => (
              <span key={s} className="flex flex-1 items-center justify-center">
                {kick[s % kick.length] ? (
                  <span className="h-1 w-[70%] rounded-[1px] bg-pink" />
                ) : null}
              </span>
            ))}
          </div>
          {pos !== null ? (
            <span
              className="pointer-events-none absolute top-0 bottom-0 w-px bg-amber"
              style={{ left: `${pos * 100}%` }}
            />
          ) : null}
        </div>
      </div>

      <div className="flex flex-none flex-col justify-end gap-1.5 max-[759px]:flex-row max-[759px]:items-center max-[759px]:justify-between">
        <span className="text-[12px] text-dim">
          <b className="font-semibold text-ink">{title}</b> · {bars} {bars === 1 ? 'bar' : 'bars'}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => togglePlayback('loop')}
            aria-pressed={mode === 'loop'}
            aria-label={mode === 'loop' ? 'Stop the chord loop' : 'Play the chord loop'}
            disabled={names.length === 0}
            className="v3-btn flex h-[30px] items-center gap-1.5 rounded-[4px] border border-amber bg-amber px-3 text-[13px] font-semibold text-on-amber disabled:opacity-50"
          >
            <PlayGlyph size={10} />
            {mode === 'loop' ? 'Stop' : 'Play'}
          </button>
          <button
            type="button"
            onClick={downloadLoop}
            disabled={names.length === 0}
            aria-label="Download the loop as a MIDI file"
            title="Download a MIDI clip. Drag it onto a MIDI track in Live."
            className="v3-btn flex h-[30px] items-center gap-1.5 rounded-[4px] border border-line-strong bg-raised px-2.5 text-[13px] text-ink hover:border-faint/60 disabled:opacity-50"
          >
            <Icon name="download" size={13} />
            .mid
          </button>
        </div>
      </div>
    </section>
  );
}
