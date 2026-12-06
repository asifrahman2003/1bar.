/**
 * @file src/components/chords/MelodyPrinciples.tsx
 * @author Asifur Rahman
 * @description The owner's melody principles and the "notes vs sounds" layering table, shown under
 * the melody sketch. Exports `MelodyPrinciples`.
 *
 * On phones the table becomes a list of cards, so nothing scrolls sideways.
 */
'use client';

import { LAYERING, LAYER_ROWS, MELODY_PRINCIPLES } from '@/content/chords';
import { useKey } from './useKey';
import { useLoop } from './useLoop';

const Kicker = ({ children }: { children: string }) => (
  <span className="font-mono text-[12px] tracking-[0.1em] text-amber uppercase">{children}</span>
);

/**
 * The owner's three principles and the notes-vs-sounds table, under the melody sketch.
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
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-4 rounded-[4px] border border-line bg-panel p-4 md:p-5">
        <Kicker>{MELODY_PRINCIPLES.kicker}</Kicker>
        <h3 className="-mt-2 font-sans text-[20px] font-semibold tracking-normal">
          {MELODY_PRINCIPLES.title}
        </h3>
        <ol
          aria-label={MELODY_PRINCIPLES.title}
          className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-2"
        >
          {MELODY_PRINCIPLES.items.map((p, i) => (
            <li key={p.title} className="flex gap-3 rounded-[4px] bg-inset p-3.5">
              <span aria-hidden="true" className="font-mono font-bold text-lime">
                {i + 1}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <strong className="text-[16px] font-semibold">{p.title}</strong>
                <span className="text-[14px] text-dim">{p.body(fills[i] ?? '')}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col gap-3 rounded-[4px] border border-line bg-panel p-4 md:p-5">
        <Kicker>{LAYERING.kicker}</Kicker>
        <h3 className="-mt-1 font-sans text-[20px] font-semibold tracking-normal">
          {LAYERING.title}
        </h3>
        <p className="max-w-[70ch] text-[15px] text-dim">{LAYERING.intro}</p>

        <table className="hidden w-full table-fixed border-collapse text-left md:table">
          <caption className="sr-only">{LAYERING.title}</caption>
          <colgroup>
            <col className="w-[24%]" />
            <col className="w-[30%]" />
            <col className="w-[46%]" />
          </colgroup>
          <thead>
            <tr className="font-mono text-[12px] tracking-[0.1em] text-dim">
              {LAYERING.head.map((h) => (
                <th key={h} scope="col" className="py-2 pr-4 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {LAYER_ROWS.map((r) => (
              <tr key={r.part} className="border-t border-line align-top">
                <th scope="row" className="py-2.5 pr-4 font-semibold">
                  {r.part}
                </th>
                <td className="py-2.5 pr-4 text-[15px]">{r.sound}</td>
                <td className="py-2.5 text-[14px] text-dim">{r.role}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul aria-label={LAYERING.title} className="flex flex-col md:hidden">
          {LAYER_ROWS.map((r) => (
            <li key={r.part} className="flex flex-col gap-0.5 border-t border-line py-2.5">
              <span className="text-[15px]">
                <strong className="font-semibold">{r.part}</strong>
                <span className="text-dim"> · </span>
                {r.sound}
              </span>
              <span className="text-[14px] text-dim">{r.role}</span>
            </li>
          ))}
        </ul>

        {first ? (
          <p className="pt-1 text-[15px]">
            <span className="hl">
              {LAYERING.example(progression, first.name, firstNotes, k.title)}
            </span>
          </p>
        ) : null}
        <p className="text-[14px] text-dim">{LAYERING.outro}</p>
      </div>
    </div>
  );
}
