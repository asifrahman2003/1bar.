/**
 * @file src/components/chords/MidiEffects.tsx
 * @author Asifur Rahman
 * @description The MIDI effects section of the Chords page. Exports `MidiEffects`: Live's MIDI
 * effects as device cards, a suggested chain, the owner's comparisons and the rest of the devices.
 *
 * Chord and Scale settings are worked out for the current key and selected chord.
 */
'use client';

import type { CSSProperties } from 'react';
import {
  FX_COMPARISONS,
  MIDI_EFFECTS,
  MIDI_FX_CHAIN,
  MIDI_FX_COPY,
  MIDI_FX_MPE,
  MIDI_FX_REST,
  MIDI_FX_REST_COPY,
  type FxComparison,
  type MidiEffectBrief,
} from '@/content/chords';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { chordShifts } from '@/theory/chords';
import { useChords } from '@/store/chords';
import { useKey } from './useKey';

const SOURCE = {
  notes: { label: 'My notes', className: 'text-amber' },
  added: { label: 'Added', className: 'text-blue' },
} as const;

/** One device per row: name on the left from 640px, stacked above its meaning on phones. */
function BriefList({ items, label }: { items: readonly MidiEffectBrief[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-col">
      {items.map((fx) => (
        <li
          key={fx.name}
          className="grid gap-x-4 gap-y-1 border-t border-line py-3 sm:grid-cols-[220px_1fr]"
        >
          <span className="flex flex-col gap-0.5">
            <span className="text-[15px] font-semibold">
              <WithSuiteTags text={fx.name} />
            </span>
            <span
              className={`font-mono text-[10.5px] tracking-[0.1em] uppercase ${SOURCE[fx.source].className}`}
            >
              {SOURCE[fx.source].label}
            </span>
          </span>
          <p className="min-w-0 text-[14px] text-dim">{fx.meaning}</p>
        </li>
      ))}
    </ul>
  );
}

/** One of the owner's two-way comparisons: side by side from 640px, stacked on phones. */
function Comparison({ c }: { c: FxComparison }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-[4px] border border-line bg-panel p-4 md:p-5">
      <span className="font-mono text-[12px] tracking-[0.1em] text-amber uppercase">My notes</span>
      <h4 className="font-sans text-[18px] font-semibold tracking-normal">{c.title}</h4>
      <div className="grid gap-2 sm:grid-cols-2">
        {c.items.map((it) => (
          <div key={it.name} className="flex min-w-0 flex-col gap-1.5 rounded-[4px] bg-inset p-3">
            <span className="text-[15px] font-semibold">{it.name}</span>
            <p className="text-[14px] text-dim">{it.body}</p>
            {it.example ? (
              <p className="text-[14px]">
                <span className="label mr-1.5 text-[11px]">Example</span>
                {it.example}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      {c.summary ? (
        <p className="text-[15px]">
          <span className="hl">{c.summary}</span>
        </p>
      ) : null}
    </div>
  );
}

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

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] gap-2">
        {FX_COMPARISONS.map((c) => (
          <Comparison key={c.title} c={c} />
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="font-sans text-[20px] font-semibold tracking-normal">
          {MIDI_FX_REST_COPY.title}
        </h3>
        <div className="flex flex-col gap-1 rounded-[4px] border border-line bg-panel p-4 md:p-5">
          <span className="font-mono text-[12px] tracking-[0.1em] text-amber uppercase">
            My notes
          </span>
          <p className="pb-3 text-[16px]">
            <span className="hl">{MIDI_FX_REST_COPY.useful}</span>
          </p>
          <BriefList items={MIDI_FX_REST} label={MIDI_FX_REST_COPY.title} />
          <div className="mt-3 flex flex-col gap-2 rounded-[4px] bg-inset p-4">
            <h4 className="font-sans text-[16px] font-semibold tracking-normal">
              {MIDI_FX_REST_COPY.mpeTitle}
            </h4>
            <p className="text-[14px] text-dim">
              <span className="mr-1.5 font-mono text-[10.5px] tracking-[0.1em] text-amber uppercase">
                My notes
              </span>
              {MIDI_FX_REST_COPY.mpe}
            </p>
            <BriefList items={MIDI_FX_MPE} label={MIDI_FX_REST_COPY.mpeTitle} />
          </div>
        </div>
      </div>
    </div>
  );
}
