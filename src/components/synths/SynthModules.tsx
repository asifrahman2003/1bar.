/**
 * @file src/components/synths/SynthModules.tsx
 * @author Asifur Rahman
 * @description The synth playground on the Synths page: the presets panel and the four device
 * panels (Oscillator, Filter, Envelope and LFO), which share one height like a row of devices in
 * Live. Exports SynthModules and SynthPresets.
 *
 * Every control writes to the useSynth store. The audio engine reads it when a note starts and
 * applies most changes to notes that are already sounding, so the panels and the sound agree.
 */
'use client';

import { useMemo } from 'react';
import { Button, Field, Panel, Segmented } from '@/components/v3';
import { useSynth } from '@/store/synth';
import { useTransport } from '@/store/transport';
import { playSynthNote } from '@/audio/synth';
import {
  FILTER_ZERO_DB_Y,
  HARMONICS_BASE_MIDI,
  adsrPath,
  cutoffHz,
  envSeconds,
  filterPath,
  filteredHarmonics,
  formatHz,
  formatSeconds,
  LFO_DIVISIONS,
  DETUNE_MAX,
  lfoDivision,
  lfoHz,
  lfoPath,
  wavePath,
} from '@/theory/synth';
import { midiLabel } from '@/theory/notes';
import {
  FILTER_OPTIONS,
  LFO_NOTES,
  LFO_OPTIONS,
  LFO_SHAPE_OPTIONS,
  OCTAVE_OPTIONS,
  PREVIEW_MIDI,
  SYNTH_CONTROL_COPY as COPY,
  SYNTH_PRESETS,
  SYNTH_VIEW_COPY,
  WAVE_OPTIONS,
} from '@/content/synths';
import { Graph, HarmonicBars, Slider } from './parts';

const AMBER = 'var(--color-amber)';
const GREEN = 'var(--color-green)';
const BLUE = 'var(--color-blue)';
const VIOLET = 'var(--color-violet)';

// Click handlers call the store's actions through getState(), so they need no subscription and
// never act on values from an older render. Each panel subscribes to one field per selector.
const s = useSynth.getState;

/** Two sliders side by side, so a panel gains two controls for the height of one. */
const SLIDER_PAIR = 'grid grid-cols-2 gap-2.5';
/** The line under a panel's controls that says what they do. */
const NOTE = 'm-0 text-[12.5px] leading-snug text-pretty text-dim';
/** The graphs grow into a panel's spare height, but never below this. */
const GRAPH_MIN = 32;
/**
 * A label that shows in full from 1400px and shortened below, where four panels are narrow. The
 * accessible name is always the full label.
 */
function Fit({ full, short }: { full: string; short: string }) {
  if (full === short) return <>{full}</>;
  return (
    <>
      <span className="max-[1399px]:hidden">{full}</span>
      <span className="min-[1400px]:hidden">{short}</span>
    </>
  );
}

/** Panel meta that gives way to the title when the panels are narrow. */
const meta = (text: string) => <span className="max-[1399px]:hidden">{text}</span>;

/** The body of each device panel: the graph on top takes the spare height. */
const BODY = 'gap-2 p-3 max-[1399px]:gap-1.5';

/**
 * The presets: each sets every control and plays a note or chord. From 1180px they stand in one
 * column beside the device panels, sharing its height like a browser list; below that, two rows of
 * five (two columns on a phone).
 */
export function SynthPresets({ className }: { className?: string }) {
  return (
    <Panel title={SYNTH_VIEW_COPY.playground.presets} color={AMBER} className={className}>
      <div className="grid flex-1 auto-rows-[minmax(28px,1fr)] grid-cols-2 gap-1 min-[600px]:grid-cols-5 min-[1180px]:grid-cols-1">
        {SYNTH_PRESETS.map((p) => (
          <Button
            key={p.name}
            className="h-full min-h-7 max-[759px]:min-h-11"
            onClick={() => {
              s().apply(p.params);
              for (const midi of p.preview ?? [PREVIEW_MIDI]) playSynthNote(midi);
            }}
          >
            {p.name}
          </Button>
        ))}
      </div>
    </Panel>
  );
}

function Oscillator() {
  const wave = useSynth((x) => x.wave);
  const oct = useSynth((x) => x.oct);
  const ft = useSynth((x) => x.ft);
  const cut = useSynth((x) => x.cut);
  const res = useSynth((x) => x.res);
  const detune = useSynth((x) => x.detune);
  const sub = useSynth((x) => x.sub);
  // Recomputed only when a control that shapes the harmonics moves, not for detune or sub.
  const levels = useMemo(
    () => filteredHarmonics({ wave, oct, ft, cut, res }),
    [wave, oct, ft, cut, res],
  );
  const name = WAVE_OPTIONS.find((o) => o.value === wave)?.label ?? wave;
  const heard = levels.filter((v) => v > 0.004).length;

  return (
    <Panel title="Oscillator" color={AMBER} meta={meta('Makes the sound')} bodyClassName={BODY}>
      <Graph
        path={wavePath(wave)}
        color={AMBER}
        baseline={60}
        height={GRAPH_MIN}
        fill
        label={`${name} waveform, two cycles`}
      />
      <Segmented
        label={COPY.wave}
        items={WAVE_OPTIONS.map((o) => ({
          value: o.value,
          label: <Fit full={o.label} short={o.short} />,
          ariaLabel: o.label,
        }))}
        value={wave}
        onChange={(v) => s().apply({ wave: v })}
        size="sm"
        grow
        className="flex-none"
      />
      <div className="relative">
        <HarmonicBars
          levels={levels}
          height={34}
          animate
          label={`Harmonics of ${midiLabel(HARMONICS_BASE_MIDI + 12 * oct, 'C')} after the filter: ${heard} of 12 still audible`}
        />
        {/* Over the empty top right of the bars, where the higher harmonics are short. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 right-2 font-mono max-[1399px]:hidden text-[10px] tracking-[0.08em] text-faint uppercase"
        >
          {COPY.harmonics}
        </span>
      </div>
      <Field label={COPY.octave}>
        <Segmented
          label={COPY.octave}
          items={OCTAVE_OPTIONS.map((o) => ({
            value: o.value,
            label: o.short,
            ariaLabel: o.label,
          }))}
          value={oct}
          onChange={(v) => s().apply({ oct: v })}
          size="sm"
          mono
        />
      </Field>
      <div className={SLIDER_PAIR}>
        <Slider
          compact
          label={COPY.detune}
          value={detune}
          max={DETUNE_MAX}
          readout={detune === 0 ? 'Off' : `${detune} ct`}
          color={AMBER}
          onChange={(v) => s().setKnob('detune', v)}
        />
        <Slider
          compact
          label={COPY.sub}
          value={sub}
          max={100}
          readout={sub === 0 ? 'Off' : `${sub} %`}
          color={AMBER}
          onChange={(v) => s().setKnob('sub', v)}
        />
      </div>
      <p className={NOTE}>{COPY.oscNote}</p>
    </Panel>
  );
}

function Filter() {
  const ft = useSynth((x) => x.ft);
  const cut = useSynth((x) => x.cut);
  const res = useSynth((x) => x.res);
  const fenv = useSynth((x) => x.fenv);
  const ktrack = useSynth((x) => x.ktrack);
  const name = FILTER_OPTIONS.find((o) => o.value === ft)?.label ?? ft;
  const cutTxt = formatHz(cutoffHz(cut));

  return (
    <Panel title="Filter" color={GREEN} meta={meta('Shapes the tone')} bodyClassName={BODY}>
      {/* Room for the graph at its smallest, plus the axis under it. */}
      <div className="flex min-h-[68px] flex-[1_1_auto] flex-col gap-1">
        <Graph
          path={filterPath({ ft, cut, res })}
          color={GREEN}
          baseline={FILTER_ZERO_DB_Y}
          dashed
          height={GRAPH_MIN}
          fill
          label={`${name} filter response from 20 hertz to 20 kilohertz, cutoff ${cutTxt}, resonance ${res} dB`}
        />
        <div aria-hidden="true" className="flex justify-between font-mono text-[11px] text-faint">
          <span>20 Hz</span>
          <span>200</span>
          <span>2 k</span>
          <span>20 k</span>
        </div>
      </div>
      <Segmented
        label={COPY.filterType}
        items={FILTER_OPTIONS.map((o) => ({
          value: o.value,
          label: <Fit full={o.label} short={o.short} />,
          ariaLabel: o.label,
        }))}
        value={ft}
        onChange={(v) => s().apply({ ft: v })}
        size="sm"
        grow
        className="flex-none"
      />
      <div className={SLIDER_PAIR}>
        <Slider
          compact
          label="CUTOFF"
          value={cut}
          max={100}
          readout={cutTxt}
          color={GREEN}
          onChange={(v) => s().setKnob('cut', v)}
        />
        <Slider
          compact
          label="RESONANCE"
          value={res}
          max={18}
          readout={`${res} dB`}
          color={GREEN}
          onChange={(v) => s().setKnob('res', v)}
        />
      </div>
      <div className={SLIDER_PAIR}>
        <Slider
          compact
          label={COPY.fenv}
          value={fenv}
          max={100}
          readout={fenv === 0 ? 'Off' : `${fenv} %`}
          color={GREEN}
          onChange={(v) => s().setKnob('fenv', v)}
        />
        <Slider
          compact
          label={COPY.ktrack}
          value={ktrack}
          max={100}
          readout={ktrack === 0 ? 'Off' : `${ktrack} %`}
          color={GREEN}
          onChange={(v) => s().setKnob('ktrack', v)}
        />
      </div>
      <p className={NOTE}>{COPY.filterNote}</p>
    </Panel>
  );
}

function Envelope() {
  const a = useSynth((x) => x.a);
  const d = useSynth((x) => x.d);
  const sus = useSynth((x) => x.s);
  const r = useSynth((x) => x.r);
  const aTxt = formatSeconds(envSeconds(a));
  const dTxt = formatSeconds(envSeconds(d));
  const rTxt = formatSeconds(envSeconds(r));

  return (
    <Panel title="Envelope" color={BLUE} meta={meta('Shapes it over time')} bodyClassName={BODY}>
      <Graph
        path={adsrPath({ a, d, s: sus, r })}
        color={BLUE}
        baseline={110}
        height={GRAPH_MIN}
        fill
        label={`ADSR envelope: attack ${aTxt}, decay ${dTxt}, sustain ${sus}%, release ${rTxt}`}
      />
      <div className={SLIDER_PAIR}>
        <Slider
          compact
          label="ATTACK"
          value={a}
          max={100}
          readout={aTxt}
          color={BLUE}
          onChange={(v) => s().setKnob('a', v)}
        />
        <Slider
          compact
          label="DECAY"
          value={d}
          max={100}
          readout={dTxt}
          color={BLUE}
          onChange={(v) => s().setKnob('d', v)}
        />
      </div>
      <div className={SLIDER_PAIR}>
        <Slider
          compact
          label="SUSTAIN"
          value={sus}
          max={100}
          readout={`${sus} %`}
          color={BLUE}
          onChange={(v) => s().setKnob('s', v)}
        />
        <Slider
          compact
          label="RELEASE"
          value={r}
          max={100}
          readout={rTxt}
          color={BLUE}
          onChange={(v) => s().setKnob('r', v)}
        />
      </div>
      <p className={NOTE}>{COPY.envNote}</p>
    </Panel>
  );
}

function Lfo() {
  const lfo = useSynth((x) => x.lfo);
  const rate = useSynth((x) => x.rate);
  const depth = useSynth((x) => x.depth);
  const shape = useSynth((x) => x.shape);
  const sync = useSynth((x) => x.sync);
  const div = useSynth((x) => x.div);
  const bpm = useTransport((x) => x.bpm);
  const note = lfoDivision(div).label;
  const rateTxt = sync ? note : `${lfoHz(rate).toFixed(1)} Hz`;
  const rateSaid = sync ? `${note} notes at ${bpm} BPM` : rateTxt;
  const shapeName = LFO_SHAPE_OPTIONS.find((o) => o.value === shape)?.label ?? shape;
  const target = LFO_OPTIONS.find((o) => o.value === lfo)?.label.toLowerCase() ?? lfo;

  return (
    <Panel title="LFO" color={VIOLET} meta={meta('Moves another knob')} bodyClassName={BODY}>
      <Graph
        path={lfoPath({ lfo, rate, depth, shape, sync, div }, bpm)}
        color={VIOLET}
        baseline={60}
        height={GRAPH_MIN}
        fill
        label={
          lfo === 'off'
            ? 'LFO off, a flat line'
            : `${shapeName} LFO wave over two seconds: ${rateSaid} to ${target}, depth ${depth}%`
        }
      />
      <Segmented
        label={COPY.lfoTarget}
        items={LFO_OPTIONS.map((o) => ({
          value: o.value,
          label: <Fit full={o.label} short={o.short} />,
          ariaLabel: o.label,
        }))}
        value={lfo}
        onChange={(v) => s().apply({ lfo: v })}
        size="sm"
        grow
        className="flex-none"
      />
      <Segmented
        label={COPY.shapeGroup}
        items={LFO_SHAPE_OPTIONS.map((o) => ({
          value: o.value,
          label: <Fit full={o.label} short={o.short} />,
          ariaLabel: o.aria,
        }))}
        value={shape}
        onChange={(v) => s().apply({ shape: v })}
        size="sm"
        grow
        className="flex-none"
      />
      <Segmented
        label={COPY.rateGroup}
        items={[
          { value: 'free', label: COPY.free, ariaLabel: COPY.freeLabel },
          { value: 'sync', label: COPY.sync, ariaLabel: COPY.syncLabel },
        ]}
        value={sync ? 'sync' : 'free'}
        onChange={(v) => s().apply({ sync: v === 'sync' })}
        size="sm"
        grow
        className="flex-none"
      />
      <div className={SLIDER_PAIR}>
        {/* Synced, the same slider steps through note values instead of hertz. */}
        <Slider
          compact
          label="RATE"
          value={sync ? div : rate}
          max={sync ? LFO_DIVISIONS.length - 1 : 100}
          readout={rateTxt}
          color={VIOLET}
          onChange={(v) => s().setKnob(sync ? 'div' : 'rate', v)}
        />
        <Slider
          compact
          label="DEPTH"
          value={depth}
          max={100}
          readout={`${depth} %`}
          color={VIOLET}
          onChange={(v) => s().setKnob('depth', v)}
        />
      </div>
      <p className={NOTE} aria-live="polite">
        {LFO_NOTES[lfo]} {sync ? COPY.syncOn : COPY.syncOff}
      </p>
    </Panel>
  );
}

/**
 * The four device panels. They share one height, also when they wrap (two across under 1180px,
 * one under 600px), like a row of devices in Live; each panel's graph takes its spare height.
 */
export function SynthModules({ className }: { className?: string }) {
  return (
    <div
      className={`grid grid-cols-1 gap-2 min-[600px]:grid-cols-2 min-[600px]:auto-rows-fr min-[1180px]:grid-cols-4 min-[1180px]:grid-rows-[minmax(0,1fr)] ${className ?? ''}`}
    >
      <Oscillator />
      <Filter />
      <Envelope />
      <Lfo />
    </div>
  );
}
