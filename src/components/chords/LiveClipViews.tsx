/**
 * @file src/components/chords/LiveClipViews.tsx
 * @author Asifur Rahman
 * @description The loop builder's two pictures, drawn the way Live shows the same thing, so what
 * you see here is what you will see after dragging the MIDI file in. Exports `RhythmClip` (one bar
 * of the chord rhythm as a MIDI clip in the note editor, also used by the Builder view's rhythm
 * guide) and `ArrangementStrip` (the next eight bars as clips on an Arrangement View timeline).
 *
 * Both are fixed-height pictures: they never stretch to fill a panel.
 */

import type { ReactNode } from 'react';
import { beatLabels } from '@/theory/position';
import type { ChordSteps } from '@/theory/loop';
import { cx } from '@/components/v3';

/** A note's start and length in 16th steps, from the rhythm's per-step lengths. */
function notesOf(steps: ChordSteps): { start: number; len: number }[] {
  const out: { start: number; len: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const len = steps[i] ?? 0;
    if (len > 0) out.push({ start: i, len: Math.min(len, 16 - i) });
  }
  return out;
}

const pct = (steps: number, of = 16) => `${(steps / of) * 100}%`;

/** Live's grid: a line on every beat, a fainter one on every 16th. */
function GridLines({ cells, strongEvery }: { cells: number; strongEvery: number }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {Array.from({ length: cells - 1 }, (_, i) => (
        <span
          key={i}
          className={cx(
            'absolute inset-y-0 w-px',
            (i + 1) % strongEvery === 0 ? 'bg-white/[0.14]' : 'bg-white/[0.05]',
          )}
          style={{ left: pct(i + 1, cells) }}
        />
      ))}
    </span>
  );
}

function Playhead({ at }: { at: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-px bg-white"
      style={{ left: at }}
    />
  );
}

/** Where a note row sits in the clip, and how tall it is, in px. */
const NOTE_TOP = 5;
const NOTE_ROW = 12;
const NOTE_H = 10;
/** The kick lane under the chord notes: a hairline, then a short note on every beat. */
const KICK_LANE = 14;

/**
 * One bar of the chord rhythm as Live's note editor shows a MIDI clip: a 1 · 1.2 · 1.3 · 1.4
 * ruler, the 16th grid, and each chord as three stacked notes (a triad) as long as it rings.
 * With `kick`, a lane under the chords shows a four-on-the-floor kick, so you can see which hits
 * land with it and which fall between. `children` go over the clip, e.g. a demo's playhead.
 */
export function RhythmClip({
  steps,
  step = -1,
  color,
  label,
  kick,
  children,
}: {
  steps: ChordSteps;
  /** The playhead's 16th step, or -1 while stopped. */
  step?: number;
  color: string;
  label: string;
  /** Colour of the kick lane's notes; leave out for no kick lane. */
  kick?: string;
  children?: ReactNode;
}) {
  const notes = notesOf(steps);
  const chordsH = NOTE_TOP * 2 + NOTE_ROW * 2 + NOTE_H;
  return (
    <div className="flex flex-col gap-1">
      <div aria-hidden="true" className="relative h-4 font-mono text-[11px] text-faint">
        {beatLabels(1).map((b, i) => (
          <span key={b} className="absolute top-0 pl-1" style={{ left: pct(i * 4) }}>
            {b}
          </span>
        ))}
      </div>
      <div
        role="img"
        aria-label={label}
        className="relative overflow-hidden rounded-[3px] border border-line bg-lcd"
        style={{ height: chordsH + (kick ? KICK_LANE : 0) + 2 }}
      >
        <GridLines cells={16} strongEvery={4} />
        {[0, 1, 2].map((row) =>
          notes.map((n) => (
            <span
              key={`${row}-${n.start}`}
              className="absolute rounded-[2px] border border-black/40"
              style={{
                top: NOTE_TOP + row * NOTE_ROW,
                height: NOTE_H,
                left: `calc(${pct(n.start)} + 1px)`,
                width: `calc(${pct(n.len)} - 2px)`,
                background: color,
              }}
            />
          )),
        )}
        {kick ? (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 h-px bg-line-strong"
              style={{ top: chordsH }}
            />
            {[0, 4, 8, 12].map((s) => (
              <span
                key={s}
                aria-hidden="true"
                className="absolute h-[7px] rounded-[2px] border border-black/40"
                style={{
                  top: chordsH + 4,
                  left: `calc(${pct(s)} + 1px)`,
                  width: `calc(${pct(1)} - 2px)`,
                  background: kick,
                }}
              />
            ))}
          </>
        ) : null}
        {step >= 0 ? <Playhead at={pct(step + 0.5)} /> : null}
        {children}
      </div>
    </div>
  );
}

export interface ArrangementClip {
  /** Where it starts and how long it is, in 16th steps from the first bar shown. */
  start: number;
  len: number;
  name: string;
  color: string;
}

const SPAN = 8 * 16;

/**
 * The next eight bars as Live's Arrangement View shows them: a bar ruler, then the chords as
 * clips end to end, each with its name in a coloured title bar and the rhythm's notes inside.
 */
export function ArrangementStrip({
  clips,
  firstBar,
  steps,
  playStep,
  label,
}: {
  clips: readonly ArrangementClip[];
  /** 0-based number of the first bar shown. */
  firstBar: number;
  /** The rhythm, repeated in every bar of every clip. */
  steps: ChordSteps;
  /** The playhead in 16th steps from the first bar shown, or -1. */
  playStep: number;
  label: string;
}) {
  const notes = notesOf(steps);
  return (
    <div className="flex flex-col gap-1">
      <div aria-hidden="true" className="relative h-4 font-mono text-[11px] text-faint">
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className="absolute top-0 border-l border-line-strong pl-1 leading-4"
            style={{ left: pct(i, 8) }}
          >
            {firstBar + i + 1}
          </span>
        ))}
      </div>
      <div
        role="img"
        aria-label={label}
        className="relative h-[52px] overflow-hidden rounded-[3px] border border-line bg-lcd"
      >
        <GridLines cells={8} strongEvery={1} />
        {clips.map((c) => (
          <span
            key={c.start}
            className="absolute inset-y-0.5 flex min-w-0 flex-col overflow-hidden rounded-[2px] border border-black/50"
            style={{
              left: `calc(${pct(c.start, SPAN)} + 1px)`,
              width: `calc(${pct(c.len, SPAN)} - 2px)`,
              background: `color-mix(in srgb, ${c.color} 30%, var(--color-lcd))`,
            }}
          >
            <span
              className="truncate px-1 text-[11px] leading-[15px] font-semibold text-on-amber"
              style={{ background: c.color }}
            >
              {c.name}
            </span>
            <span aria-hidden="true" className="relative flex-1">
              {Array.from({ length: c.len / 16 >= 1 ? c.len / 16 : 1 }, (_, bar) =>
                notes
                  .filter((n) => c.len >= 16 || n.start < c.len)
                  .map((n) => {
                    const barWidth = Math.min(16, c.len);
                    return (
                      <span
                        key={`${bar}-${n.start}`}
                        className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-[1px]"
                        style={{
                          left: pct(bar * 16 + n.start, c.len),
                          width: pct(Math.min(n.len, barWidth - n.start), c.len),
                          background: c.color,
                        }}
                      />
                    );
                  }),
              )}
            </span>
          </span>
        ))}
        {playStep >= 0 ? <Playhead at={pct(playStep + 0.5, SPAN)} /> : null}
      </div>
    </div>
  );
}
