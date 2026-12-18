/**
 * @file src/components/chords/MidiEffects.tsx
 * @author Asifur Rahman
 * @description The MIDI effects view of the Chords page. `MidiEffectCards`: Live's MIDI effects as
 * device cards, with Chord and Scale settings worked out for the current key and selected chord.
 * For the guide: `MidiChain` (a chain to try), `MidiFxRest` (the rest of the devices) and
 * `MidiFxComparisons` (the owner's two comparisons).
 */
'use client';

import type { CSSProperties } from 'react';
import {
  CHORDS_SECTIONS,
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
import { Panel, evenColumns } from '@/components/v3';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { chordShifts } from '@/theory/chords';
import { useChords } from '@/store/chords';
import { useKey } from './useKey';

const SOURCE = {
  notes: { label: 'Notes', className: 'text-amber-text' },
  added: { label: 'Added', className: 'text-faint' },
} as const;

const KICKER = 'font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase';
const CARD = 'flex min-w-0 flex-col gap-1.5 rounded border border-line bg-inset/60';

/** One device per row: its name and where the line came from, then what it means. */
function BriefList({ items, label }: { items: readonly MidiEffectBrief[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-col">
      {items.map((fx) => (
        <li key={fx.name} className="flex flex-col gap-0.5 border-t border-line py-2.5">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[14px] font-semibold text-ink">
              <WithSuiteTags text={fx.name} />
            </span>
            <span className={`${KICKER} ${SOURCE[fx.source].className}`}>
              {SOURCE[fx.source].label}
            </span>
          </span>
          <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{fx.meaning}</p>
        </li>
      ))}
    </ul>
  );
}

/** One of the owner's two-way comparisons, its two sides stacked. */
function Comparison({ c }: { c: FxComparison }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className={`${KICKER} text-amber-text`}>Notes</span>
      <h3 className="-mt-1 text-[15px] font-semibold text-balance text-ink">{c.title}</h3>
      {c.items.map((it) => (
        <div key={it.name} className={`${CARD} p-3`}>
          <span className="text-[14px] font-semibold text-ink">{it.name}</span>
          <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{it.body}</p>
          {it.example ? (
            <p className="text-[13.5px] leading-relaxed text-pretty text-ink">
              <span className="v3-label mr-1.5">Example</span>
              {it.example}
            </p>
          ) : null}
        </div>
      ))}
      {c.summary ? (
        <p className="text-[13.5px] leading-relaxed">
          <span className="hl">{c.summary}</span>
        </p>
      ) : null}
    </div>
  );
}

/** Live's MIDI effects as device cards, with Chord and Scale settings for the current key. */
export function MidiEffectCards() {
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
    // Not grown, and the cards keep their own height: "A chain to try" follows right under them.
    <Panel
      title={CHORDS_SECTIONS.midiFx.title}
      color="var(--color-blue)"
      bodyClassName="[&>*]:flex-none"
    >
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
        {CHORDS_SECTIONS.midiFx.intro}
      </p>
      <ul
        className="grid grid-cols-1 items-start gap-2 min-[480px]:grid-cols-2 min-[1180px]:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
        style={{ '--cols': evenColumns(MIDI_EFFECTS.length, 4) } as CSSProperties}
      >
        {MIDI_EFFECTS.map((fx) => (
          <li key={fx.name} className={`${CARD} overflow-hidden`}>
            <h3 className="flex h-7 flex-none items-center gap-2 border-b border-line bg-head px-3 text-[12.5px] font-semibold whitespace-nowrap text-ink">
              <span
                aria-hidden="true"
                className="size-2 flex-none rounded-[2px]"
                style={{ background: fx.color }}
              />
              {fx.name}
            </h3>
            <div className="flex flex-col gap-1.5 px-3 pt-0.5 pb-2.5">
              <p className="text-[13px] leading-snug text-pretty text-ink">{fx.what}</p>
              <p className="text-[12.5px] leading-snug text-pretty text-dim">{fx.use}</p>
              {fx.live ? (
                <p className="text-[12.5px] leading-normal text-pretty">
                  <span className="hl">{live[fx.live]}</span>
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** A suggested chain, Chord → Scale → Arpeggiator → the instrument, as one row of devices. */
export function MidiChain() {
  return (
    <Panel
      title={MIDI_FX_COPY.chainLabel}
      color="var(--color-blue)"
      meta="Added"
      className="flex-none"
      scroll={false}
    >
      <ol className="grid grid-cols-2 gap-1 min-[760px]:grid-cols-4">
        {MIDI_FX_CHAIN.map((c, i) => (
          <li
            key={c.name}
            className="flex min-w-0 items-baseline gap-2.5 rounded-[3px] px-3 py-1.5 text-on-amber"
            style={{ background: c.color }}
          >
            <span className="font-mono text-[11px] font-semibold">{i + 1}</span>
            <span className="flex min-w-0 flex-col">
              <span className="text-[14px] font-semibold whitespace-nowrap">{c.name}</span>
              <span className="text-[12.5px] text-pretty">{c.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="text-[13.5px] leading-relaxed text-pretty">
        <span className="hl">{MIDI_FX_COPY.chainNote}</span>
      </p>
    </Panel>
  );
}

/** The rest of Live's MIDI effects, then the ones for MPE controllers. */
export function MidiFxRest() {
  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="text-[15px] font-semibold text-balance text-ink">{MIDI_FX_REST_COPY.title}</h3>
      <span className={`${KICKER} -mt-1 text-amber-text`}>Notes</span>
      <p className="text-[13.5px] leading-relaxed text-pretty">
        <span className="hl">{MIDI_FX_REST_COPY.useful}</span>
      </p>
      <BriefList items={MIDI_FX_REST} label={MIDI_FX_REST_COPY.title} />
      <div className="flex flex-col gap-1.5 rounded bg-inset p-3">
        <h3 className="text-[14px] font-semibold text-ink">{MIDI_FX_REST_COPY.mpeTitle}</h3>
        <p className="text-[13px] leading-relaxed text-pretty text-dim">
          <span className={`${KICKER} mr-1.5 text-amber-text`}>Notes</span>
          {MIDI_FX_REST_COPY.mpe}
        </p>
        <BriefList items={MIDI_FX_MPE} label={MIDI_FX_REST_COPY.mpeTitle} />
      </div>
    </div>
  );
}

/** The owner's two comparisons: one under the other in the guide, side by side when wide. */
export function MidiFxComparisons() {
  return (
    <div className="@container min-w-0">
      <div className="grid grid-cols-1 items-start gap-5 @min-[640px]:grid-cols-2 @min-[640px]:gap-x-4">
        {FX_COMPARISONS.map((c) => (
          <Comparison key={c.title} c={c} />
        ))}
      </div>
    </div>
  );
}
