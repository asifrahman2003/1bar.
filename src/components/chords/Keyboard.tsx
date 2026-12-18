/**
 * @file src/components/chords/Keyboard.tsx
 * @author Asifur Rahman
 * @description The piano keyboard used on the Chords page. Exports `Keyboard`, plus `keyboardRange`
 * and `keyboardSpan` for sizing it to fit a set of notes.
 *
 * Octave numbers follow Ableton Live: MIDI 60 is C3.
 */
'use client';

import { midiLabel, octaveOf } from '@/theory/notes';
import { previewChord } from '@/audio/engine';

const WHITE_SEMIS = [0, 2, 4, 5, 7, 9, 11];

interface KeyboardProps {
  /** Lowest C on the keyboard (MIDI). */
  from?: number;
  octaves?: number;
  compact?: boolean;
  /** MIDI note → label for highlighted keys. */
  highlight: ReadonlyMap<number, string>;
}

/** Piano, two octaves by default. Highlighted keys show their note name; any key plays on click. */
export function Keyboard({ from = 48, octaves = 2, compact = false, highlight }: KeyboardProps) {
  const whites: { midi: number }[] = [];
  const blacks: { midi: number; left: number }[] = [];
  const totalWhites = octaves * 7;
  for (let o = 0; o < octaves; o++) {
    WHITE_SEMIS.forEach((semi, wi) => {
      const midi = from + o * 12 + semi;
      whites.push({ midi });
      // No black key after E and B. Its left edge is a percentage, so the keyboard scales freely.
      if (wi !== 2 && wi !== 6)
        blacks.push({ midi: midi + 1, left: ((o * 7 + wi + 1) / totalWhites) * 100 });
    });
  }
  const last = from + octaves * 12 - 1;
  // A black key is about 0.6 of a white key wide, whatever the number of octaves.
  const blackWidth = (0.616 * 100) / totalWhites;
  const range = `${midiLabel(from, 'C')} to ${midiLabel(last, 'B')}`;

  return (
    // A size container: the keys' height below follows the keyboard's own width.
    <div className="@container">
      <div
        role="img"
        aria-label={`Piano keyboard, ${range}, with ${[...highlight.values()].join(' ') || 'no notes'} highlighted`}
        className="relative flex gap-[2px]"
        // White keys keep a piano's shape (four times taller than wide) as the keyboard widens,
        // instead of turning squat; 180px is the floor for phones, 260px the ceiling. Not
        // aspect-ratio: with a max-height that would narrow the keyboard instead.
        style={{
          height: compact ? 136 : `clamp(180px, calc(100cqw * 4 / ${totalWhites}), 260px)`,
        }}
      >
        {/* The keys are a mouse and touch extra: the role="img" label above already names the
            highlighted notes, so the keys stay out of the tab order and the accessibility tree. */}
        {whites.map(({ midi }) => {
          const hit = highlight.get(midi);
          return (
            <button
              key={midi}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => previewChord([midi], 0.6)}
              className="flex min-w-0 flex-1 items-end justify-center rounded-b-[3px] pb-2 font-mono text-[12px] font-bold text-bg transition-colors"
              style={{ background: hit ? 'var(--color-amber)' : '#E4E4E4' }}
            >
              {hit ?? ''}
            </button>
          );
        })}
        {blacks.map(({ midi, left }) => {
          const hit = highlight.get(midi);
          return (
            <button
              key={midi}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => previewChord([midi], 0.6)}
              className="absolute top-0 flex h-[60%] items-end justify-center rounded-b-[3px] border-2 border-t-0 border-panel pb-1.5 font-mono text-[11px] font-bold text-bg"
              style={{
                left: `${left - blackWidth / 2}%`,
                width: `${blackWidth}%`,
                background: hit ? 'var(--color-amber)' : '#111',
              }}
            >
              {hit ?? ''}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[12px] text-dim">
        <span>C{octaveOf(from)}</span>
        <span>C{octaveOf(from + 12)}</span>
        <span>B{octaveOf(last)}</span>
      </div>
    </div>
  );
}

export const keyboardRange = (from = 48, octaves = 2) =>
  `${midiLabel(from, 'C')} to ${midiLabel(from + octaves * 12 - 1, 'B')}`;

/** Lowest C and octave count that fit every note given, two octaves at least. */
export function keyboardSpan(notes: readonly number[]): { from: number; octaves: number } {
  if (!notes.length) return { from: 48, octaves: 2 };
  const from = 12 * Math.floor(Math.min(...notes) / 12);
  const octaves = Math.max(2, Math.ceil((Math.max(...notes) + 1 - from) / 12));
  return { from, octaves };
}
