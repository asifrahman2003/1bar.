/**
 * @file src/components/bass/bassRows.tsx
 * @author Asifur Rahman
 * @description The kick and bass rows of the Bass page's step grids, shared by the editable
 * builder and the read-only "listen" lanes: `useBassRows` draws each bass note as its role, the
 * kick row as a reference, and names every bar and cell for screen readers. Also exports the
 * colours for held and softer notes, for the legend.
 */
'use client';

import { BASS_ROLES } from '@/theory/bass';
import { ROLE_NAMES, describeNote, kickAt, lineCells, type BassCellView } from '@/theory/bassline';
import { positionName } from '@/theory/grid';
import { BASSLINE_COPY as COPY } from '@/content/bassline';
import type { StepGridCell, StepGridRow } from '@/components/ui/StepGrid';
import { useBass } from '@/store/bass';
import { useChords } from '@/store/chords';
import { useDrums } from '@/store/drums';

/** A note that is still ringing from the step before. */
export const HELD = '#5A3A2A';
/** A softer note is drawn faded, like a lower velocity in Live's piano roll. */
export const soft = (color: string) => `color-mix(in srgb, ${color} 52%, var(--color-panel))`;

/** The width of a bar beside the row names before the grid switches to its phone layout. */
export const MIN_BAR = { 16: 320, 8: 180 } as const;

const LABEL = (color: string, text: string) => (
  <span className="font-mono text-[11.5px] font-semibold whitespace-nowrap" style={{ color }}>
    {text}
  </span>
);

/**
 * The kick row (read-only) and the bass row. With `editing` the bass cells are buttons and the
 * `selected` step gets a frame; without it each bar of bass is one image with a description.
 */
export function useBassRows({ editing, selected }: { editing: boolean; selected: number }) {
  const line = useBass((s) => s.line);
  const kickRow = useDrums((s) => s.hits.k);
  const drumBars = useDrums((s) => s.bars);
  const drumsOn = useChords((s) => s.drumsInLoop);
  const cells = lineCells(line);
  const kicks = { row: kickRow, bars: drumBars };

  const describeCell = (c: BassCellView | undefined) =>
    c?.kind === 'note'
      ? describeNote(c.note)
      : c?.kind === 'held'
        ? COPY.legendHeld.toLowerCase()
        : 'empty';

  const bassCell = (s: number): StepGridCell => {
    const c = cells[s];
    const isSel = editing && s === selected;
    const base: StepGridCell = {
      label: `Bass, ${positionName(s)}: ${describeCell(c)}${isSel ? ', selected' : ''}`,
      pressed: c?.kind === 'note',
    };
    if (c?.kind === 'held') return { ...base, background: HELD };
    if (c?.kind !== 'note') return base;
    const role = BASS_ROLES[c.note.role];
    const mark = c.note.octave > 0 ? '↑' : c.note.octave < 0 ? '↓' : '';
    return {
      ...base,
      background: c.note.accent ? role.color : soft(role.color),
      dot: 'var(--color-bg)',
      content: (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid place-items-center font-mono text-[12px] font-bold text-on-amber"
          >
            {role.mark}
          </span>
          {mark ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-[3px] z-10 font-mono text-[10px] leading-[14px] font-bold text-on-amber"
            >
              {mark}
            </span>
          ) : null}
          {isSel ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-[2px] border-2 border-bg"
            />
          ) : null}
        </>
      ),
    };
  };

  const describeBar = (bar: number) => {
    const notes: string[] = [];
    for (let s = bar * 16; s < bar * 16 + 16; s++) {
      const n = line[s];
      if (n) notes.push(`${positionName(s)} ${ROLE_NAMES[n.role]}`);
    }
    return `Bass, bar ${bar + 1}: ${notes.length ? notes.join(', ') : 'no notes'}`;
  };

  const rows: StepGridRow[] = [
    {
      id: 'kick',
      name: 'Kick',
      label: LABEL('var(--color-amber)', 'KICK'),
      // Dimmed when the drums are left out of the loop.
      color: drumsOn ? 'var(--color-amber)' : '#6B5420',
      cellClass: 'h-[24px]',
      readOnly: {
        describe: (bar) => {
          const at: string[] = [];
          for (let s = bar * 16; s < bar * 16 + 16; s++)
            if (kickAt(kicks, s)) at.push(positionName(s));
          return `Kick, bar ${bar + 1}: ${at.length ? at.join(', ') : 'no kicks'}`;
        },
      },
    },
    {
      id: 'bass',
      name: 'Bass',
      label: LABEL('var(--color-orange)', 'BASS'),
      color: 'var(--color-orange)',
      cellClass: 'h-9',
      cell: bassCell,
      readOnly: editing ? undefined : { describe: describeBar },
    },
  ];

  const isOn = (row: string, s: number) => (row === 'kick' ? kickAt(kicks, s) : !!line[s]);
  return { rows, isOn };
}
