/**
 * @file src/components/chords/MelodyPrinciples.tsx
 * @author Asifur Rahman
 * @description The "Notes" tab of the melody guide: the owner's three melody principles and the
 * "notes vs sounds" layering list. Exports `MelodyPrinciples`.
 */
'use client';

import { LAYERING, LAYER_ROWS, MELODY_PRINCIPLES } from '@/content/chords';
import { useKey } from './useKey';
import { useLoop } from './useLoop';

const Kicker = ({ children }: { children: string }) => (
  <span className="font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap text-amber-text uppercase">
    {children}
  </span>
);

/**
 * The owner's three principles and the notes-vs-sounds list, beside the melody sketch.
 * The key and the progression follow the page: the current key and the loop that plays.
 */
export function MelodyPrinciples() {
  const k = useKey();
  const { degrees, hasChords } = useLoop();

  const loopChords = hasChords ? degrees.flatMap((d) => (k.chords[d] ? [k.chords[d]] : [])) : [];
  const progression = loopChords.length
    ? loopChords.map((c) => c.name).join(' → ')
    : MELODY_PRINCIPLES.noProgression;
  const first = loopChords[0];
  const firstNotes = first ? [...new Set(first.noteNames.slice(0, 3))].join(', ') : '';
  const fills = [k.title, progression, ''] as const;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Kicker>{MELODY_PRINCIPLES.kicker}</Kicker>
        <h3 className="-mt-1 text-[15px] font-semibold text-balance text-ink">
          {MELODY_PRINCIPLES.title}
        </h3>
        <ol aria-label={MELODY_PRINCIPLES.title} className="flex flex-col">
          {MELODY_PRINCIPLES.items.map((p, i) => (
            <li
              key={p.title}
              className="flex gap-2.5 border-t border-line py-2.5 text-[13.5px] leading-relaxed"
            >
              <span aria-hidden="true" className="mt-0.5 font-mono text-[11px] text-faint">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="text-pretty text-dim">
                <b className="font-semibold text-ink">{p.title}</b> {p.body(fills[i] ?? '')}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col gap-2">
        <Kicker>{LAYERING.kicker}</Kicker>
        <h3 className="-mt-1 text-[15px] font-semibold text-balance text-ink">{LAYERING.title}</h3>
        <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{LAYERING.intro}</p>
        {/* Name, sound and role as one card per part, so nothing scrolls in a narrow column. */}
        <ul aria-label={LAYERING.title} className="flex flex-col">
          {LAYER_ROWS.map((r) => (
            <li key={r.part} className="flex flex-col gap-0.5 border-t border-line py-2">
              <span className="text-[13.5px] text-ink">
                <strong className="font-semibold">{r.part}</strong>
                <span className="text-faint"> · </span>
                {r.sound}
              </span>
              <span className="text-[13px] text-pretty text-dim">{r.role}</span>
            </li>
          ))}
        </ul>
        {first ? (
          <p className="text-[13.5px] leading-relaxed text-pretty">
            <span className="hl">
              {LAYERING.example(progression, first.name, firstNotes, k.title)}
            </span>
          </p>
        ) : null}
        <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{LAYERING.outro}</p>
      </div>
    </div>
  );
}
