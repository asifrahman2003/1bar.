'use client';

import { useChords } from '@/store/chords';
import { SCALE_VS_CHORD as COPY } from '@/content/chords';
import { useKey } from './useKey';

/**
 * The difference between a scale and a chord, shown in the current key: the scale's notes in a
 * row, with the notes of the selected chord lit. The chord is every other note from its root.
 */
export function ScaleOrChord() {
  const k = useKey();
  const degree = useChords((s) => s.degree);
  const has = k.chords.length === 7;
  const d = Math.min(degree, 6);
  const chord = has ? k.chords[d] : undefined;
  // The chord's notes in stacking order (root first), without the doubled root.
  const stackedNames = chord ? [...new Set(chord.noteNames)] : [];
  const inChord = stackedNames.map((n) => k.names.indexOf(n));
  const stacked = stackedNames.join(' ');

  return (
    <section
      aria-label={COPY.title}
      className="flex flex-col gap-3 rounded-[4px] border border-line bg-panel p-4 sm:p-5"
    >
      <h2 className="font-sans text-[16px] font-semibold tracking-normal">{COPY.title}</h2>
      <div className="grid gap-x-8 gap-y-3 min-[821px]:grid-cols-2">
        <p className="m-0 text-[15px] text-dim">
          <strong className="font-semibold text-ink">{COPY.scaleLead}</strong>{' '}
          {COPY.scaleBody(k.title, k.names.length)}
        </p>
        <p className="m-0 text-[15px] text-dim">
          <strong className="font-semibold text-ink">{COPY.chordLead}</strong>{' '}
          {has ? COPY.chordBody : COPY.noChords}
        </p>
      </div>
      <div
        role="img"
        aria-label={
          chord
            ? `The notes of ${k.title}: ${k.names.join(' ')}. ${COPY.example(k.names[d] ?? '', stacked, chord.name)}`
            : `The notes of ${k.title}: ${k.names.join(' ')}.`
        }
        className="flex flex-wrap gap-1"
      >
        {k.names.map((n, i) => {
          const on = inChord.includes(i);
          return (
            <span
              key={i}
              className={`grid h-9 min-w-[42px] flex-[1_1_42px] place-items-center rounded-[3px] font-mono text-[14px] font-bold ${on ? 'bg-amber text-bg' : 'bg-raised text-dim'}`}
            >
              {n}
            </span>
          );
        })}
      </div>
      {chord ? (
        <p className="m-0 text-[15px]">
          <span className="hl">{COPY.example(k.names[d] ?? '', stacked, chord.name)}</span>{' '}
          <span className="text-dim">{COPY.seven}</span>
        </p>
      ) : null}
      <p className="m-0 text-[14px] text-dim">
        <strong className="font-semibold text-ink">{COPY.liveLead}</strong> {COPY.live}
      </p>
    </section>
  );
}
