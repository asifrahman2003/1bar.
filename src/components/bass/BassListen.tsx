/**
 * @file src/components/bass/BassListen.tsx
 * @author Asifur Rahman
 * @description A panel to hear the current bassline against the kick: the play row and the kick
 * and bass lanes, read-only. Used by the Kick and bass and Mix views of the Bass page. Exports
 * BassListen.
 */
'use client';

import type { ReactNode } from 'react';
import { StepGrid } from '@/components/ui/StepGrid';
import { Panel } from '@/components/v3';
import { BASS_PATTERNS } from '@/theory/bass';
import { BASSLINE_COPY } from '@/content/bassline';
import { useBass } from '@/store/bass';
import { BassControls } from './BassControls';
import { MIN_BAR, useBassRows } from './bassRows';

const PLAY_MODES = ['bass'] as const;
const LABEL_WIDTH = 52;
/** Widest a 16th cell gets, in px: the bass cells are 36px tall, so they stay near square. */
const MAX_CELL = 40;

/**
 * Widest the grid box gets for `bars` bars: the well's padding and border, the label column,
 * then per bar 16 cells, their 3px gaps and the 10px gaps either side.
 */
const listenWidth = (bars: number) => 22 + LABEL_WIDTH + bars * (16 * MAX_CELL + 15 * 3 + 20);

/** The play row and the kick and bass lanes, with an intro and anything else under them. */
export function BassListen({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children?: ReactNode;
}) {
  const bars = useBass((s) => s.bars);
  const grid = useBass((s) => s.grid);
  const edited = useBass((s) => s.edited);
  const patternIndex = useBass((s) => s.patternIndex);
  const { rows, isOn } = useBassRows({ editing: false, selected: -1 });
  const name = edited ? 'Your own line' : BASS_PATTERNS[patternIndex]!.name;

  return (
    <Panel title={title} color="var(--color-orange)" meta={name} className="flex-none">
      <p className="max-w-[72ch] text-[14px] leading-relaxed text-pretty text-dim">{intro}</p>
      {/* Capped so a 16th stays about as wide as it is tall, like Live's step sequencer, and
          Play bassline sits at the grid's right edge instead of across the workspace. */}
      <div className="flex w-full flex-col gap-3.5" style={{ maxWidth: listenWidth(bars) }}>
        <BassControls />
        <div className="rounded border border-line bg-well p-2.5 max-[759px]:p-1.5">
          <StepGrid
            label={BASSLINE_COPY.gridLabel}
            rows={rows}
            isOn={isOn}
            onToggle={() => {}}
            bars={bars}
            grid={grid}
            playModes={PLAY_MODES}
            labelWidth={LABEL_WIDTH}
            minBarWidth={MIN_BAR}
            cellClass="h-9"
            rowGap={3}
            beatColor="var(--color-step)"
          />
        </div>
      </div>
      {children}
    </Panel>
  );
}
