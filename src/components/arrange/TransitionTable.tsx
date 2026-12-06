/**
 * @file src/components/arrange/TransitionTable.tsx
 * @author Asifur Rahman
 * @description The transition effects table on the Arrange page: what each effect is and where it
 * goes. A table from 768px, cards below, so phones never scroll sideways.
 */
import { TRANSITION_HEAD, TRANSITIONS } from '@/content/arrange';

/** Transition effects: what each one is and where it goes. A table from 768px, cards below. */
export function TransitionTable() {
  return (
    <>
      <div className="hidden min-w-0 overflow-hidden rounded-[4px] border border-line bg-panel md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Transition effects</caption>
          <colgroup>
            <col className="w-[24%]" />
            <col className="w-[42%]" />
            <col className="w-[34%]" />
          </colgroup>
          <thead>
            <tr className="font-mono text-[12px] tracking-[0.1em] text-dim">
              {TRANSITION_HEAD.map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TRANSITIONS.map((t) => (
              <tr key={t.effect} className="border-t border-line align-top">
                <th scope="row" className="px-4 py-3 font-semibold">
                  {t.effect}
                </th>
                <td className="px-4 py-3 text-[14px] text-dim">{t.what}</td>
                <td className="px-4 py-3 text-[14px]">{t.where}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label="Transition effects" className="flex flex-col gap-2 md:hidden">
        {TRANSITIONS.map((t) => (
          <li
            key={t.effect}
            className="flex flex-col gap-2 rounded-[4px] border border-line bg-panel p-4"
          >
            <h4 className="font-sans text-[17px] font-semibold tracking-normal">{t.effect}</h4>
            <p className="text-[14px] text-dim">{t.what}</p>
            <div className="flex flex-col gap-1">
              <span className="label text-[11px]">Where it goes</span>
              <p className="text-[14px]">{t.where}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
