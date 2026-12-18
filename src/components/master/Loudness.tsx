/**
 * @file src/components/master/Loudness.tsx
 * @author Asifur Rahman
 * @description Loudness on the Master page: the per-platform targets with each target as an Lcd
 * readout (a table when the panel is wide, cards when narrow), and the LUFS primer with the
 * advice and sources for the guide column, and the three numbers on their own for the checklist.
 * Exports LoudnessTable, LoudnessGuide and LoudnessTargets.
 */

import { Callout, Lcd, Panel, Readout } from '@/components/v3';
import {
  LOUDNESS_ADVICE,
  LOUDNESS_FOOTNOTE,
  LOUDNESS_INTRO,
  LOUDNESS_READOUTS,
  LOUDNESS_SOURCES,
  LOUDNESS_TABLE,
  LUFS_PRIMER,
  MASTER_COPY,
  TARGET_STATUS_LABEL,
  type LoudnessRow,
} from '@/content/master';
import { LinkList } from './shared';

const HEAD = 'v3-label px-3.5 py-2 text-[10.5px]';

/** The normalisation level as a display readout, labelled with how sure the figure is. */
function Target({ row }: { row: LoudnessRow }) {
  return <Lcd label={TARGET_STATUS_LABEL[row.status]} value={row.target} />;
}

/** The three readouts: streaming loudness, true-peak ceiling and the club range. */
function Readouts() {
  return (
    <div className="grid flex-none grid-cols-1 gap-2 @min-[560px]:grid-cols-3">
      {LOUDNESS_READOUTS.map((r) => (
        <Readout key={r.label} label={r.label} value={r.value} unit={r.unit} note={r.note} />
      ))}
    </div>
  );
}

/** The three numbers on their own, under the checklist, for its loudness and true-peak ticks. */
export function LoudnessTargets() {
  return (
    <Panel
      title={MASTER_COPY.targetsTitle}
      color="var(--color-blue)"
      meta={MASTER_COPY.loudnessMeta}
      className="flex-none"
      scroll={false}
      bodyClassName="@container"
    >
      <Readouts />
    </Panel>
  );
}

/** Normalisation level and peak ceiling for each service, plus what it means for you. */
export function LoudnessTable() {
  return (
    <Panel
      title={MASTER_COPY.loudnessTitle}
      color="var(--color-blue)"
      meta={MASTER_COPY.loudnessMeta}
      grow
      bodyClassName="@container"
    >
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{LOUDNESS_INTRO.intro}</p>
      <Readouts />

      {/* A table when the panel is wide enough; stacked cards when four columns will not fit. */}
      <div className="hidden flex-none overflow-hidden rounded border border-line @min-[640px]:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">Loudness targets by platform</caption>
          <colgroup>
            <col className="w-[17%]" />
            <col className="w-[24%]" />
            <col className="w-[21%]" />
            <col className="w-[38%]" />
          </colgroup>
          <thead className="bg-head">
            <tr>
              <th scope="col" className={HEAD}>
                Platform
              </th>
              <th scope="col" className={HEAD}>
                Normalises to
              </th>
              <th scope="col" className={HEAD}>
                True-peak ceiling
              </th>
              <th scope="col" className={HEAD}>
                What it means for you
              </th>
            </tr>
          </thead>
          <tbody>
            {LOUDNESS_TABLE.map((r) => (
              <tr
                key={r.platform}
                className="border-t border-line align-top transition-colors hover:bg-white/[0.025]"
              >
                <th scope="row" className="px-3.5 py-2.5 text-[13.5px] font-semibold text-ink">
                  {r.platform}
                </th>
                <td className="px-3.5 py-2.5">
                  <Target row={r} />
                </td>
                <td className="px-3.5 py-2.5 text-[13.5px] text-pretty text-ink">{r.ceiling}</td>
                <td className="px-3.5 py-2.5 text-[13px] leading-relaxed text-pretty text-dim">
                  {r.meaning}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul
        aria-label="Loudness targets by platform"
        className="flex flex-col gap-2 @min-[640px]:hidden"
      >
        {LOUDNESS_TABLE.map((r) => (
          <li
            key={r.platform}
            className="flex flex-col gap-2.5 rounded border border-line bg-inset/60 px-3.5 py-3"
          >
            <h3 className="text-[14px] font-semibold tracking-normal text-ink">{r.platform}</h3>
            <div className="flex flex-wrap items-center gap-3">
              <Target row={r} />
              <p className="min-w-0 flex-1 basis-[140px] text-[13px] text-ink">
                <span className="v3-label mr-1.5 text-[10px]">True peak</span>
                {r.ceiling}
              </p>
            </div>
            <p className="text-[13px] leading-relaxed text-pretty text-dim">{r.meaning}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** LUFS, dBFS and dB true peak explained, the one-master advice, and where the figures come from. */
export function LoudnessGuide() {
  return (
    <Panel title={LUFS_PRIMER.title} color="var(--color-blue)" meta="LUFS · dBFS · dBTP" grow>
      {LUFS_PRIMER.body.map((p) => (
        <p key={p} className="text-[13.5px] leading-relaxed text-pretty text-dim">
          {p}
        </p>
      ))}
      <Callout label={MASTER_COPY.advice}>{LOUDNESS_ADVICE}</Callout>
      <p className="text-[12.5px] leading-relaxed text-faint">
        {LOUDNESS_FOOTNOTE.lead}{' '}
        <LinkList links={LOUDNESS_FOOTNOTE.sources.map((k) => LOUDNESS_SOURCES[k])} />{' '}
        {LOUDNESS_FOOTNOTE.tail}
      </p>
    </Panel>
  );
}
