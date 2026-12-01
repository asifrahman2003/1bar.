'use client';

import { useSynth } from '@/store/synth';
import { playSynthNote } from '@/audio/synth';
import { SYNTH_EXTRAS_OFF } from '@/theory/synth';
import { ROLES } from '@/content/synths';
import { HEAR_BUTTON } from './WaveCards';
import { WithSuiteTags } from '@/components/ui/SuiteTag';

/** Sub bass to FX: what each role sounds like, where it goes, what to use in Live. */
export function RoleCards() {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
      {ROLES.map((r) => (
        <article
          key={r.name}
          className="flex flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-[18px]"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-2.5 gap-y-1">
            <h3 className="text-[24px] tracking-[-0.01em]">{r.name}</h3>
            <span className="font-mono text-[12px] text-dim">{r.range}</span>
          </div>
          <p className="text-[15px]">{r.sound}</p>
          <p className="text-[14px] text-dim">
            <strong className="font-semibold text-ink">Where:</strong> {r.where}
          </p>
          <p className="text-[14px] text-dim">
            <strong className="font-semibold text-ink">In Live:</strong>{' '}
            <span className="font-mono text-amber">
              <WithSuiteTags text={r.live} />
            </span>
          </p>
          {r.preset ? (
            <button
              type="button"
              className={HEAR_BUTTON}
              aria-label={`Hear the idea: ${r.name}`}
              onClick={() => {
                const p = r.preset!;
                // The roles only name the basic controls: switch the rest off, so a detune or
                // sub left on in the playground does not colour the example.
                useSynth.getState().apply({ ...SYNTH_EXTRAS_OFF, ...p });
                // `note` is the pitch that sounds; the synth adds the preset's octave back.
                playSynthNote(r.note - 12 * (p.oct ?? 0));
              }}
            >
              Hear the idea
            </button>
          ) : null}
        </article>
      ))}
    </div>
  );
}
