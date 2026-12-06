/**
 * @file src/components/mix/StockSetup.tsx
 * @author Asifur Rahman
 * @description The owner's stock-plugin setup: which Live device covers each part of a track. A
 * table from 768px, cards below. Exports StockSetup, a server component.
 */

import { STOCK_ROWS, STOCK_SETUP, type StockRow } from '@/content/mix';
import { WithSuiteTags } from '@/components/ui/SuiteTag';

const C = STOCK_SETUP.columns;
const HEAD = 'px-4 py-3 font-normal';

/** "Drum Rack (909 Core Kit)", "Reverb / Delay", with a SUITE tag on any Suite-only device. */
function Devices({ row }: { row: StockRow }) {
  return (
    <>
      <span className="font-mono text-[13px] text-amber">
        <WithSuiteTags text={row.devices.join(' / ')} />
      </span>
      {row.preset ? <span className="text-[14px] text-dim"> ({row.preset})</span> : null}
    </>
  );
}

/** The owner's stock-plugin setup: which Live 12 Standard device covers each part of a track. */
export function StockSetup() {
  return (
    <section aria-labelledby="stock-setup-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 id="stock-setup-title" className="font-sans text-[20px] font-semibold tracking-normal">
          {STOCK_SETUP.title}
        </h3>
        <span className="font-mono text-[11px] tracking-[0.08em] text-amber uppercase">
          My notes
        </span>
      </div>
      <p className="max-w-[62ch] text-[15px] text-dim">{STOCK_SETUP.intro}</p>

      <div className="hidden overflow-hidden rounded-[4px] border border-line bg-panel md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{STOCK_SETUP.caption}</caption>
          <colgroup>
            <col className="w-[24%]" />
            <col className="w-[36%]" />
            <col className="w-[40%]" />
          </colgroup>
          <thead>
            <tr className="font-mono text-[12px] tracking-[0.1em] text-dim uppercase">
              <th scope="col" className={HEAD}>
                {C.element}
              </th>
              <th scope="col" className={HEAD}>
                {C.device}
              </th>
              <th scope="col" className={HEAD}>
                {C.purpose}
              </th>
            </tr>
          </thead>
          <tbody>
            {STOCK_ROWS.map((r) => (
              <tr key={r.element} className="border-t border-line align-top">
                <th scope="row" className="px-4 py-3 text-[15px] font-semibold">
                  {r.element}
                </th>
                <td className="px-4 py-3">
                  <Devices row={r} />
                </td>
                <td className="px-4 py-3 text-[14px] text-dim">{r.purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={STOCK_SETUP.caption} className="flex flex-col gap-1.5 md:hidden">
        {STOCK_ROWS.map((r) => (
          <li
            key={r.element}
            className="flex flex-col gap-1 rounded-[4px] border border-line bg-panel px-4 py-3"
          >
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h4 className="font-sans text-[16px] font-semibold tracking-normal">{r.element}</h4>
              <span className="min-w-0">
                <Devices row={r} />
              </span>
            </div>
            <p className="text-[14px] text-dim">{r.purpose}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
