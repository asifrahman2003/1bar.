/**
 * @file src/components/notes/PackDiagrams.tsx
 * @author Asifur Rahman
 * @description The "Packs in Live Suite" note: a map of every pack by job with its download size
 * drawn as a bar, so you can see what is worth installing first, and a card for each pack with what
 * is in it and when to use it. Both read `src/content/packs.ts`.
 */

import { formatSize, packsByJob, PACKS, totalPackMb, type PackJob } from '@/content/packs';
import { Caption, Figure, Name } from './figureKit';

const JOB_COLOR: Readonly<Record<PackJob, string>> = {
  'Drums and percussion': 'var(--color-orange)',
  'Sounds for a style': 'var(--color-pink)',
  'Keys, guitar and voice': 'var(--color-amber)',
  Orchestral: 'var(--color-yellow)',
  'Textures and found sounds': 'var(--color-green)',
  'Suite devices': 'var(--color-blue)',
  'Max for Live tools': 'var(--color-violet)',
};

const LARGEST = Math.max(...PACKS.map((p) => p.mb ?? 0));
const size = (mb: number | null) => (mb === null ? 'built in' : formatSize(mb));

/** Every pack by job, with a bar for its download size. */
export function PackMap() {
  return (
    <Figure
      title="Your Suite packs, by job and size"
      layout="one"
      label={`All ${PACKS.length} packs grouped by job, with download sizes. ${packsByJob
        .map((g) => `${g.job}: ${g.packs.map((p) => `${p.name}, ${size(p.mb)}`).join('; ')}`)
        .join('. ')}.`}
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-2">
        {packsByJob.map((g) => (
          <div key={g.job} className="flex min-w-0 flex-col gap-1.5 rounded-[3px] bg-inset p-3">
            <span className="text-[13px] font-semibold" style={{ color: JOB_COLOR[g.job] }}>
              {g.job}
            </span>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {g.packs.map((p) => (
                <li key={p.name} className="flex flex-col gap-0.5">
                  <span className="flex items-baseline justify-between gap-2 text-[13px]">
                    <span className="min-w-0 truncate">{p.name}</span>
                    <span className="flex-none font-mono text-[11px] text-dim">{size(p.mb)}</span>
                  </span>
                  <span className="h-1 overflow-hidden rounded-[1px] bg-well">
                    <span
                      className="block h-full"
                      style={{
                        width: p.mb === null ? '100%' : `${Math.max(2, (p.mb / LARGEST) * 100)}%`,
                        background: JOB_COLOR[g.job],
                        opacity: p.mb === null ? 0.35 : 1,
                      }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Caption>
        <Name>About {Math.round(totalPackMb / 1000)} GB in all.</Name> Each bar is a pack&apos;s
        download size next to the largest, Drone Lab. The faint full bars are devices built into
        Suite: nothing to download.
      </Caption>
    </Figure>
  );
}

/** One card per pack: what is in it and when to use it, grouped by job. */
export function PackCards() {
  return (
    <div className="flex flex-col gap-5">
      {packsByJob.map((g) => (
        <section key={g.job} aria-label={g.job} className="flex flex-col gap-2">
          <h3 className="m-0 flex items-center gap-2 font-sans text-[17px] font-semibold tracking-normal">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-[2px]"
              style={{ background: JOB_COLOR[g.job] }}
            />
            {g.job}
          </h3>
          <ul
            role="list"
            className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-2 p-0"
          >
            {g.packs.map((p) => (
              <li
                key={p.name}
                className="flex min-w-0 flex-col gap-2 rounded-[4px] border border-line bg-panel p-4"
                style={{ borderTop: `3px solid ${JOB_COLOR[g.job]}` }}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[19px] leading-tight">{p.name}</span>
                  <span className="flex-none font-mono text-[11px] text-dim">{size(p.mb)}</span>
                </span>
                <span className="font-mono text-[10px] tracking-[0.08em] text-dim uppercase">
                  by {p.by}
                </span>
                <p className="m-0 text-[14px] text-dim">{p.what}</p>
                <p className="m-0 mt-auto border-t border-line pt-2 text-[14px]">
                  <span className="font-semibold">Use it for. </span>
                  <span className="text-dim">{p.use}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
