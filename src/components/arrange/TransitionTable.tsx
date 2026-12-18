/**
 * @file src/components/arrange/TransitionTable.tsx
 * @author Asifur Rahman
 * @description The transition effects table on the Arrange page: what each effect is and where it
 * goes. A table from 768px, cards below, so phones never scroll sideways. It renders a panel
 * body; the page's Panel gives it its title.
 */
import { TRANSITION_HEAD, TRANSITIONS, TRANSITIONS_TITLE } from '@/content/arrange';

const HEAD = 'v3-label px-3.5 py-1.5 text-[10.5px] font-semibold';

/** Transition effects: what each one is and where it goes. A table from 768px, cards below. */
export function TransitionTable() {
  return (
    <>
      <div className="hidden flex-none overflow-hidden rounded border border-line md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{TRANSITIONS_TITLE}</caption>
          <colgroup>
            <col className="w-[22%]" />
            <col className="w-[42%]" />
            <col className="w-[36%]" />
          </colgroup>
          <thead>
            <tr className="bg-head">
              {TRANSITION_HEAD.map((h) => (
                <th key={h} scope="col" className={HEAD}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TRANSITIONS.map((t) => (
              <tr key={t.effect} className="border-t border-line align-top">
                <th
                  scope="row"
                  className="px-3.5 py-2.5 text-[13.5px] font-semibold whitespace-nowrap text-ink"
                >
                  {t.effect}
                </th>
                <td className="px-3.5 py-2.5 text-[13.5px] leading-relaxed text-pretty text-dim">
                  {t.what}
                </td>
                <td className="px-3.5 py-2.5 text-[13.5px] leading-relaxed text-pretty text-ink">
                  {t.where}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={TRANSITIONS_TITLE} className="flex flex-col gap-2 md:hidden">
        {TRANSITIONS.map((t) => (
          <li
            key={t.effect}
            className="flex flex-col gap-1.5 rounded border border-line bg-inset/60 px-3.5 py-3"
          >
            <h3 className="text-[14px] font-semibold text-ink">{t.effect}</h3>
            <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{t.what}</p>
            <p className="text-[13.5px] leading-relaxed text-pretty text-ink">
              <span className="v3-label mr-1.5 text-[10.5px]">Where it goes</span>
              {t.where}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
