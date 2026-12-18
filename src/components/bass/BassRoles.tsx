/**
 * @file src/components/bass/BassRoles.tsx
 * @author Asifur Rahman
 * @description Four coloured blocks that show the bass roles (root, fifth, octave, approach) over
 * the first chords of the loop, with the notes spelled for the current key. Exports BassRoles,
 * the compact BassRoleList for the Builder's browser column, and useRoleBlocks.
 */
'use client';

import { useKey } from '@/components/chords/useKey';
import { useLoop } from '@/components/chords/useLoop';
import type { CSSProperties } from 'react';
import { evenColumns } from '@/components/v3';
import { BASS_ROLES } from '@/theory/bass';

/** The four bass notes (root, fifth, octave, approach) over the first chords of the loop, spelled in the key. */
export function useRoleBlocks() {
  const k = useKey();
  const { degrees } = useLoop();

  return degrees.length
    ? (() => {
        const d0 = degrees[0]!;
        const d1 = degrees[1 % degrees.length]!;
        const c0 = k.chords[d0]!;
        const c1 = k.chords[d1]!;
        return [
          {
            role: 'R' as const,
            tag: 'ROOT',
            note: k.names[d0]!,
            what: `The bottom note of ${c0.name}. Always safe.`,
          },
          {
            role: '5' as const,
            tag: 'FIFTH',
            note: k.names[(d0 + 4) % 7]!,
            what: `The fifth of ${c0.name}. Movement without changing the chord.`,
          },
          {
            role: '8' as const,
            tag: 'OCTAVE',
            note: k.names[d0]!,
            what: 'The root again, higher. Energy without a new note.',
          },
          {
            role: 'A' as const,
            tag: 'APPROACH',
            note: k.names[(d1 + 6) % 7]!,
            what: `Played last, just before the change. It steps up into ${c1.name}.`,
          },
        ];
      })()
    : [
        {
          role: 'R' as const,
          tag: 'ROOT',
          note: k.names[0]!,
          what: 'This scale has no chord row, so the bass stays on the root.',
        },
      ];
}

/** The four bass notes as tiles: role, the note in your key, and what it does. */
export function BassRoles() {
  const blocks = useRoleBlocks();
  return (
    <div className="@container">
      <div
        role="img"
        aria-label={`Bass notes: ${blocks.map((b) => `${b.tag.toLowerCase()} ${b.note}`).join(', ')}`}
        className="grid grid-cols-[repeat(var(--narrow),minmax(0,1fr))] gap-2 @min-[720px]:grid-cols-[repeat(var(--wide),minmax(0,1fr))]"
        style={
          {
            '--wide': evenColumns(blocks.length, 4),
            '--narrow': evenColumns(blocks.length, 2),
          } as CSSProperties
        }
      >
        {blocks.map((b) => (
          <div
            key={b.tag}
            className="flex min-w-0 flex-col overflow-hidden rounded border border-line bg-inset/60"
          >
            {/* A coloured strip on top, like a clip in Live: the colour is the role's. */}
            <span
              aria-hidden="true"
              className="h-1"
              style={{ background: BASS_ROLES[b.role].color }}
            />
            <div className="flex flex-col gap-1.5 px-3.5 pt-2.5 pb-3">
              <span
                className="font-mono text-[11px] font-semibold tracking-[0.08em] whitespace-nowrap"
                style={{ color: BASS_ROLES[b.role].color }}
              >
                {BASS_ROLES[b.role].mark} · {b.tag}
              </span>
              <span className="font-mono text-[26px] leading-none font-semibold whitespace-nowrap text-ink">
                {b.note}
              </span>
              <span className="text-[13.5px] leading-relaxed text-pretty text-dim">{b.what}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * The four bass notes as a list for the Builder's browser column: each role's colour and mark,
 * the note it plays over the first chord of the loop, and what it does. It doubles as the colour
 * key for the builder's grid.
 */
export function BassRoleList() {
  const blocks = useRoleBlocks();
  return (
    <ul
      aria-label={`Bass notes: ${blocks.map((b) => `${b.tag.toLowerCase()} ${b.note}`).join(', ')}`}
      className="flex flex-col gap-1"
    >
      {blocks.map((b) => (
        <li
          key={b.tag}
          className="flex min-w-0 flex-col gap-1 rounded border border-line bg-inset/60 px-2.5 py-2"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="grid size-5 flex-none place-items-center rounded-[3px] font-mono text-[11px] font-bold text-on-amber"
              style={{ background: BASS_ROLES[b.role].color }}
            >
              {BASS_ROLES[b.role].mark}
            </span>
            <span className="text-[13px] font-semibold whitespace-nowrap text-ink">
              {b.tag.charAt(0) + b.tag.slice(1).toLowerCase()}
            </span>
            <span className="ml-auto font-mono text-[15px] font-semibold whitespace-nowrap text-ink">
              {b.note}
            </span>
          </div>
          <p className="text-[12.5px] leading-snug text-pretty text-dim">{b.what}</p>
        </li>
      ))}
    </ul>
  );
}
