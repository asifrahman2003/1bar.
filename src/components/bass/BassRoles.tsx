/**
 * @file src/components/bass/BassRoles.tsx
 * @author Asifur Rahman
 * @description Four coloured blocks that show the bass roles (root, fifth, octave, approach) over
 * the first chords of the loop, with the notes spelled for the current key.
 */
'use client';

import { useKey } from '@/components/chords/useKey';
import { useLoop } from '@/components/chords/useLoop';
import { BASS_ROLES } from '@/theory/bass';

/** The four bass notes (root, fifth, octave, approach) over the first chords of the loop, spelled in the key. */
export function BassRoles() {
  const k = useKey();
  const { degrees } = useLoop();

  const blocks = degrees.length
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

  return (
    <div
      role="img"
      aria-label={`Bass notes: ${blocks.map((b) => `${b.tag.toLowerCase()} ${b.note}`).join(', ')}`}
      className="grid grid-cols-[repeat(auto-fit,minmax(min(160px,100%),1fr))] gap-1"
    >
      {blocks.map((b) => (
        <div
          key={b.tag}
          className="flex flex-col gap-1 rounded-[3px] p-3.5 text-bg"
          style={{ background: BASS_ROLES[b.role].color }}
        >
          <span className="font-mono text-[12px] font-bold">
            {BASS_ROLES[b.role].mark} · {b.tag}
          </span>
          <span className="font-display text-[30px] font-semibold leading-none">{b.note}</span>
          <span className="text-[14px]">{b.what}</span>
        </div>
      ))}
    </div>
  );
}
