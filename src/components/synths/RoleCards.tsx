/**
 * @file src/components/synths/RoleCards.tsx
 * @author Asifur Rahman
 * @description The roles a synth plays in a song (bass, lead, pad and so on) as cards, each with
 * buttons to hear it on the page's synth. Exports RoleCards and MoreRoles.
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
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { Button } from '@/components/v3';

const LINE = 'text-[13.5px] leading-snug text-pretty text-dim';
const TERM = 'font-semibold text-ink';

/**
 * The eight ways to use a synth, in order: what each does in a song, what it sounds like,
 * where it goes, how to make it on the page's synth and what to use in Live. Two across from
 * 760px (eight cards make four full rows), one on a phone. Each card is as tall as its text,
 * so the Hear button follows its last line instead of sinking to a taller neighbour's bottom.
 */
export function RoleCards() {
  return (
    <ol
      aria-label={COPY.listLabel}
      className="grid grid-cols-1 items-start gap-2 min-[760px]:grid-cols-2"
    >
      {ROLES.map((r, i) => (
        <li key={r.name} className="flex min-w-0">
          <RoleCard role={r} number={i + 1} />
        </li>
      ))}
    </ol>
  );
}

/** The two roles from the same tracks that are not usually a synth: keys and vocal chops. */
export function MoreRoles() {
  return (
    <ul aria-label={COPY.moreLabel} className="flex flex-col gap-2">
      {MORE_ROLES.map((r) => (
        <li key={r.name} className="flex min-w-0">
          <RoleCard role={r} />
        </li>
      ))}
    </ul>
  );
}

function RoleCard({ role: r, number }: { role: SoundRole; number?: number }) {
  return (
    <article className="flex min-w-0 flex-1 flex-col gap-2 rounded border border-line bg-inset/60 p-3.5">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        {number ? (
          <span aria-hidden="true" className="font-mono text-[11px] text-faint">
            {String(number).padStart(2, '0')}
          </span>
        ) : null}
        <h3 className="text-[16px] font-semibold tracking-normal whitespace-nowrap text-ink">
          {r.name}
        </h3>
        <span className="ml-auto flex items-baseline gap-2.5 font-mono text-[11px] tracking-[0.04em] whitespace-nowrap text-faint">
          {r.source === 'added' ? <span className="text-blue">{COPY.added}</span> : null}
          {r.range}
        </span>
      </div>
      {r.does ? (
        <p className="text-[14px] leading-snug text-pretty text-ink">
          <span className="sr-only">{COPY.does}: </span>
          {r.does}
        </p>
      ) : null}
      <p className={r.does ? LINE : 'text-[14px] leading-snug text-pretty text-ink'}>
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
        <span className="text-ink">
          <WithSuiteTags text={r.live} />
        </span>
      </p>
      {r.limit ? (
        <p className={LINE}>
          <strong className={TERM}>{COPY.limit}:</strong> {r.limit}
        </p>
      ) : null}
      {r.hear.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 pt-1">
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
    <Button
      size="sm"
      aria-label={hearName(role, hear)}
      onClick={() => {
        const { params } = synthPreset(hear.preset);
        useSynth.getState().apply(params);
        // `notes` are the pitches that sound; the synth adds the preset's octave back.
        for (const midi of hear.notes) playSynthNote(midi - 12 * params.oct);
      }}
    >
      {hear.label ? `${COPY.hear}: ${hear.label}` : COPY.hear}
    </Button>
  );
}

/**
 * Sets the synth to the role's preset and starts the Playground's loop on one of its patterns.
 * It is the same loop, so its Stop button and this one both end it.
 */
function HearLoop({ role, hear, loop }: { role: string; hear: RoleHear; loop: number }) {
  const running = useSynthLoop((x) => x.running);
  const pattern = useSynthLoop((x) => x.pattern);
  const edited = useSynthLoop((x) => x.edited);
  const on = running && pattern === loop && !edited;
  return (
    <Button
      size="sm"
      pressed={on}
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
    </Button>
  );
}
