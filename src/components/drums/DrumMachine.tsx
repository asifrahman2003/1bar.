/**
 * @file src/components/drums/DrumMachine.tsx
 * @author Asifur Rahman
 * @description The Sequencer panel on the Drums page: the style and its tempo, Play beat, a 1 to 4
 * bar step sequencer with Length / Grid and swing, plus Clear and MIDI export in the title bar.
 * The style list lives in the Styles browser (DrumStyles); phones get its dropdown here.
 */
'use client';

import { Button, Label, Panel } from '@/components/v3';
import { LengthGridControls } from '@/components/ui/LengthGridControls';
import { StepGrid, type StepGridRow } from '@/components/ui/StepGrid';
import { DRUM_PATTERNS, DRUM_ROWS, type DrumRow } from '@/content/drumPatterns';
import { useDrums } from '@/store/drums';
import { useTransport } from '@/store/transport';
import { togglePlayback } from '@/audio/engine';
import { MAX_SWING } from '@/audio/swing';
import { DRUMS_VIEW_COPY, SWING_CONTROL } from '@/content/drums';
import { DrumMidiExport } from './DrumMidiExport';
import { DrumStyleSelect } from './DrumStyles';

const COPY = DRUMS_VIEW_COPY.patterns;

// Built once at module load, so StepGrid gets the same rows array on every render.
const ROWS: readonly StepGridRow[] = DRUM_ROWS.map((r) => ({
  id: r.id,
  name: r.name,
  color: r.color,
  label: (
    <span className="flex w-full items-center gap-1.5 text-[12px] font-semibold whitespace-nowrap text-dim">
      <span
        aria-hidden="true"
        className="h-3.5 w-1 flex-none rounded-[1px]"
        style={{ background: r.color }}
      />
      {r.name}
    </span>
  ),
}));
const MIN_BAR = { 16: 300, 8: 160 } as const;
const PLAY_MODES = ['drums', 'loop'] as const;
/**
 * Steps are pads, about as tall as they are wide, like Live's step sequencer. One bar spans the
 * well (its container): a cell is (well width - labels - column gap - 15 cell gaps) / 16 wide,
 * so its height follows that, from 32px up to 40px. Several bars on a line make narrower cells,
 * so those stay at a fixed 32px instead of turning into tall bars.
 */
const SQUARE = 'h-[clamp(32px,calc((100cqw_-_139px)/16),40px)]';
const CELL_FIXED = 'h-8';

/** Swing as a recessed field: label, a small slider and the value. Double-click resets it. */
function SwingField() {
  const swing = useDrums((s) => s.swing);
  return (
    <label className="v3-lcd !h-7 gap-2 px-2.5 max-[759px]:!h-11" title={SWING_CONTROL.hint}>
      <span className="v3-lcd-label">{SWING_CONTROL.label}</span>
      <input
        type="range"
        min={0}
        max={MAX_SWING}
        step={1}
        value={swing}
        aria-label={SWING_CONTROL.label}
        aria-valuetext={`${swing}%`}
        aria-describedby="swing-hint"
        onChange={(e) => useDrums.getState().setSwing(Number(e.target.value))}
        onDoubleClick={() => useDrums.getState().setSwing(0)}
        className="knob !w-20"
      />
      <span className="w-[4ch] text-right font-mono text-[12px] text-ink tabular-nums">
        {swing}%
      </span>
      <span id="swing-hint" className="sr-only">
        {SWING_CONTROL.hint}
      </span>
    </label>
  );
}

/**
 * Drum machine (1–4 bars of 16ths) with swing. `styleSelect` says where the style dropdown shows:
 * 'phone' under 760px only (the Styles browser covers wider screens), 'always' on views without
 * the browser.
 */
export function DrumMachine({ styleSelect = 'phone' }: { styleSelect?: 'phone' | 'always' }) {
  const patternIndex = useDrums((s) => s.patternIndex);
  const hits = useDrums((s) => s.hits);
  const bars = useDrums((s) => s.bars);
  const grid = useDrums((s) => s.grid);
  const playing = useTransport((s) => s.mode === 'drums' || s.mode === 'loop');
  const d = useDrums.getState;
  const pat = DRUM_PATTERNS[patternIndex]!;
  const always = styleSelect === 'always';

  return (
    <Panel
      title={COPY.sequencerTitle}
      color="var(--color-pink)"
      meta={bars === 1 ? '16 steps' : `${bars} bars · ${bars * 16} steps`}
      actions={
        <>
          <Button size="sm" variant="ghost" className="!h-6" onClick={() => d().clear()}>
            {COPY.clear}
          </Button>
          <DrumMidiExport />
        </>
      }
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Label>Style</Label>
          <DrumStyleSelect always={always} />
          {/* The name shows where the dropdown doesn't: the Styles browser is selecting it. */}
          {always ? null : (
            <span className="text-[15px] font-semibold whitespace-nowrap text-ink max-[759px]:hidden">
              {pat.name}
            </span>
          )}
          <span className="font-mono text-[12px] whitespace-nowrap text-faint tabular-nums">
            {pat.bpm} BPM
          </span>
          {/* Play is always the right-most control of the panel, also when this row wraps. */}
          <Button
            variant="primary"
            className="ml-auto max-[759px]:h-11"
            aria-pressed={playing}
            onClick={() => togglePlayback('drums')}
          >
            {playing ? 'Stop' : COPY.play}
          </Button>
        </div>
        <p className="max-w-[80ch] text-[13.5px] leading-relaxed text-pretty text-dim">
          {pat.note}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <LengthGridControls
          bars={bars}
          grid={grid}
          onBars={(n) => d().setBars(n)}
          onGrid={(g) => d().setGrid(g)}
        />
        <SwingField />
      </div>

      {/* The well is as tall as its grid: it sits right under the controls, never stretched. */}
      <div className="@container flex-none rounded border border-line bg-well p-2.5 max-[759px]:p-1.5">
        <StepGrid
          label="Drum steps"
          rows={ROWS}
          isOn={(row, i) => !!hits[row as DrumRow][i]}
          onToggle={(row, i) => d().toggle(row as DrumRow, i)}
          bars={bars}
          grid={grid}
          playModes={PLAY_MODES}
          labelWidth={84}
          minBarWidth={MIN_BAR}
          cellClass={bars === 1 ? SQUARE : CELL_FIXED}
          rowGap={4}
          beatColor="var(--color-step)"
        />
      </div>
    </Panel>
  );
}
