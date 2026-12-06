/**
 * @file src/components/master/Loudness.tsx
 * @author Asifur Rahman
 * @description Loudness content for the Master page: a short LUFS primer and the per-platform
 * loudness targets (a table from 768px, cards below). Exports LoudnessPrimer and LoudnessTable.
 */

import { Panel } from '@/components/ui/Panel';
import {
  LOUDNESS_ADVICE,
  LOUDNESS_FOOTNOTE,
  LOUDNESS_SOURCES,
  LOUDNESS_TABLE,
  LUFS_PRIMER,
  TARGET_STATUS_LABEL,
  type LoudnessRow,
  type TargetStatus,
} from '@/content/master';
import { LinkList } from './shared';

const STATUS_COLOR: Record<TargetStatus, string> = {
  published: 'var(--color-green)',
  unpublished: 'var(--color-dim)',
  none: 'var(--color-orange)',
};

/** "Published", "Not published" or "No normalisation", under the target. */
function Status({ status }: { status: TargetStatus }) {
  return (
    <span
      className="font-mono text-[11px] uppercase tracking-[0.08em]"
      style={{ color: STATUS_COLOR[status] }}
    >
      {TARGET_STATUS_LABEL[status]}
    </span>
  );
}

/** LUFS, dBFS and dB true peak in one small panel. */
export function LoudnessPrimer() {
  return (
    <Panel
      title={LUFS_PRIMER.title}
      color="var(--color-blue)"
      meta="LUFS · dBFS · dBTP"
      bodyClassName="flex flex-col gap-2.5 p-4 sm:p-5"
    >
      {LUFS_PRIMER.body.map((p) => (
        <p key={p} className="max-w-[80ch] text-[15px] text-dim">
          {p}
        </p>
      ))}
    </Panel>
  );
}

const HEAD = 'px-4 py-3 font-normal';

/** Normalisation level and peak ceiling for each service, plus what it means for you. */
export function LoudnessTable() {
  return (
    <div className="flex flex-col gap-3">
      {/* A table from 768px up; stacked cards below, where four columns will not fit. */}
      <div className="hidden overflow-hidden rounded-[4px] border border-line bg-panel md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Loudness targets by platform</caption>
          <colgroup>
            <col className="w-[17%]" />
            <col className="w-[19%]" />
            <col className="w-[22%]" />
            <col className="w-[42%]" />
          </colgroup>
          <thead>
            <tr className="font-mono text-[12px] tracking-[0.1em] text-dim">
              <th scope="col" className={HEAD}>
                PLATFORM
              </th>
              <th scope="col" className={HEAD}>
                NORMALISES TO
              </th>
              <th scope="col" className={HEAD}>
                TRUE-PEAK CEILING
              </th>
              <th scope="col" className={HEAD}>
                WHAT IT MEANS FOR YOU
              </th>
            </tr>
          </thead>
          <tbody>
            {LOUDNESS_TABLE.map((r) => (
              <tr key={r.platform} className="border-t border-line align-top">
                <th scope="row" className="px-4 py-3 font-semibold">
                  {r.platform}
                </th>
                <td className="px-4 py-3">
                  <span className="flex flex-col gap-1">
                    <span className="font-mono text-[14px] font-bold text-amber">{r.target}</span>
                    <Status status={r.status} />
                  </span>
                </td>
                <td className="px-4 py-3 text-[14px]">{r.ceiling}</td>
                <td className="px-4 py-3 text-[14px] text-dim">{r.meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label="Loudness targets by platform" className="flex flex-col gap-2 md:hidden">
        {LOUDNESS_TABLE.map((r) => (
          <LoudnessCard key={r.platform} row={r} />
        ))}
      </ul>

      <p className="text-[15px]">
        <span className="hl">{LOUDNESS_ADVICE}</span>
      </p>

      <p className="text-[14px] text-dim">
        {LOUDNESS_FOOTNOTE.lead}{' '}
        <LinkList links={LOUDNESS_FOOTNOTE.sources.map((k) => LOUDNESS_SOURCES[k])} />{' '}
        {LOUDNESS_FOOTNOTE.tail}
      </p>
    </div>
  );
}

/** One platform as a card, for phones, where the table's columns will not fit. */
function LoudnessCard({ row: r }: { row: LoudnessRow }) {
  return (
    <li className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-4">
      <h3 className="font-sans text-[17px] font-semibold tracking-normal">{r.platform}</h3>
      <dl className="grid grid-cols-2 gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <dt className="label text-[11px]">Normalises to</dt>
          <dd className="flex flex-col gap-1">
            <span className="font-mono text-[14px] font-bold text-amber">{r.target}</span>
            <Status status={r.status} />
          </dd>
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <dt className="label text-[11px]">True-peak ceiling</dt>
          <dd className="text-[14px]">{r.ceiling}</dd>
        </div>
      </dl>
      <p className="text-[14px] text-dim">{r.meaning}</p>
    </li>
  );
}
