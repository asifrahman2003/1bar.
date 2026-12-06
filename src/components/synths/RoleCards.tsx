/**
 * @file src/components/synths/RoleCards.tsx
 * @author Asifur Rahman
 * @description The roles a synth plays in a song (bass, lead, pad and so on) as cards, each with
 * buttons to hear it on the page's synth. Exports RoleCards.
 */
'use client';

import { useSynth } from '@/store/synth';
import { useSynthLoop } from '@/store/synthLoop';
import { playSynthNote } from '@/audio/synth';
import { startSynthLoop, stopSynthLoop } from '@/audio/synthLoop';
import {
  MORE_ROLES,
  ROLES,
  ROLES_COPY as COPY,
  synthPreset,
  type RoleHear,
  type SoundRole,
} from '@/content/synths';
import { HEAR_BUTTON } from './WaveCards';
import { WithSuiteTags } from '@/components/ui/SuiteTag';

const GRID = 'grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2';
const LINE = 'text-[14px] text-dim';
const TERM = 'font-semibold text-ink';

/**
 * The eight ways to use a synth, in order: what each does in a song, what it sounds like,
 * where it goes, how to make it on the page's synth and what to use in Live. Then two roles
 * from the same tracks that are not usually a synth.
 */
export function RoleCards() {
  return (
    // No wrapper: Section's Reveal staggers the cards of a grid that is its direct child.
    <>
      <ol aria-label={COPY.listLabel} className={GRID}>
        {ROLES.map((r, i) => (
          <li key={r.name} className="flex min-w-0">
            <RoleCard role={r} number={i + 1} />
          </li>
        ))}
      </ol>
      <section aria-labelledby="roles-more" className="flex flex-col gap-2.5">
        <h3 id="roles-more" className="label">
          {COPY.moreTitle}
        </h3>
        <ul aria-label={COPY.moreLabel} className={GRID}>
          {MORE_ROLES.map((r) => (
            <li key={r.name} className="flex min-w-0">
              <RoleCard role={r} sub />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function RoleCard({
  role: r,
  number,
  sub,
}: {
  role: SoundRole;
  number?: number;
  /** True under a heading of its own: the card's name is then one level down. */
  sub?: boolean;
}) {
  const Name = sub ? 'h4' : 'h3';
  return (
    <article className="flex min-w-0 flex-1 flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-[18px]">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        {number ? (
          <span aria-hidden="true" className="font-mono text-[13px] font-bold text-amber">
            {number}
          </span>
        ) : null}
        <Name className="text-[24px] tracking-[-0.01em]">{r.name}</Name>
        <span className="ml-auto flex items-baseline gap-2.5 font-mono text-[12px] text-dim">
          {r.source === 'added' ? (
            <span className="tracking-[0.1em] text-blue">{COPY.added}</span>
          ) : null}
          {r.range}
        </span>
      </div>
      {r.does ? (
        <p className="text-[15px]">
          <span className="sr-only">{COPY.does}: </span>
          {r.does}
        </p>
      ) : null}
      <p className={r.does ? LINE : 'text-[15px]'}>
        {r.does ? <strong className={TERM}>{COPY.sound}:</strong> : null} {r.sound}
      </p>
      <p className={LINE}>
        <strong className={TERM}>{COPY.where}:</strong> {r.where}
      </p>
      {r.make ? (
        <p className={LINE}>
          <strong className={TERM}>{COPY.make}:</strong> {r.make}
        </p>
      ) : null}
      <p className={LINE}>
        <strong className={TERM}>{COPY.live}:</strong>{' '}
        <span className="font-mono text-amber">
          <WithSuiteTags text={r.live} />
        </span>
      </p>
      {r.limit ? (
        <p className={LINE}>
          <strong className={TERM}>{COPY.limit}:</strong> {r.limit}
        </p>
      ) : null}
      {r.hear.length > 0 ? (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {r.hear.map((h) =>
            h.loop === undefined ? (
              <HearNotes key={h.label ?? h.preset} role={r.name} hear={h} />
            ) : (
              <HearLoop key={h.label ?? h.preset} role={r.name} hear={h} loop={h.loop} />
            ),
          )}
        </div>
      ) : null}
    </article>
  );
}

/** "Hear the idea: Bass, sub bass" when a role has two buttons. */
const hearName = (role: string, h: RoleHear): string =>
  h.label ? `${COPY.hear}: ${role}, ${h.label.toLowerCase()}` : `${COPY.hear}: ${role}`;

/** Sets the synth to the role's preset and plays its note or chord once. */
function HearNotes({ role, hear }: { role: string; hear: RoleHear }) {
  return (
    <button
      type="button"
      className={HEAR_BUTTON}
      aria-label={hearName(role, hear)}
      onClick={() => {
        const { params } = synthPreset(hear.preset);
        useSynth.getState().apply(params);
        // `notes` are the pitches that sound; the synth adds the preset's octave back.
        for (const midi of hear.notes) playSynthNote(midi - 12 * params.oct);
      }}
    >
      {hear.label ? `${COPY.hear}: ${hear.label}` : COPY.hear}
    </button>
  );
}

/**
 * Sets the synth to the role's preset and starts the loop at the top of the page on one of
 * its patterns. It is the same loop, so its Stop button and this one both end it.
 */
function HearLoop({ role, hear, loop }: { role: string; hear: RoleHear; loop: number }) {
  const running = useSynthLoop((x) => x.running);
  const pattern = useSynthLoop((x) => x.pattern);
  const edited = useSynthLoop((x) => x.edited);
  const on = running && pattern === loop && !edited;
  return (
    <button
      type="button"
      className={HEAR_BUTTON}
      aria-pressed={on}
      aria-label={hearName(role, hear)}
      onClick={() => {
        if (on) {
          stopSynthLoop();
          return;
        }
        useSynth.getState().apply(synthPreset(hear.preset).params);
        useSynthLoop.getState().setPattern(loop);
        startSynthLoop();
      }}
    >
      {on ? COPY.stop : COPY.hear}
    </button>
  );
}
