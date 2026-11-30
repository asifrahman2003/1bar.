'use client';

import { midiLabel, octaveOf } from '@/theory/notes';
import { previewChord } from '@/audio/engine';

const WHITE_SEMIS = [0, 2, 4, 5, 7, 9, 11];

interface KeyboardProps {
  /** Lowest C on the keyboard (MIDI). */
  from?: number;
  octaves?: number;
  /** MIDI note → label for highlighted keys. */
  highlight: ReadonlyMap<number, string>;
}

/** Two-octave piano. Highlighted keys show their note name; any key plays on click. */
export function Keyboard({ from = 48, octaves = 2, highlight }: KeyboardProps) {
  const whites: { midi: number }[] = [];
  const blacks: { midi: number; left: number }[] = [];
  const totalWhites = octaves * 7;
  for (let o = 0; o < octaves; o++) {
    WHITE_SEMIS.forEach((semi, wi) => {
      const midi = from + o * 12 + semi;
      whites.push({ midi });
      if (wi !== 2 && wi !== 6)
        blacks.push({ midi: midi + 1, left: ((o * 7 + wi + 1) / totalWhites) * 100 });
    });
  }
  const last = from + octaves * 12 - 1;
  const range = `${midiLabel(from, 'C')} to ${midiLabel(last, 'B')}`;

  return (
    <div className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={`Piano keyboard, ${range}, with ${[...highlight.values()].join(' ') || 'no notes'} highlighted`}
        className="relative flex h-[180px] gap-[2px]"
      >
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
              className="absolute top-0 flex h-[108px] items-end justify-center rounded-b-[3px] border-2 border-t-0 border-panel pb-1.5 font-mono text-[11px] font-bold text-bg"
              style={{
                left: `${left - 2.2}%`,
                width: '4.4%',
                background: hit ? 'var(--color-amber)' : '#111',
              }}
            >
              {hit ?? ''}
            </button>
          );
        })}
      </div>
      <div className="flex justify-between font-mono text-[12px] text-dim">
        <span>C{octaveOf(from)}</span>
        <span>C{octaveOf(from + 12)}</span>
        <span>B{octaveOf(last)}</span>
      </div>
    </div>
  );
}

export const keyboardRange = (from = 48, octaves = 2) =>
  `${midiLabel(from, 'C')} to ${midiLabel(from + octaves * 12 - 1, 'B')}`;
