/**
 * @file src/components/chords/ChordGrid.tsx
 * @author Asifur Rahman
 * @description The "seven chords in this key" section of the Chords page. Exports `ChordGrid`: the
 * chord-type picker, a button per diatonic chord, and a keyboard panel for the selected chord.
 *
 * For scales that do not stack into seven chords it shows the scale itself on the keyboard.
 */
'use client';

import { Panel } from '@/components/ui/Panel';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { CHORD_TYPE_COPY as COPY } from '@/content/chords';
import { midiLabel } from '@/theory/notes';
import { CHORD_TYPES } from '@/theory/chords';
import { useChords } from '@/store/chords';
import { previewChord, previewSequence } from '@/audio/engine';
import { Keyboard, keyboardRange, keyboardSpan } from './Keyboard';
import { PlayIcon } from './PlayIcon';
import { useKey } from './useKey';

const TYPE_OPTIONS = CHORD_TYPES.map((t) => ({ value: t, label: COPY.types[t].label }));

/** The seven diatonic chords, the selected chord's notes, and the keyboard. */
export function ChordGrid() {
  const k = useKey();
  const degree = useChords((s) => s.degree);
  const chordType = useChords((s) => s.chordType);
  const doubleRoot = useChords((s) => s.doubleRoot);
  const set = useChords((s) => s.set);

  const has = k.chords.length === 7;
  const cur = has ? k.chords[Math.min(degree, 6)]! : null;
  // Non-chord scales: show the scale itself on the keyboard.
  const notes = cur
    ? cur.midi.map((m, i) => [m, cur.noteNames[i]!] as const)
    : [
        ...k.scale.intervals.map((iv, i) => [48 + k.root + iv, k.names[i]!] as const),
        [60 + k.root, k.names[0]!] as const,
      ];
  const highlight = new Map<number, string>(notes);
  // Wide enough for every chord in the key (a 9th on a high root needs a third octave),
  // so the keyboard keeps its size while you click through the chords.
  const span = keyboardSpan(has ? k.chords.flatMap((c) => c.midi) : notes.map(([m]) => m));
  const anyFallback = k.chords.some((c) => c.fallback);
  const pianoRoll = notes.map(([m, n]) => midiLabel(m, n)).join(' ');

  const play = () => {
    if (cur) previewChord(cur.midi, 1.6);
    else
      previewSequence(
        notes.map(([m]) => [m]),
        0.2,
        0.45,
      );
  };

  return (
    <section aria-label="Chords in this key" className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-sans text-[16px] font-semibold tracking-normal">
            {has ? `The seven chords in ${k.title}` : `${k.title} on the keyboard`}
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {/* On phones the six types share one row. */}
            <div className="w-full min-[821px]:w-auto">
              <ChoiceGroup
                label={COPY.label}
                options={TYPE_OPTIONS}
                value={chordType}
                onChange={(t) => set({ chordType: t })}
                ghost
                chipClassName="max-[820px]:flex-1 max-[820px]:px-1"
              />
            </div>
            <button
              type="button"
              aria-pressed={doubleRoot}
              className="opt opt-ghost"
              onClick={() => set({ doubleRoot: !doubleRoot })}
            >
              {COPY.houseStack}
            </button>
          </div>
        </div>
        <p className="m-0 text-[14px] text-dim" aria-live="polite">
          <span className="mr-1.5 font-mono text-[11px] tracking-[0.1em] text-blue uppercase">
            {COPY.source}
          </span>
          {COPY.types[chordType].what}
          {has && anyFallback ? ` ${COPY.fallbackNote}` : ''}
        </p>
      </div>

      {has ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(140px,100%),1fr))] gap-1.5">
          {k.chords.map((c, d) => {
            const on = d === degree;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  set({ degree: d });
                  previewChord(c.midi);
                }}
                className={`flex min-h-[124px] flex-col justify-between gap-3 rounded-[4px] border p-3.5 text-left transition-colors ${
                  on ? 'border-amber bg-amber text-bg' : 'border-line bg-panel hover:border-faint'
                }`}
              >
                <span
                  className={`font-mono text-[13px] font-medium ${on ? 'text-[#4A2F00]' : 'text-dim'}`}
                >
                  {c.roman}
                </span>
                <span className="font-display text-[26px] leading-none font-semibold tracking-[-0.02em] [overflow-wrap:anywhere]">
                  {c.name}
                </span>
                <span className="flex flex-col gap-1.5">
                  <span
                    className={`font-mono text-[12px] tracking-[0.12em] ${on ? 'text-[#4A2F00]' : 'text-dim'}`}
                  >
                    {c.tones.join(' ')}
                  </span>
                  {c.fallback ? (
                    <span
                      data-testid={`chord-fallback-${d + 1}`}
                      className={`text-[12px] leading-snug ${on ? 'text-[#4A2F00]' : 'text-dim'}`}
                    >
                      {COPY.why(c.fallback.from, c.root, c.fallback.why)}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="rounded-[4px] border border-dashed border-faint p-4 text-[15px] text-dim">
          {k.scale.name} has {k.scale.intervals.length} notes, so it does not stack into seven
          chords. Use it for melodies and basslines. The keyboard below shows every note in it.
        </p>
      )}

      <Panel
        title="Keyboard"
        meta={keyboardRange(span.from, span.octaves)}
        bodyClassName="flex flex-wrap gap-8 p-4 sm:p-5"
      >
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-3.5">
          <span className="label">
            Selected ·{' '}
            <span className="normal-case">
              {cur ? cur.roman : `${k.scale.intervals.length} notes`}
            </span>
          </span>
          <span className="font-display text-[46px] leading-none font-semibold tracking-[-0.03em]">
            {cur ? cur.name : k.title}
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-[13px] text-dim">Draw in the piano roll</span>
            <span className="font-mono text-[17px] font-bold text-amber">{pianoRoll}</span>
          </div>
          {cur ? (
            <div className="flex flex-col gap-1">
              <span className="text-[13px] text-dim">Bass note</span>
              <span className="text-[15px]">
                <b className="font-mono">{cur.root}</b> ·{' '}
                <span className="hl">when in doubt, play the bottom note of the chord.</span>
              </span>
            </div>
          ) : null}
          {/* Explain sits beside Play chord; its answer, when open, drops to its own line. */}
          <div className="flex flex-wrap items-center gap-2 [&>button]:self-center [&>div]:basis-full [&>div:empty]:hidden">
            <button type="button" className="btn-primary h-[46px]" onClick={play}>
              <PlayIcon />
              {cur ? 'Play chord' : 'Play scale'}
            </button>
          </div>
        </div>
        <div className="min-w-0 flex-[999_1_520px]">
          <Keyboard from={span.from} octaves={span.octaves} highlight={highlight} />
        </div>
      </Panel>
    </section>
  );
}
