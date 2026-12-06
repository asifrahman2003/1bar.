/**
 * @file src/components/chords/ScaleOrChord.tsx
 * @author Asifur Rahman
 * @description The "scale or chord?" explainer on the Chords page. Exports `ScaleOrChord`, which
 * lights the selected chord's notes inside the current scale.
 */
'use client';

import { useChords } from '@/store/chords';
import { SCALE_VS_CHORD as COPY } from '@/content/chords';
import type { Chord } from '@/theory/chords';
import { useKey } from './useKey';

/**
 * "Start on F: F A C. That is F." Triads, 7ths and 9ths are every other note from the root;
 * add9 adds a note to the triad, and sus2 or sus4 swaps the 3rd for the 2nd or the 4th.
 */
function exampleFor(names: readonly string[], d: number, chord: Chord): string {
  const at = (steps: number) => names[(d + steps) % 7] ?? '';
  const start = at(0);
  const triad = [at(0), at(2), at(4)].join(' ');
  switch (chord.type) {
    case 'add9':
      return COPY.exampleAdd(start, triad, at(1), chord.name);
    case 'sus2':
    case 'sus4':
      return COPY.exampleSus(
        start,
        triad,
        at(2),
        chord.tones[1] ?? '',
        chord.tones.join(' '),
        chord.name,
      );
    default:
      return COPY.example(start, chord.tones.join(' '), chord.name);
  }
}

/**
 * The difference between a scale and a chord, shown in the current key: the scale's notes in a
 * row, with the notes of the selected chord lit. The chord is every other note from its root,
 * with the chord type's change (an added 9th, a sus note) spelled out.
 */
export function ScaleOrChord() {
  const k = useKey();
  const degree = useChords((s) => s.degree);
  const has = k.chords.length === 7;
  const d = Math.min(degree, 6);
  const chord = has ? k.chords[d] : undefined;
  // The chord's notes in stacking order (root first), without the doubled root.
  const inChord = (chord?.tones ?? []).map((n) => k.names.indexOf(n));
  const example = chord ? exampleFor(k.names, d, chord) : '';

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
            ? `The notes of ${k.title}: ${k.names.join(' ')}. ${example}`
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
          <span className="hl">{example}</span> <span className="text-dim">{COPY.seven}</span>
        </p>
      ) : null}
      <p className="m-0 text-[14px] text-dim">
        <strong className="font-semibold text-ink">{COPY.liveLead}</strong> {COPY.live}
      </p>
    </section>
  );
}
