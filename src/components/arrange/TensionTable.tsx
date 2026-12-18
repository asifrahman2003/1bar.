/**
 * @file src/components/arrange/TensionTable.tsx
 * @author Asifur Rahman
 * @description The "What creates tension" table from the owner's notes, with how to do each
 * technique in Live and a short playable example of each. A table from 768px, cards below. It
 * renders a panel body; the page's Panel gives it its title.
 */
'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  stopTensionDemo,
  subscribeTensionDemo,
  tensionDemoKind,
  toggleTensionDemo,
} from '@/audio/tensionDemo';
import { TENSION, TENSION_ROWS, type TensionRow } from '@/content/arrange';
import { HearButton } from './Cards';

/** Plays one technique on its own: four bars, then a bar of drop. */
function Hear({ row, playing }: { row: TensionRow; playing: boolean }) {
  return (
    <HearButton
      playing={playing}
      onClick={() => toggleTensionDemo(row.demo)}
      play={TENSION.hear}
      stop={TENSION.stop}
      name={row.technique}
    />
  );
}

const HEAD = 'v3-label px-3.5 py-1.5 text-[10.5px] font-semibold';

/**
 * The owner's "What creates tension" table, with how to do each one in Live and an example
 * of each on its own. A table from 768px, cards below.
 */
export function TensionTable() {
  const now = useSyncExternalStore(subscribeTensionDemo, tensionDemoKind, () => null);
  // Leaving the view stops the sound.
  useEffect(() => stopTensionDemo, []);

  return (
    <>
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{TENSION.hint}</p>

      <div className="hidden flex-none overflow-hidden rounded border border-line md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{TENSION.title}</caption>
          <colgroup>
            <col className="w-[19%]" />
            <col className="w-[24%]" />
            <col />
            <col className="w-[112px]" />
          </colgroup>
          <thead>
            <tr className="bg-head">
              {TENSION.head.map((h) => (
                <th key={h} scope="col" className={HEAD}>
                  {h}
                </th>
              ))}
              <th scope="col" className={HEAD}>
                <span className="sr-only">Example</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {TENSION_ROWS.map((r) => (
              <tr key={r.technique} className="border-t border-line align-top">
                <th
                  scope="row"
                  className="px-3.5 py-2.5 text-[13.5px] leading-snug font-semibold text-balance text-ink"
                >
                  {r.technique}
                </th>
                <td className="px-3.5 py-2.5 text-[13.5px] leading-relaxed text-pretty text-ink">
                  {r.what}
                </td>
                <td className="px-3.5 py-2.5 text-[13.5px] leading-relaxed text-pretty text-dim">
                  {r.how}
                </td>
                <td className="px-3.5 py-2 text-right">
                  <Hear row={r} playing={now === r.demo} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={TENSION.title} className="flex flex-col gap-2 md:hidden">
        {TENSION_ROWS.map((r) => (
          <li
            key={r.technique}
            className="flex flex-col gap-1.5 rounded border border-line bg-inset/60 px-3.5 py-3"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[14px] font-semibold text-balance text-ink">{r.technique}</h3>
              <Hear row={r} playing={now === r.demo} />
            </div>
            <p className="text-[13.5px] leading-relaxed text-ink">{r.what}</p>
            <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{r.how}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
