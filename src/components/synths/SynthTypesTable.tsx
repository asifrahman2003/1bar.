/**
 * @file src/components/synths/SynthTypesTable.tsx
 * @author Asifur Rahman
 * @description The "Five kinds of synth" table: subtractive, additive, FM, wavetable and sampling,
 * each with a small drawing of the idea. Exports SynthTypesTable.
 */

import { SYNTH_TYPES } from '@/content/synths';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { SynthTypeArt } from './SynthTypeArt';

const HEAD = 'px-4 py-3 font-normal';

/**
 * Subtractive, additive, FM, wavetable and sampling, each with a small drawing of the idea.
 * A table from 768px, cards below.
 */
export function SynthTypesTable() {
  return (
    <>
      <div className="hidden overflow-hidden rounded-[4px] border border-line bg-panel md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Five kinds of synth</caption>
          <colgroup>
            <col className="w-[19.6%]" />
            <col className="w-[31.4%]" />
            <col className="w-[25.5%]" />
            <col className="w-[23.5%]" />
          </colgroup>
          <thead>
            <tr className="font-mono text-[12px] tracking-[0.1em] text-dim">
              <th scope="col" className={HEAD}>
                TYPE
              </th>
              <th scope="col" className={HEAD}>
                HOW IT WORKS
              </th>
              <th scope="col" className={HEAD}>
                GOOD FOR
              </th>
              <th scope="col" className={HEAD}>
                IN LIVE
              </th>
            </tr>
          </thead>
          <tbody>
            {SYNTH_TYPES.map((t) => (
              <tr key={t.type} className="border-t border-line align-top">
                <th scope="row" className="px-4 py-3.5 text-[16px] font-semibold">
                  {t.type}
                  <SynthTypeArt type={t.type} className="mt-2.5" />
                </th>
                <td className="px-4 py-3.5 text-[14px] text-dim">{t.how}</td>
                <td className="px-4 py-3.5 text-[14px]">{t.good}</td>
                <td className="px-4 py-3.5 font-mono text-[13px] text-amber">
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
            className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-4"
          >
            <h3 className="font-sans text-[17px] font-semibold tracking-normal">{t.type}</h3>
            <SynthTypeArt type={t.type} />
            <p className="text-[14px] text-dim">{t.how}</p>
            <dl className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-1">
                <dt className="label text-[11px]">Good for</dt>
                <dd className="text-[14px]">{t.good}</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="label text-[11px]">In Live</dt>
                <dd className="font-mono text-[13px] text-amber">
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
