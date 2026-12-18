/**
 * @file src/components/synths/SynthTypesTable.tsx
 * @author Asifur Rahman
 * @description The "Five kinds of synth" table: subtractive, additive, FM, wavetable and sampling,
 * each with a small drawing of the idea. Exports SynthTypesTable.
 */

import { SYNTH_TYPES } from '@/content/synths';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { SynthTypeArt } from './SynthTypeArt';

const HEAD = 'v3-label px-3.5 py-2 font-semibold';

/**
 * Subtractive, additive, FM, wavetable and sampling, each with a small drawing of the idea.
 * A table from 768px, cards below.
 */
export function SynthTypesTable() {
  return (
    <>
      {/* Rows are as tall as their content; spare panel height stays below the table. */}
      <div className="hidden overflow-hidden rounded border border-line md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Five kinds of synth</caption>
          <colgroup>
            <col className="w-[27%]" />
            <col className="w-[29%]" />
            <col className="w-[23%]" />
            <col className="w-[21%]" />
          </colgroup>
          <thead>
            <tr className="h-[34px] bg-head">
              <th scope="col" className={HEAD}>
                Type
              </th>
              <th scope="col" className={HEAD}>
                How it works
              </th>
              <th scope="col" className={HEAD}>
                Good for
              </th>
              <th scope="col" className={HEAD}>
                In Live
              </th>
            </tr>
          </thead>
          <tbody>
            {SYNTH_TYPES.map((t) => (
              <tr key={t.type} className="border-t border-line align-top">
                <th
                  scope="row"
                  className="px-3.5 py-2.5 text-[14px] leading-snug font-semibold whitespace-nowrap text-ink"
                >
                  {/* The drawing sits beside the name, so each row is only as tall as it. The name
                      keeps to the top, level with the first line of the other cells. */}
                  <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                    {t.type}
                    <SynthTypeArt type={t.type} className="w-[150px] flex-none" />
                  </span>
                </th>
                <td className="px-3.5 py-2.5 text-[13.5px] leading-snug text-pretty text-dim">
                  {t.how}
                </td>
                <td className="px-3.5 py-2.5 text-[13.5px] leading-snug text-pretty text-ink">
                  {t.good}
                </td>
                <td className="px-3.5 py-2.5 text-[13.5px] leading-snug text-pretty text-ink">
                  <WithSuiteTags text={t.live} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label="Five kinds of synth" className="flex flex-col gap-2 md:hidden">
        {SYNTH_TYPES.map((t) => (
          <li
            key={t.type}
            className="flex flex-col gap-2.5 rounded border border-line bg-inset/60 p-3.5"
          >
            <h3 className="text-[15px] font-semibold tracking-normal text-ink">{t.type}</h3>
            <SynthTypeArt type={t.type} />
            <p className="text-[13.5px] leading-snug text-dim">{t.how}</p>
            <dl className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-1">
                <dt className="v3-label">Good for</dt>
                <dd className="text-[13.5px] text-ink">{t.good}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="v3-label">In Live</dt>
                <dd className="text-[13.5px] text-ink">
                  <WithSuiteTags text={t.live} />
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
