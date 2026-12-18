/**
 * @file src/components/mix/StockSetup.tsx
 * @author Asifur Rahman
 * @description The owner's stock-plugin setup: which Live device covers each part of a track, as a
 * v3 Panel. A table when the panel is wide enough, cards when it is narrow. Exports StockSetup.
 */

import { Panel, cx } from '@/components/v3';
import { STOCK_ROWS, STOCK_SETUP, type StockRow } from '@/content/mix';
import { WithSuiteTags } from '@/components/ui/SuiteTag';

const C = STOCK_SETUP.columns;
const HEAD = 'v3-label px-3.5 py-2 text-[10.5px]';

/** "Drum Rack (909 Core Kit)", "Reverb / Delay", with a SUITE tag on any Suite-only device. */
function Devices({ row }: { row: StockRow }) {
  return (
    <>
      <span className="font-mono text-[13px] text-ink">
        <WithSuiteTags text={row.devices.join(' / ')} />
      </span>
      {row.preset ? <span className="text-[13px] text-faint"> ({row.preset})</span> : null}
    </>
  );
}

/** The owner's stock-plugin setup: which Live 12 Standard device covers each part of a track. */
export function StockSetup({ className }: { className?: string }) {
  return (
    <Panel
      title={
        // Just under 900px the column is a few pixels short of the whole title at 12.5px.
        <span className="min-[760px]:max-[899px]:text-[12px]">{STOCK_SETUP.title}</span>
      }
      color="var(--color-amber)"
      // Beside the browser column on a tablet the panel is narrow, so the title keeps the room.
      meta={<span className="min-[760px]:max-[1179px]:hidden">Notes</span>}
      className={cx('flex-none', className)}
      bodyClassName="@container"
    >
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{STOCK_SETUP.intro}</p>

      <div className="hidden flex-none overflow-hidden rounded border border-line @min-[560px]:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{STOCK_SETUP.caption}</caption>
          <colgroup>
            <col className="w-[24%]" />
            <col className="w-[36%]" />
            <col className="w-[40%]" />
          </colgroup>
          <thead className="bg-head">
            <tr>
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
              <tr
                key={r.element}
                className="border-t border-line align-top transition-colors hover:bg-white/[0.025]"
              >
                <th scope="row" className="px-3.5 py-2 text-[13.5px] font-semibold text-ink">
                  {r.element}
                </th>
                <td className="px-3.5 py-2">
                  <Devices row={r} />
                </td>
                <td className="px-3.5 py-2 text-[13.5px] text-dim">{r.purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={STOCK_SETUP.caption} className="flex flex-col gap-1.5 @min-[560px]:hidden">
        {STOCK_ROWS.map((r) => (
          <li
            key={r.element}
            className="flex flex-col gap-1 rounded border border-line bg-inset/60 px-3.5 py-2.5"
          >
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h3 className="text-[14px] font-semibold tracking-normal text-ink">{r.element}</h3>
              <span className="min-w-0">
                <Devices row={r} />
              </span>
            </div>
            <p className="text-[13.5px] text-dim">{r.purpose}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
