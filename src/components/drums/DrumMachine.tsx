/**
 * @file src/components/drums/DrumMachine.tsx
 * @author Asifur Rahman
 * @description The drum machine on the Drums page: genre presets, a 1 to 4 bar step sequencer,
 * Length / Grid, swing, MIDI export and the drum mixer.
 */
'use client';

import { Panel } from '@/components/ui/Panel';
import { LengthGridControls } from '@/components/ui/LengthGridControls';
import { StepGrid, type StepGridRow } from '@/components/ui/StepGrid';
import { DRUM_PATTERNS, DRUM_ROWS, type DrumRow } from '@/content/drumPatterns';
import { useDrums } from '@/store/drums';
import { useTransport } from '@/store/transport';
import { togglePlayback } from '@/audio/engine';
import { MAX_SWING } from '@/audio/swing';
import { SWING_CONTROL } from '@/content/drums';
import { DrumMidiExport } from './DrumMidiExport';
import { DrumMixer } from './DrumMixer';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';

// Built once at module load, so StepGrid gets the same rows array on every render.
const ROWS: readonly StepGridRow[] = DRUM_ROWS.map((r) => ({
  id: r.id,
  name: r.name,
  color: r.color,
  label: (
    <span
      className="flex h-9 w-full items-center rounded-[3px] px-2 text-[13px] font-semibold text-bg"
      style={{ background: r.color }}
    >
      {r.name}
    </span>
  ),
}));
const MIN_BAR = { 16: 458, 8: 240 } as const;
const PLAY_MODES = ['drums', 'loop'] as const;

/** Drum machine (1–4 bars of 16ths) with genre presets, swing and a mixer. */
export function DrumMachine() {
  const patternIndex = useDrums((s) => s.patternIndex);
  const hits = useDrums((s) => s.hits);
  const swing = useDrums((s) => s.swing);
  const bars = useDrums((s) => s.bars);
  const grid = useDrums((s) => s.grid);
  const mode = useTransport((s) => s.mode);
  const d = useDrums.getState;

  const playing = mode === 'drums' || mode === 'loop';
  const pat = DRUM_PATTERNS[patternIndex]!;

  // Each preset brings its own tempo, as in the prototype.
  const choose = (i: number) => {
    d().selectPattern(i);
    useTransport.getState().setBpm(DRUM_PATTERNS[i]!.bpm);
  };

  return (
    <Panel
      title="Sequencer"
      color="var(--color-pink)"
      meta={bars === 1 ? '16 steps' : `${bars} bars · ${bars * 16} steps`}
      bodyClassName="flex flex-col gap-[18px] p-4 sm:p-5"
    >
      {/* Styles in their families, one row each. A grouped dropdown on phones. */}
      <ChoiceGroup
        label="Drum style"
        options={DRUM_PATTERNS.map((p, i) => ({ value: i, label: p.name, group: p.family }))}
        value={patternIndex}
        onChange={choose}
        chipClassName="font-semibold"
      />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 max-w-[70ch] flex-1 basis-[320px] flex-col gap-0.5">
          <span className="font-display text-[24px] font-semibold tracking-[-0.01em]">
            {pat.name}{' '}
            <span className="font-mono text-[14px] font-medium tracking-normal text-dim">
              {pat.bpm} BPM
            </span>
          </span>
          <p className="text-[14px] text-dim">{pat.note}</p>
        </div>
        {/* Play is always the right-most control, also when these wrap under the style name. */}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <LengthGridControls
            bars={bars}
            grid={grid}
            onBars={(n) => d().setBars(n)}
            onGrid={(g) => d().setGrid(g)}
          />
          <label
            className="flex h-8 items-center gap-2 rounded-[4px] border border-line bg-inset px-2.5 max-[820px]:h-11"
            title={SWING_CONTROL.hint}
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-dim">
              {SWING_CONTROL.label}
            </span>
            <input
              type="range"
              min={0}
              max={MAX_SWING}
              step={1}
              value={swing}
              aria-label={SWING_CONTROL.label}
              aria-valuetext={`${swing}%`}
              aria-describedby="swing-hint"
              onChange={(e) => d().setSwing(Number(e.target.value))}
              onDoubleClick={() => d().setSwing(0)}
              className="knob w-16"
            />
            <span className="w-[4ch] text-right font-mono text-[12px] text-ink">{swing}%</span>
            <span id="swing-hint" className="sr-only">
              {SWING_CONTROL.hint}
            </span>
          </label>
          <button
            type="button"
            className="btn-primary ml-auto h-[46px]"
            aria-pressed={playing}
            onClick={() => togglePlayback('drums')}
          >
            {playing ? 'Stop' : 'Play beat'}
          </button>
        </div>
      </div>

      <StepGrid
        label="Drum steps"
        rows={ROWS}
        isOn={(row, i) => !!hits[row as DrumRow][i]}
        onToggle={(row, i) => d().toggle(row as DrumRow, i)}
        bars={bars}
        grid={grid}
        playModes={PLAY_MODES}
        labelWidth={92}
        minBarWidth={MIN_BAR}
        cellClass="h-9"
        rowGap={4}
        beatColor="var(--color-step)"
      />

      <div className="flex flex-wrap items-start gap-1.5">
        <button type="button" className="opt opt-ghost" onClick={() => d().clear()}>
          Clear
        </button>
        <DrumMidiExport />
      </div>

      <DrumMixer />
    </Panel>
  );
}
