/**
 * @file src/components/arrange/TensionTable.tsx
 * @author Asifur Rahman
 * @description The "What creates tension" table from the owner's notes, with how to do each
 * technique in Live and a short playable example of each. A table from 768px, cards below.
 */
'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { TENSION, TENSION_ROWS, type TensionRow } from '@/content/arrange';
import {
  stopTensionDemo,
  subscribeTensionDemo,
  tensionDemoKind,
  toggleTensionDemo,
} from '@/audio/tensionDemo';

/** Plays one technique on its own: four bars, then a bar of drop. */
function HearButton({ row, playing }: { row: TensionRow; playing: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={playing}
      aria-label={`${playing ? TENSION.stop : TENSION.hear}: ${row.technique}`}
      onClick={() => toggleTensionDemo(row.demo)}
      className="opt self-start border-amber bg-transparent font-semibold whitespace-nowrap text-amber hover:border-amber"
    >
      {playing ? TENSION.stop : TENSION.hear}
    </button>
  );
}

/**
 * The owner's "What creates tension" table, with how to do each one in Live and an example
 * of each on its own. A table from 768px, cards below.
 */
export function TensionTable() {
  const now = useSyncExternalStore(subscribeTensionDemo, tensionDemoKind, () => null);
  // Leaving the page stops the sound.
  useEffect(() => stopTensionDemo, []);

  return (
    <div className="flex flex-col gap-3 rounded-[4px] border border-line bg-panel p-4 md:p-5">
      <span className="font-mono text-[12px] tracking-[0.1em] text-amber">{TENSION.kicker}</span>

      <table className="hidden w-full table-fixed border-collapse text-left md:table">
        <caption className="sr-only">{TENSION.title}</caption>
        <colgroup>
          <col className="w-[19%]" />
          <col className="w-[24%]" />
          <col />
          <col className="w-[92px]" />
        </colgroup>
        <thead>
          <tr className="font-mono text-[12px] tracking-[0.1em] text-dim">
            {TENSION.head.map((h) => (
              <th key={h} scope="col" className="py-2 pr-4 font-normal">
                {h}
              </th>
            ))}
            <th scope="col" className="py-2 font-normal">
              <span className="sr-only">Example</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {TENSION_ROWS.map((r) => (
            <tr key={r.technique} className="border-t border-line align-top">
              <th scope="row" className="py-3 pr-4 font-semibold">
                {r.technique}
              </th>
              <td className="py-3 pr-4 text-[14px] text-dim">{r.what}</td>
              <td className="py-3 pr-4 text-[14px] text-dim">{r.how}</td>
              <td className="py-3 text-right">
                <HearButton row={r} playing={now === r.demo} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul aria-label={TENSION.title} className="flex flex-col md:hidden">
        {TENSION_ROWS.map((r) => (
          <li key={r.technique} className="flex flex-col gap-1.5 border-t border-line py-3">
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-sans text-[16px] font-semibold tracking-normal">{r.technique}</h4>
              <HearButton row={r} playing={now === r.demo} />
            </div>
            <p className="text-[14px]">{r.what}</p>
            <p className="text-[14px] text-dim">{r.how}</p>
          </li>
        ))}
      </ul>

      <p className="m-0 border-t border-line pt-3 text-[13px] text-dim">{TENSION.hint}</p>
    </div>
  );
}
