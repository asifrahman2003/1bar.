/**
 * @file src/components/mix/HiChordButtons.tsx
 * @author Asifur Rahman
 * @description HiChord's seven buttons on the Mix page's Hardware view: the seven diatonic chords
 * of the control bar's key and scale, as playable tiles. Exports HiChordButtons.
 */
'use client';

import { useMemo } from 'react';
import { Panel, cx } from '@/components/v3';
import { previewChord } from '@/audio/engine';
import { GEAR_BUTTONS } from '@/content/mix';
import { useTransport } from '@/store/transport';
import { diatonicChords } from '@/theory/chords';
import { SCALES } from '@/theory/scales';
import { scaleNoteNames } from '@/theory/notes';

/** Seven tiles, one per chord of the key, that play the chord when pressed. */
export function HiChordButtons() {
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const scale = SCALES[scaleIndex] ?? SCALES[0]!;
  const chords = useMemo(() => diatonicChords(root, scale), [root, scale]);
  const keyName = `${scaleNoteNames(root, scale.intervals)[0] ?? ''} ${scale.name}`;

  return (
    // Never squeezed on a short screen: the steps panel below scrolls instead.
    <Panel
      title={GEAR_BUTTONS.title}
      color="var(--color-lime)"
      meta={keyName}
      className="flex-none"
      scroll={false}
    >
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
        {chords.length ? GEAR_BUTTONS.intro : GEAR_BUTTONS.notSeven}
      </p>
      {chords.length ? (
        <ul
          aria-label={`${GEAR_BUTTONS.title}, ${keyName}`}
          className="grid grid-cols-1 gap-2 min-[760px]:grid-cols-7"
        >
          {chords.map((c, i) => (
            <li key={c.roman} className="flex min-w-0">
              <button
                type="button"
                aria-label={`Button ${i + 1}: ${c.name}, ${c.noteNames.join(' ')}`}
                onClick={() => previewChord(c.midi)}
                className={cx(
                  'relative flex min-w-0 flex-1 items-center gap-3 rounded border border-line-strong bg-raised px-3 py-2.5 text-left transition-colors hover:border-faint/60 active:bg-inset',
                  // A fixed height on desktop, like a row of pads, never stretched to the panel.
                  'min-[760px]:h-[128px] min-[760px]:flex-col min-[760px]:justify-center min-[760px]:pt-6 min-[760px]:pb-4 min-[760px]:text-center',
                )}
              >
                <span className="font-mono text-[11px] text-faint min-[760px]:absolute min-[760px]:top-2.5 min-[760px]:left-3">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex min-w-0 items-baseline gap-2.5 min-[760px]:flex-col min-[760px]:items-center min-[760px]:gap-1.5">
                  <span className="font-mono text-[11.5px] whitespace-nowrap text-faint max-[759px]:order-1">
                    {c.roman}
                  </span>
                  <span className="text-[16px] font-semibold whitespace-nowrap text-ink min-[760px]:text-[22px]">
                    {c.name}
                  </span>
                  <span className="font-mono text-[11.5px] whitespace-nowrap text-dim max-[759px]:order-2">
                    {c.noteNames.join(' ')}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </Panel>
  );
}
