/**
 * @file src/components/play/ChordReader.tsx
 * @author Asifur Rahman
 * @description The Play page's reader. KeyPicker: the key and scale, shared with the transport.
 * ChordReader: the chord you hold, named in that key, its roman numeral and inversion, whether it
 * belongs to the key, and the notes on a full 88-key piano. KeyChords: the seven chords of the
 * key, with the one you hold lit. Exports KeyPicker, ChordReader and KeyChords.
 *
 * Both read held notes from the `useMidiInput` store, which the connection fills; the naming is
 * pure theory in `src/theory/chordDetect.ts`.
 */
'use client';

import { Panel, cx } from '@/components/v3';
import { FullPiano } from './FullPiano';
import { previewChord } from '@/audio/engine';
import { PLAY_COPY as C, PLAY_VIEW_COPY as V } from '@/content/play';
import { useMidiInput } from '@/store/midiInput';
import { useTransport } from '@/store/transport';
import { SCALES } from '@/theory/scales';
import { ROOT_NAMES, midiLabel, noteNameInKey, pc, scaleNoteNames } from '@/theory/notes';
import { diatonicChords } from '@/theory/chords';
import {
  chordInKey,
  chordNumeral,
  chordSymbol,
  detectChord,
  intervalName,
  inversionName,
} from '@/theory/chordDetect';
import { useMidiReady } from './InstrumentPanel';

/** A native select drawn like the v3 Select, keeping the ids the page's labels and tests use. */
const SELECT =
  'h-[30px] w-full min-w-0 cursor-pointer appearance-none rounded border border-line-strong bg-raised pr-8 pl-2.5 text-[13px] font-medium text-ink transition-colors hover:border-faint/60 max-[759px]:h-11 max-[759px]:text-[16px]';

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="10"
      viewBox="0 0 10 10"
      className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-faint"
    >
      <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** The key, the transport's own setting, written with the key's spelling of its root. */
function useKey() {
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const scale = SCALES[scaleIndex] ?? SCALES[0]!;
  const keyName = `${scaleNoteNames(root, scale.intervals)[0] ?? ROOT_NAMES[root]} ${scale.name}`;
  return { root, scaleIndex, scale, keyName };
}

/** The chord the held notes make, if any. `held` is one stable array from the store. */
function useHeldChord(root: number, intervals: readonly number[]) {
  const held = useMidiInput((s) => s.held);
  const chord = detectChord(held);
  const inKey = chord ? chordInKey(held, root, intervals) : false;
  return { held, chord, inKey };
}

/**
 * The key and scale, the same ones the transport sets, right beside your instrument: they have to
 * match the key on your instrument for the numerals to make sense.
 */
export function KeyPicker() {
  const { root, scaleIndex } = useKey();
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-3">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2">
        <label htmlFor="play-key" className="v3-label">
          {C.key}
        </label>
        <span className="relative flex">
          <select
            id="play-key"
            value={root}
            onChange={(e) => useTransport.getState().setRoot(Number(e.target.value))}
            className={SELECT}
          >
            {ROOT_NAMES.map((n, i) => (
              <option key={n} value={i} className="bg-panel text-ink">
                {n}
              </option>
            ))}
          </select>
          <Chevron />
        </span>
        <label htmlFor="play-scale" className="v3-label">
          {C.scale}
        </label>
        <span className="relative flex">
          <select
            id="play-scale"
            value={scaleIndex}
            onChange={(e) => useTransport.getState().setScale(Number(e.target.value))}
            className={SELECT}
          >
            {SCALES.map((sc, i) => (
              <option key={sc.name} value={i} className="bg-panel text-ink">
                {sc.name}
              </option>
            ))}
          </select>
          <Chevron />
        </span>
      </div>
      <p className="text-[13px] leading-snug text-pretty text-dim">{C.keyHint}</p>
    </div>
  );
}

/**
 * The seven chords of the key in one row, like a row of clips, with the one you hold lit. Click
 * one to hear it. On a phone they stack as a list.
 */
export function KeyChords() {
  const { root, scale, keyName } = useKey();
  const { chord, inKey } = useHeldChord(root, scale.intervals);
  const keyChords = scale.intervals.length === 7 ? diatonicChords(root, scale) : [];

  return (
    <Panel
      title={C.keyChords(keyName)}
      color="var(--color-green)"
      className="flex-none"
      scroll={false}
    >
      {keyChords.length === 0 ? (
        <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{C.notSevenNotes}</p>
      ) : (
        <>
          <p className="text-[13px] leading-snug text-pretty text-dim">{C.keyChordsNote}</p>
          <ul className="grid grid-cols-1 gap-1.5 min-[760px]:grid-cols-7">
            {keyChords.map((k, degree) => {
              const lit =
                chord !== null && inKey && pc(root + scale.intervals[degree]!) === chord.root;
              return (
                <li key={k.roman} className="flex min-w-0">
                  <button
                    type="button"
                    data-lit={lit || undefined}
                    aria-current={lit ? 'true' : undefined}
                    onClick={() => previewChord(k.midi)}
                    className={cx(
                      'flex w-full min-w-0 items-center gap-3 rounded border px-3 py-2 text-left transition-colors max-[759px]:min-h-11 min-[760px]:flex-col min-[760px]:items-start min-[760px]:gap-0.5',
                      lit
                        ? 'border-amber-line bg-amber-tint'
                        : 'border-line bg-raised hover:border-faint/60',
                    )}
                  >
                    <span
                      className={cx(
                        'font-mono text-[12px] whitespace-nowrap max-[759px]:w-12',
                        lit ? 'text-amber-text' : 'text-faint',
                      )}
                    >
                      {k.roman}
                    </span>
                    <span className="text-[15px] font-semibold whitespace-nowrap text-ink">
                      {k.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Panel>
  );
}

/**
 * The chord you hold, big, in a recessed display that takes the panel's spare height, with its
 * number in the key and the full piano under it. Before an instrument is connected the display
 * says so, and the piano waits empty.
 */
export function ChordReader() {
  const ready = useMidiReady();
  const { root, scale, keyName } = useKey();
  const { held, chord, inKey } = useHeldChord(root, scale.intervals);
  const name = (n: number) => noteNameInKey(n, root, scale.intervals);
  const highlight = new Map(held.map((n) => [n, name(n)]));

  let headline: string = C.waiting;
  let sub: string | null = null;
  // Inversions are named in words, the way an instrument's screen shows the chord ("C", not
  // "C/E"), with the slash spelling alongside for anyone writing it down.
  let inversion: string | null = null;
  if (chord) {
    headline = name(chord.root) + chord.quality;
    sub = chordNumeral(chord, root);
    const inv = inversionName(chord, name);
    if (inv) inversion = C.inversion(inv, chordSymbol(chord, name));
  } else if (held.length === 1) {
    headline = midiLabel(held[0]!, name(held[0]!));
    sub = C.oneNote;
  } else if (held.length === 2 && pc(held[1]! - held[0]!) !== 0) {
    headline = intervalName(held[0]!, held[1]!);
    sub = C.twoNotes;
  } else if (held.length > 0) {
    headline = held.map((n) => name(n)).join(' ');
    sub = null;
  }

  return (
    <Panel title={V.reader} color="var(--color-lime)" meta={keyName} grow>
      <div className="flex min-h-[160px] flex-[1_1_auto] flex-col items-center justify-center gap-3 rounded border border-line bg-lcd px-5 py-6 text-center shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)]">
        {ready ? (
          <>
            <div className="flex flex-wrap items-end justify-center gap-x-5 gap-y-2">
              <p
                aria-live="polite"
                data-testid="play-chord"
                className={cx(
                  'text-[clamp(44px,6vw,88px)] leading-none font-semibold tracking-[-0.02em] text-balance',
                  held.length === 0 ? 'text-faint' : 'text-ink',
                )}
              >
                {headline}
              </p>
              {sub ? (
                <p
                  data-testid="play-numeral"
                  className="pb-1.5 font-mono text-[22px] whitespace-nowrap text-amber-text"
                >
                  {sub}
                </p>
              ) : null}
            </div>
            {inversion ? (
              <p data-testid="play-inversion" className="text-[15px] text-ink">
                {inversion}
              </p>
            ) : null}
            {chord ? (
              <p data-testid="play-fit" className="text-[14px] text-pretty text-dim">
                {inKey ? C.inKey(keyName) : C.borrowed(keyName)}
                {chord.noFifth ? ` ${C.noFifth}` : ''}
              </p>
            ) : held.length > 2 ? (
              <p className="text-[14px] text-pretty text-dim">{C.noName}</p>
            ) : null}
          </>
        ) : (
          <>
            <p className="text-[clamp(26px,3.2vw,40px)] leading-tight font-semibold tracking-[-0.01em] text-balance text-faint">
              {V.connectFirst}
            </p>
            <p className="text-[14px] text-pretty text-dim">{V.connectFirstNote}</p>
          </>
        )}
      </div>
      <FullPiano held={highlight} />
    </Panel>
  );
}
