/**
 * @file src/components/notes/Live13Diagrams.tsx
 * @author Asifur Rahman
 * @description The "Live 13" note: where the release is, and a card per new feature with the note
 * it changes. Both read `src/content/live13.ts`, so updating that file updates the note.
 */

import {
  LIVE13,
  LIVE13_FEATURES,
  LIVE13_KINDS,
  live13Status,
  type Live13Kind,
  type Live13Stage,
} from '@/content/live13';
import { Caption, Figure, Name } from './figureKit';

const STEPS: readonly { stage: Live13Stage; name: string; when: string }[] = [
  { stage: 'announced', name: 'Announced', when: LIVE13.announced },
  { stage: 'beta', name: 'Public beta', when: 'Standard and Suite owners' },
  { stage: 'released', name: 'Released', when: LIVE13.released ?? LIVE13.window },
];
const reached = STEPS.findIndex((s) => s.stage === LIVE13.stage);

/** The road to release: announced, public beta, released, with where it is now. */
export function Live13Timeline() {
  return (
    <Figure
      title="Live 13 · where it is now"
      layout="one"
      label={`Three steps: announced on ${LIVE13.announced}, a public beta, and the release, ${LIVE13.released ? `on ${LIVE13.released}` : `planned for ${LIVE13.window}`}. ${live13Status()}`}
    >
      <ol className="m-0 grid list-none grid-cols-3 gap-1 p-0">
        {STEPS.map((s, i) => {
          const done = i <= reached;
          const now = i === reached;
          return (
            <li key={s.stage} className="flex min-w-0 flex-col gap-1.5">
              <span
                className="h-1.5 rounded-[1px]"
                style={{ background: done ? 'var(--color-amber)' : 'var(--color-raised)' }}
              />
              <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span
                  aria-hidden="true"
                  className="size-2.5 flex-none rounded-full"
                  style={{
                    background: done ? 'var(--color-amber)' : 'transparent',
                    border: `2px solid ${done ? 'var(--color-amber)' : 'var(--color-faint)'}`,
                  }}
                />
                <span className={`text-[13px] font-semibold ${done ? '' : 'text-dim'}`}>
                  {s.name}
                </span>
                {now ? (
                  <span className="font-mono text-[10px] tracking-[0.08em] text-amber">NOW</span>
                ) : null}
              </span>
              <span className="font-mono text-[11px] text-dim">{s.when}</span>
            </li>
          );
        })}
      </ol>
      <Caption>
        <Name>{live13Status()}</Name> Everything you can do in Live 12 still works in Live 13,
        Ableton says, so the rest of these notes stay true. Last checked {LIVE13.checked}.
      </Caption>
    </Figure>
  );
}

const KIND_COLOR: Readonly<Record<Live13Kind, string>> = {
  'New instruments and effects': 'var(--color-amber)',
  Mixing: 'var(--color-green)',
  'Writing and editing': 'var(--color-blue)',
  'Racks and sounds': 'var(--color-violet)',
  'Push and Link': 'var(--color-pink)',
};

/** One card per new feature: what it is, the edition, and which note it changes. */
export function Live13Cards() {
  return (
    <div className="flex flex-col gap-5">
      {LIVE13_KINDS.map((kind) => (
        <section key={kind} aria-label={kind} className="flex flex-col gap-2">
          <h3 className="m-0 flex items-center gap-2 font-sans text-[17px] font-semibold tracking-normal">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-[2px]"
              style={{ background: KIND_COLOR[kind] }}
            />
            {kind}
          </h3>
          <ul
            role="list"
            className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-2 p-0"
          >
            {LIVE13_FEATURES.filter((f) => f.kind === kind).map((f) => (
              <li
                key={f.name}
                className="flex min-w-0 flex-col gap-2 rounded-[4px] border border-line bg-panel p-4"
                style={{ borderTop: `3px solid ${KIND_COLOR[kind]}` }}
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[19px] leading-tight">{f.name}</span>
                  <span
                    className={`flex-none font-mono text-[10px] tracking-[0.08em] uppercase ${f.edition === 'suite' ? 'text-amber' : 'text-dim'}`}
                  >
                    {f.edition === 'suite' ? 'Suite' : 'Edition TBC'}
                  </span>
                </span>
                <p className="m-0 text-[14px] text-dim">{f.what}</p>
                {f.standard ? (
                  <p className="m-0 text-[13px]">
                    <span className="font-mono text-[11px] tracking-[0.08em] text-dim uppercase">
                      In Standard ·{' '}
                    </span>
                    <span className="text-amber">{f.standard}</span>
                  </p>
                ) : null}
                <p className="m-0 mt-auto border-t border-line pt-2 text-[14px]">
                  <a
                    href={`/notes#${f.note.id}`}
                    className="font-semibold text-ink underline decoration-faint underline-offset-2 hover:text-amber hover:decoration-amber"
                  >
                    {f.note.title}
                  </a>
                  <span className="text-dim">: {f.note.change}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
