/**
 * @file src/components/chords/ChordGrid.tsx
 * @author Asifur Rahman
 * @description The chord finder's two workspace panels. `ChordsPanel`: the chord-type picker, the
 * House stack toggle, a card per diatonic chord, and why any chord kept its plain version.
 * `KeyboardPanel`: the selected chord's notes, a Play button and the keyboard.
 *
 * For scales that do not stack into seven chords it shows the scale itself on the keyboard.
 */
'use client';

import { Button, Panel, PlayGlyph, Segmented, cx } from '@/components/v3';
import { CHORDS_GUIDE, CHORD_TYPE_COPY as COPY } from '@/content/chords';
import { midiLabel } from '@/theory/notes';
import { CHORD_TYPES } from '@/theory/chords';
import { useChords } from '@/store/chords';
import { previewChord, previewSequence } from '@/audio/engine';
import { Keyboard, keyboardRange, keyboardSpan } from './Keyboard';
import { useKey, type KeyInfo } from './useKey';

const TYPE_OPTIONS = CHORD_TYPES.map((t) => ({ value: t, label: COPY.types[t].label }));

/** The selected chord, or null for a scale with no chord row. */
function useSelected(k: KeyInfo) {
  const degree = useChords((s) => s.degree);
  const has = k.chords.length === 7;
  return { has, degree, cur: has ? k.chords[Math.min(degree, 6)]! : null };
}

/** The seven diatonic chords as cards, with the chord type picker on top. */
export function ChordsPanel() {
  const k = useKey();
  const { has, degree } = useSelected(k);
  const chordType = useChords((s) => s.chordType);
  const doubleRoot = useChords((s) => s.doubleRoot);
  const set = useChords((s) => s.set);
  const fallbacks = has ? k.chords.flatMap((c, d) => (c.fallback ? [{ c, d }] : [])) : [];

  return (
    <Panel
      title={has ? `The seven chords in ${k.title}` : `${k.title} on the keyboard`}
      color="var(--color-orange)"
      className="flex-none"
      scroll={false}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label={COPY.label}
          items={TYPE_OPTIONS}
          value={chordType}
          onChange={(t) => set({ chordType: t })}
          size="sm"
          className="max-[759px]:flex max-[759px]:w-full max-[759px]:[&>button]:flex-1 max-[759px]:[&>button]:!px-1"
        />
        <Button
          size="sm"
          pressed={doubleRoot}
          onClick={() => set({ doubleRoot: !doubleRoot })}
          className="ml-auto max-[759px]:ml-0"
        >
          {COPY.houseStack}
        </Button>
      </div>
      <p className="text-[13.5px] leading-snug text-pretty text-dim" aria-live="polite">
        <span className="mr-1.5 font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap text-faint uppercase">
          {COPY.source}
        </span>
        {COPY.types[chordType].what}
        {fallbacks.length ? ` ${COPY.fallbackNote}` : ''}
      </p>

      {has ? (
        <div className="grid grid-cols-1 gap-1 min-[760px]:grid-cols-7">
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
                className={cx(
                  '@container flex min-w-0 items-center gap-3 rounded border px-2.5 py-1.5 text-left transition-colors min-[760px]:min-h-[76px] min-[760px]:flex-col min-[760px]:items-start min-[760px]:justify-between min-[760px]:gap-1',
                  on
                    ? 'border-amber bg-amber text-on-amber'
                    : 'border-line bg-inset/60 text-ink hover:border-line-strong',
                )}
              >
                <span
                  className={cx(
                    'w-9 flex-none font-mono text-[12px] font-medium whitespace-nowrap min-[760px]:w-auto',
                    on ? 'text-on-amber/80' : 'text-faint',
                  )}
                >
                  {c.roman}
                </span>
                {/* One line, never split mid-name ("Am(add9)"): the size follows the card's width. */}
                <span className="flex min-w-0 items-baseline gap-0.5 text-[16px] leading-none font-semibold tracking-[-0.01em] whitespace-nowrap min-[760px]:text-[clamp(12px,14.5cqi,19px)]">
                  {c.name}
                  {c.fallback ? (
                    <span aria-hidden="true" className="text-[11px] font-medium opacity-70">
                      *
                    </span>
                  ) : null}
                </span>
                <span
                  className={cx(
                    'ml-auto font-mono text-[11px] leading-tight whitespace-nowrap min-[760px]:ml-0',
                    on ? 'text-on-amber/80' : 'text-dim',
                  )}
                >
                  {c.tones.join(' ')}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="rounded border border-dashed border-line-strong p-3 text-[13.5px] text-pretty text-dim">
          {k.scale.name} has {k.scale.intervals.length} notes, so it does not stack into seven
          chords. Use it for melodies and basslines. The keyboard below shows every note in it.
        </p>
      )}

      {fallbacks.length ? (
        <ul aria-label={CHORDS_GUIDE.fallbacks} className="flex flex-col gap-1">
          {fallbacks.map(({ c, d }) => (
            <li key={d} className="flex items-baseline gap-2 text-[13px] text-dim">
              <span className="flex-none font-mono text-[11.5px] whitespace-nowrap text-ink">
                <span aria-hidden="true">* </span>
                {c.roman} {c.name}
              </span>
              <span data-testid={`chord-fallback-${d + 1}`} className="min-w-0 text-pretty">
                {COPY.why(c.fallback!.from, c.root, c.fallback!.why)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </Panel>
  );
}

/** The selected chord on the keyboard, with the notes to draw and a Play button. */
export function KeyboardPanel() {
  const k = useKey();
  const { has, cur } = useSelected(k);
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
    <Panel
      title={CHORDS_GUIDE.keyboard}
      color="var(--color-orange)"
      meta={keyboardRange(span.from, span.octaves)}
      grow
    >
      {/* Content sits at the top; any spare height of the column stays below it. The selected
          chord's column is only as wide as it needs, and the keyboard takes the rest. */}
      <div className="grid items-center gap-x-6 gap-y-4 min-[760px]:grid-cols-[minmax(170px,220px)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="v3-label">
            Selected ·{' '}
            <span className="normal-case">
              {cur ? cur.roman : `${k.scale.intervals.length} notes`}
            </span>
          </span>
          <span className="text-[28px] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap text-ink">
            {cur ? cur.name : k.title}
          </span>
          <span className="mt-1 text-[13px] text-dim">Draw in the piano roll</span>
          <span className="font-mono text-[14px] font-semibold text-amber-text">{pianoRoll}</span>
          {cur ? (
            <span className="text-[13px] text-dim">
              Bass note <b className="font-mono text-ink">{cur.root}</b>
            </span>
          ) : null}
          <Button variant="primary" className="mt-1.5 self-start" onClick={play}>
            <PlayGlyph />
            {cur ? 'Play chord' : 'Play scale'}
          </Button>
        </div>
        <div className="min-w-0">
          <Keyboard from={span.from} octaves={span.octaves} highlight={highlight} />
        </div>
      </div>
    </Panel>
  );
}
