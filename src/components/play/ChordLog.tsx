/**
 * @file src/components/play/ChordLog.tsx
 * @author Asifur Rahman
 * @description The Play page's "Chords you played" list: every chord you hold on your instrument,
 * newest first, named in the transport's key with its number, so a progression you stumble on
 * can be written down. Click one to hear it again. Exports ChordLog.
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, Panel, cx } from '@/components/v3';
import { previewChord } from '@/audio/engine';
import { PLAY_VIEW_COPY as V } from '@/content/play';
import { useMidiInput } from '@/store/midiInput';
import { useTransport } from '@/store/transport';
import { SCALES } from '@/theory/scales';
import { noteNameInKey } from '@/theory/notes';
import { chordInKey, chordNumeral, detectChord, type DetectedChord } from '@/theory/chordDetect';

/** The longest the list gets; older chords drop off the end. */
const MAX_CHORDS = 32;
/**
 * How long a chord must be held before it is logged. A hand lands the notes of a chord a few
 * milliseconds apart, so without the wait a Cmaj7 would log a C first.
 */
const SETTLE_MS = 120;

interface Entry {
  id: number;
  notes: readonly number[];
  chord: DetectedChord;
}

/** Same root, quality and bass: holding the same chord again is not a new entry. */
const sameChord = (a: DetectedChord, b: DetectedChord) =>
  a.root === b.root && a.quality === b.quality && a.bass === b.bass;

/**
 * The chords you have played, newest first, in a panel that takes the column's spare height and
 * scrolls. The list lives in the page, so it starts empty on each visit.
 */
export function ChordLog() {
  const held = useMidiInput((s) => s.held);
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const scale = SCALES[scaleIndex] ?? SCALES[0]!;
  const [log, setLog] = useState<readonly Entry[]>([]);
  const nextId = useRef(0);

  // Log a chord once it has been held for a moment, unless it repeats the last one.
  useEffect(() => {
    const chord = detectChord(held);
    if (!chord) return;
    const timer = window.setTimeout(() => {
      setLog((l) => {
        if (l[0] && sameChord(l[0].chord, chord)) return l;
        nextId.current += 1;
        return [{ id: nextId.current, notes: held, chord }, ...l].slice(0, MAX_CHORDS);
      });
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [held]);

  const name = (n: number) => noteNameInKey(n, root, scale.intervals);

  return (
    <Panel
      title={V.log.title}
      color="var(--color-green)"
      meta={log.length ? V.log.count(log.length) : undefined}
      actions={
        log.length ? (
          <Button size="sm" variant="ghost" onClick={() => setLog([])}>
            {V.log.clear}
          </Button>
        ) : undefined
      }
      grow
    >
      {log.length === 0 ? (
        <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{V.log.empty}</p>
      ) : (
        <ol aria-label={V.log.title} className="flex flex-col gap-1">
          {log.map((e, i) => {
            const symbol = name(e.chord.root) + e.chord.quality;
            const slash = e.chord.bass !== e.chord.root ? `/${name(e.chord.bass)}` : '';
            const numeral = chordNumeral(e.chord, root);
            const inKey = chordInKey(e.notes, root, scale.intervals);
            return (
              <li key={e.id}>
                <button
                  type="button"
                  aria-label={V.log.hear(`${symbol}${slash}`, numeral)}
                  onClick={() => previewChord(e.notes)}
                  className={cx(
                    'flex w-full min-w-0 items-baseline gap-3 rounded border px-3 py-1.5 text-left transition-colors max-[759px]:min-h-11 max-[759px]:items-center',
                    i === 0
                      ? 'border-amber-line bg-amber-tint'
                      : 'border-line bg-raised hover:border-faint/60',
                  )}
                >
                  <span className="min-w-0 truncate text-[15px] font-semibold text-ink">
                    {symbol}
                    {slash ? <span className="text-dim">{slash}</span> : null}
                  </span>
                  <span
                    className={cx(
                      'ml-auto font-mono text-[12px] whitespace-nowrap',
                      inKey ? 'text-amber-text' : 'text-faint',
                    )}
                  >
                    {inKey ? numeral : V.log.borrowed(numeral)}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
