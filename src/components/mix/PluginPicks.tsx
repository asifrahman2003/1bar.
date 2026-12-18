/**
 * @file src/components/mix/PluginPicks.tsx
 * @author Asifur Rahman
 * @description Cells for the plugin table: third-party plugin picks with links, and the Live
 * devices that do the same job. Exports PluginPicks and LiveDevices.
 */

import Link from 'next/link';
import { LINK_CLASS } from '@/components/master/shared';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import type { PluginJob, PluginPick } from '@/content/mix';

/** One or two plugins, each linked to the maker's page, or a note on why there is none. */
export function PluginPicks({ picks, note }: { picks: readonly PluginPick[]; note?: string }) {
  if (picks.length === 0) return <p className="text-[13px] text-faint">{note}</p>;
  return (
    <ul className="flex flex-col gap-2">
      {picks.map((p) => (
        <li key={p.name} className="flex min-w-0 flex-col wrap-anywhere">
          <a
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${LINK_CLASS} self-start text-[13.5px] font-semibold`}
          >
            {p.name}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <span className="text-[12.5px] text-faint">
            {p.maker}
            {p.note ? ` · ${p.note}` : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The Live devices for a job, with Suite-only ones tagged. */
export function LiveDevices({ job }: { job: PluginJob }) {
  return (
    <span className="flex flex-col gap-1.5">
      {job.live.length > 0 ? (
        <span className="font-mono text-[13px] text-ink">
          {job.live.map((d, i) => (
            <span key={d.name}>
              {i > 0 ? ', ' : null}
              <WithSuiteTags text={d.name} />
              {d.detail ? ` (${d.detail})` : null}
            </span>
          ))}
        </span>
      ) : null}
      {job.liveNote ? <span className="text-[13px] text-dim">{job.liveNote}</span> : null}
      {job.liveLink ? (
        <Link href={job.liveLink.href} className={`${LINK_CLASS} self-start text-[13px]`}>
          {job.liveLink.label}
        </Link>
      ) : null}
    </span>
  );
}
