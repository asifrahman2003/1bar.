/**
 * @file src/components/notes/SuiteDiagrams.tsx
 * @author Asifur Rahman
 * @description The "What Live Suite adds" note: a map of the Suite-only devices by the job they do,
 * and a card for each one with what it is, what to try first and the Live Standard route. Both read
 * `src/content/suite.ts`, which a test keeps in step with the Suite list in `editions.ts`.
 */

import { SUITE_GUIDE_WITH_STANDARD, SUITE_JOBS, type SuiteKind } from '@/content/suite';
import { Caption, Figure, Name } from './figureKit';

const JOB_COLOR: Readonly<Record<(typeof SUITE_JOBS)[number], string>> = {
  'New synth sounds': 'var(--color-amber)',
  'Samples and textures': 'var(--color-green)',
  'Dirt and character': 'var(--color-orange)',
  'Space and echo': 'var(--color-blue)',
  'Strange and spectral': 'var(--color-violet)',
};

const byJob = SUITE_JOBS.map((job) => ({
  job,
  color: JOB_COLOR[job],
  devices: SUITE_GUIDE_WITH_STANDARD.filter((d) => d.job === job),
}));

const KindTag = ({ kind }: { kind: SuiteKind }) => (
  <span className="font-mono text-[10px] tracking-[0.08em] text-dim uppercase">{kind}</span>
);

/** Every Suite-only device, grouped by the job it does, with what Standard uses instead. */
export function SuiteMap() {
  return (
    <Figure
      title="What Suite adds, by job"
      layout="one"
      label={`The Suite-only devices grouped by job. ${byJob.map((g) => `${g.job}: ${g.devices.map((d) => `${d.name}, in Standard use ${d.standard}`).join('; ')}`).join('. ')}.`}
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-2">
        {byJob.map((g) => (
          <div key={g.job} className="flex min-w-0 flex-col gap-1.5 rounded-[3px] bg-inset p-3">
            <span className="text-[13px] font-semibold" style={{ color: g.color }}>
              {g.job}
            </span>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {g.devices.map((d) => (
                <li key={d.name} className="flex flex-col gap-0.5 rounded-[3px] bg-well p-2">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-[14px] font-semibold">{d.name}</span>
                    <KindTag kind={d.kind} />
                  </span>
                  <span className="text-[12px] leading-snug text-dim">
                    In Standard: {d.standard}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Caption>
        <Name>{SUITE_GUIDE_WITH_STANDARD.length} devices.</Name> Each name is a Suite device; the
        line under it is what does a similar job in Live Standard.
      </Caption>
    </Figure>
  );
}

/** One card per Suite device: what it is, what to try first, and the Standard route. */
export function SuiteDeviceCards() {
  return (
    <div className="flex flex-col gap-5">
      {byJob.map((g) => (
        <section key={g.job} aria-label={g.job} className="flex flex-col gap-2">
          <h3 className="m-0 flex items-center gap-2 font-sans text-[17px] font-semibold tracking-normal">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-[2px]"
              style={{ background: g.color }}
            />
            {g.job}
          </h3>
          <ul
            role="list"
            className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-2 p-0"
          >
            {g.devices.map((d) => (
              <li
                key={d.name}
                className="flex min-w-0 flex-col gap-2 rounded-[4px] border border-line bg-panel p-4"
                style={{ borderTop: `3px solid ${g.color}` }}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[20px] leading-none">{d.name}</span>
                  <KindTag kind={d.kind} />
                </span>
                <p className="m-0 text-[14px] text-dim">{d.what}</p>
                <p className="m-0 text-[14px]">
                  <span className="font-semibold">Try first. </span>
                  <span className="text-dim">{d.first}</span>
                </p>
                <p className="m-0 mt-auto border-t border-line pt-2 text-[13px]">
                  <span className="font-mono text-[11px] tracking-[0.08em] text-dim uppercase">
                    In Standard ·{' '}
                  </span>
                  <span className="text-amber">{d.standard}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
