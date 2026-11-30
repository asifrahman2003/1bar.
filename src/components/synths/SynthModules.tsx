'use client';

import { useMemo } from 'react';
import { Panel } from '@/components/ui/Panel';
import { OptionButton } from '@/components/ui/OptionButton';
import { useSynth } from '@/store/synth';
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
  lfoHz,
  lfoPath,
  wavePath,
} from '@/theory/synth';
import { midiLabel } from '@/theory/notes';
import {
  FILTER_OPTIONS,
  LFO_NOTES,
  LFO_OPTIONS,
  OCTAVE_OPTIONS,
  PREVIEW_MIDI,
  SYNTH_PRESETS,
  WAVE_OPTIONS,
} from '@/content/synths';
import { Graph, HarmonicBars, OPTION_ROW, Slider } from './parts';
import { PlayKeys } from './PlayKeys';

const AMBER = 'var(--color-amber)';
const GREEN = 'var(--color-green)';
const BLUE = 'var(--color-blue)';
const VIOLET = 'var(--color-violet)';

const s = useSynth.getState;

function Presets() {
  return (
    <div className="flex flex-col gap-2">
      <div className="label tracking-[0.14em]">Start from a sound</div>
      <div className="flex flex-wrap gap-1">
        {SYNTH_PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            className="opt opt-ghost font-semibold"
            onClick={() => {
              s().apply(p.params);
              playSynthNote(PREVIEW_MIDI);
            }}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function Oscillator() {
  const wave = useSynth((x) => x.wave);
  const oct = useSynth((x) => x.oct);
  const ft = useSynth((x) => x.ft);
  const cut = useSynth((x) => x.cut);
  const res = useSynth((x) => x.res);
  const levels = useMemo(
    () => filteredHarmonics({ wave, oct, ft, cut, res }),
    [wave, oct, ft, cut, res],
  );
  const name = WAVE_OPTIONS.find((o) => o.value === wave)?.label ?? wave;
  const heard = levels.filter((v) => v > 0.004).length;

  return (
    <Panel
      title="Oscillator"
      color={AMBER}
      meta="Makes the sound"
      bodyClassName="flex flex-col gap-3 p-3.5"
    >
      <Graph
        path={wavePath(wave)}
        color={AMBER}
        baseline={60}
        label={`${name} waveform, two cycles`}
      />
      <div className={OPTION_ROW}>
        {WAVE_OPTIONS.map((o) => (
          <OptionButton
            key={o.value}
            on={wave === o.value}
            onClick={() => s().apply({ wave: o.value })}
          >
            {o.label}
          </OptionButton>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <div className="font-mono text-[12px] text-dim">HARMONICS AFTER THE FILTER</div>
        <HarmonicBars
          levels={levels}
          height={64}
          animate
          label={`Harmonics of ${midiLabel(HARMONICS_BASE_MIDI + 12 * oct, 'C')} after the filter: ${heard} of 12 still audible`}
        />
      </div>
      <div className={OPTION_ROW}>
        {OCTAVE_OPTIONS.map((o) => (
          <OptionButton
            key={o.value}
            on={oct === o.value}
            onClick={() => s().apply({ oct: o.value })}
          >
            {o.label}
          </OptionButton>
        ))}
      </div>
    </Panel>
  );
}

function Filter() {
  const ft = useSynth((x) => x.ft);
  const cut = useSynth((x) => x.cut);
  const res = useSynth((x) => x.res);
  const name = FILTER_OPTIONS.find((o) => o.value === ft)?.label ?? ft;
  const cutTxt = formatHz(cutoffHz(cut));

  return (
    <Panel
      title="Filter"
      color={GREEN}
      meta="Shapes the tone"
      bodyClassName="flex flex-col gap-3 p-3.5"
    >
      <div className="flex flex-col gap-1">
        <Graph
          path={filterPath({ ft, cut, res })}
          color={GREEN}
          baseline={FILTER_ZERO_DB_Y}
          dashed
          label={`${name} filter response from 20 hertz to 20 kilohertz, cutoff ${cutTxt}, resonance ${res} dB`}
        />
        <div aria-hidden="true" className="flex justify-between font-mono text-[11px] text-dim">
          <span>20 Hz</span>
          <span>200</span>
          <span>2 k</span>
          <span>20 k</span>
        </div>
      </div>
      <div className={OPTION_ROW}>
        {FILTER_OPTIONS.map((o) => (
          <OptionButton
            key={o.value}
            on={ft === o.value}
            color={GREEN}
            onClick={() => s().apply({ ft: o.value })}
          >
            {o.label}
          </OptionButton>
        ))}
      </div>
      <Slider
        label="CUTOFF"
        value={cut}
        max={100}
        readout={cutTxt}
        color={GREEN}
        onChange={(v) => s().setKnob('cut', v)}
      />
      <Slider
        label="RESONANCE"
        value={res}
        max={18}
        readout={`${res} dB`}
        color={GREEN}
        onChange={(v) => s().setKnob('res', v)}
      />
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
    <Panel
      title="Envelope"
      color={BLUE}
      meta="Shapes it over time"
      bodyClassName="flex flex-col gap-3 p-3.5"
    >
      <Graph
        path={adsrPath({ a, d, s: sus, r })}
        color={BLUE}
        baseline={110}
        label={`ADSR envelope: attack ${aTxt}, decay ${dTxt}, sustain ${sus}%, release ${rTxt}`}
      />
      <Slider
        label="ATTACK"
        value={a}
        max={100}
        readout={aTxt}
        color={BLUE}
        onChange={(v) => s().setKnob('a', v)}
      />
      <Slider
        label="DECAY"
        value={d}
        max={100}
        readout={dTxt}
        color={BLUE}
        onChange={(v) => s().setKnob('d', v)}
      />
      <Slider
        label="SUSTAIN"
        value={sus}
        max={100}
        readout={`${sus} %`}
        color={BLUE}
        onChange={(v) => s().setKnob('s', v)}
      />
      <Slider
        label="RELEASE"
        value={r}
        max={100}
        readout={rTxt}
        color={BLUE}
        onChange={(v) => s().setKnob('r', v)}
      />
    </Panel>
  );
}

function Lfo() {
  const lfo = useSynth((x) => x.lfo);
  const rate = useSynth((x) => x.rate);
  const depth = useSynth((x) => x.depth);
  const rateTxt = `${lfoHz(rate).toFixed(1)} Hz`;
  const target = LFO_OPTIONS.find((o) => o.value === lfo)?.label.toLowerCase() ?? lfo;

  return (
    <Panel
      title="LFO"
      color={VIOLET}
      meta="Moves another knob"
      bodyClassName="flex flex-col gap-3 p-3.5"
    >
      <Graph
        path={lfoPath({ lfo, rate, depth })}
        color={VIOLET}
        baseline={60}
        label={
          lfo === 'off'
            ? 'LFO off, a flat line'
            : `LFO wave over two seconds: ${rateTxt} to ${target}, depth ${depth}%`
        }
      />
      <div className={OPTION_ROW}>
        {LFO_OPTIONS.map((o) => (
          <OptionButton
            key={o.value}
            on={lfo === o.value}
            color={VIOLET}
            onClick={() => s().apply({ lfo: o.value })}
          >
            {o.label}
          </OptionButton>
        ))}
      </div>
      <Slider
        label="RATE"
        value={rate}
        max={100}
        readout={rateTxt}
        color={VIOLET}
        onChange={(v) => s().setKnob('rate', v)}
      />
      <Slider
        label="DEPTH"
        value={depth}
        max={100}
        readout={`${depth} %`}
        color={VIOLET}
        onChange={(v) => s().setKnob('depth', v)}
      />
      <p className="text-[14px] text-dim" aria-live="polite">
        {LFO_NOTES[lfo]}
      </p>
    </Panel>
  );
}

/** The playground: presets, four device panels and a small keyboard. */
export function SynthModules() {
  return (
    <div className="flex flex-col gap-7">
      <Presets />
      {/* The panels share one height, also when they wrap, like a row of devices in Live. */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] items-stretch gap-2 min-[600px]:auto-rows-fr">
        <Oscillator />
        <Filter />
        <Envelope />
        <Lfo />
      </div>
      <PlayKeys />
    </div>
  );
}
