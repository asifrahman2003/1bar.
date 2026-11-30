'use client';

import type { CSSProperties } from 'react';
import { MIDI_EFFECTS, MIDI_FX_CHAIN, MIDI_FX_COPY } from '@/content/chords';
import { chordShifts } from '@/theory/chords';
import { useChords } from '@/store/chords';
import { useKey } from './useKey';

/** Live's MIDI effects as device cards, with Chord and Scale settings for the current key. */
export function MidiEffects() {
  const k = useKey();
  const degree = useChords((s) => s.degree);

  const cur = k.chords.length === 7 ? k.chords[Math.min(degree, 6)]! : null;
  const live = {
    chord: cur
      ? MIDI_FX_COPY.chord(
          cur.name,
          chordShifts(cur.midi)
            .map((s) => `+${s}`)
            .join(', '),
        )
      : MIDI_FX_COPY.chordNone,
    scale: MIDI_FX_COPY.scale(k.title),
  };

  return (
    <div className="flex flex-col gap-7">
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
        {MIDI_EFFECTS.map((fx) => (
          <li key={fx.name} className="panel flex flex-col">
            <div className="panel-head" style={{ '--head': fx.color } as CSSProperties}>
              <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-bg" />
              <h3 className="font-sans text-[13px] font-bold tracking-normal">{fx.name}</h3>
            </div>
            <div className="flex flex-col gap-2.5 p-4">
              <p className="text-[15px]">{fx.what}</p>
              <p className="text-[14px] text-dim">{fx.use}</p>
              {fx.live ? (
                <p className="text-[15px]">
                  <span className="hl">{live[fx.live]}</span>
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5">
        <span className="font-mono text-[12px] tracking-[0.1em] text-blue uppercase">
          Added · {MIDI_FX_COPY.chainLabel}
        </span>
        <ol className="flex flex-wrap gap-1">
          {MIDI_FX_CHAIN.map((c, i) => (
            <li
              key={c.name}
              className="flex min-w-0 flex-[1_1_150px] flex-col gap-0.5 rounded-[4px] p-3 text-bg"
              style={{ background: c.color }}
            >
              <span className="font-mono text-[12px] font-bold">{i + 1}</span>
              <span className="text-[16px] font-semibold">{c.name}</span>
              <span className="text-[13px]">{c.body}</span>
            </li>
          ))}
        </ol>
        <p className="text-[15px]">
          <span className="hl">{MIDI_FX_COPY.chainNote}</span>
        </p>
      </div>
    </div>
  );
}
