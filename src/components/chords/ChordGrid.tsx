'use client';

import { Panel } from '@/components/ui/Panel';
import { midiLabel } from '@/theory/notes';
import { useChords } from '@/store/chords';
import { previewChord, previewSequence } from '@/audio/engine';
import { Keyboard, keyboardRange } from './Keyboard';
import { PlayIcon } from './PlayIcon';
import { useKey } from './useKey';

/** The seven diatonic chords, the selected chord's notes, and the keyboard. */
export function ChordGrid() {
  const k = useKey();
  const degree = useChords((s) => s.degree);
  const seventh = useChords((s) => s.seventh);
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-sans text-[16px] font-semibold tracking-normal">
          {has ? `The seven chords in ${k.title}` : `${k.title} on the keyboard`}
        </h2>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={seventh}
            className="opt opt-ghost"
            onClick={() => set({ seventh: !seventh })}
          >
            7th chords
          </button>
          <button
            type="button"
            aria-pressed={doubleRoot}
            className="opt opt-ghost"
            onClick={() => set({ doubleRoot: !doubleRoot })}
          >
            House stack: octave on top
          </button>
        </div>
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
                <span className="font-display text-[26px] leading-none font-semibold tracking-[-0.02em]">
                  {c.name}
                </span>
                <span
                  className={`font-mono text-[12px] tracking-[0.12em] ${on ? 'text-[#4A2F00]' : 'text-dim'}`}
                >
                  {c.noteNames.slice(0, seventh ? 4 : 3).join(' ')}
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
        meta={keyboardRange()}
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
          <Keyboard highlight={highlight} />
        </div>
      </Panel>
    </section>
  );
}
