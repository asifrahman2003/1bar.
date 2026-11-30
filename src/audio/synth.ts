import { getAudioContext, masterBus } from './context';
import { synthParams, useSynth } from '@/store/synth';
import { midiToFreq } from '@/theory/notes';
import {
  ONE_SHOT_HOLD,
  VOICE_PEAK,
  cutoffHz,
  envSeconds,
  envelopeLevel,
  filterQdB,
  lfoHz,
  type SynthParams,
} from '@/theory/synth';

/**
 * The Synths page voice: oscillator → filter → amp envelope → LFO tremolo → main bus.
 *
 * Every note reads the store with getState() when it starts, so it always uses
 * the current controls. While a note sounds, filter, wave and LFO changes are
 * applied to it live. The envelope runs while the key is held and releases when
 * it comes up, from whatever level it has reached.
 *
 * Notes are short and user-held, so the synth does not claim exclusive playback:
 * you can play it over the drum loop.
 */

interface Voice {
  ac: AudioContext;
  start: number;
  attack: number;
  decay: number;
  sustain: number;
  osc: OscillatorNode;
  filter: BiquadFilterNode;
  amp: GainNode;
  trem: GainNode;
  lfo: OscillatorNode;
  lfoVol: GainNode;
  lfoPitch: GainNode;
  lfoFilter: GainNode;
  released: boolean;
}

const MAX_VOICES = 12;
const SMOOTH = 0.015;

/** Voices whose key is still down, by key id. */
const held = new Map<string, Voice>();
/** Every voice still making sound, including ones in their release. */
const sounding = new Set<Voice>();
let subscribed = false;

function setParam(param: AudioParam, value: number, at: number, smooth: boolean): void {
  if (smooth) param.setTargetAtTime(value, at, SMOOTH);
  else param.setValueAtTime(value, at);
}

/** Point the voice at the current controls. Everything here is safe to change mid-note. */
function applyControls(v: Voice, p: SynthParams, at: number, smooth: boolean): void {
  v.osc.type = p.wave;
  v.filter.type = p.ft;
  const cut = cutoffHz(p.cut);
  const dep = p.depth / 100;
  setParam(v.filter.frequency, cut, at, smooth);
  setParam(v.filter.Q, filterQdB(p.ft, p.res), at, smooth);
  setParam(v.lfo.frequency, lfoHz(p.rate), at, smooth);
  // Tremolo swings the gain between 1 - depth and 1.
  setParam(v.trem.gain, p.lfo === 'vol' ? 1 - 0.5 * dep : 1, at, smooth);
  setParam(v.lfoVol.gain, p.lfo === 'vol' ? 0.5 * dep : 0, at, smooth);
  // Vibrato: up to a semitone either way.
  setParam(v.lfoPitch.gain, p.lfo === 'pitch' ? dep * 100 : 0, at, smooth);
  // Wobble: the cutoff swings up to 85% either side of the knob.
  setParam(v.lfoFilter.gain, p.lfo === 'filter' ? dep * cut * 0.85 : 0, at, smooth);
}

function subscribeOnce(): void {
  if (subscribed) return;
  subscribed = true;
  useSynth.subscribe((s) => {
    if (sounding.size === 0) return;
    const p = synthParams(s);
    for (const v of sounding) applyControls(v, p, v.ac.currentTime, true);
  });
}

function release(v: Voice, at: number): void {
  if (v.released) return;
  v.released = true;
  const when = Math.max(at, v.start);
  const level = Math.max(
    VOICE_PEAK * envelopeLevel(when - v.start, v.attack, v.decay, v.sustain),
    0.0001,
  );
  // Read the release now, so moving the knob while holding a note counts.
  const r = envSeconds(useSynth.getState().r);
  const g = v.amp.gain;
  g.cancelScheduledValues(when);
  g.setValueAtTime(level, when);
  g.linearRampToValueAtTime(0.0001, when + r);
  v.osc.stop(when + r + 0.05);
  v.lfo.stop(when + r + 0.05);
}

function startVoice(midi: number): Voice | null {
  const ac = getAudioContext();
  if (!ac) return null;
  if (sounding.size >= MAX_VOICES) {
    const oldest = sounding.values().next().value;
    if (oldest) release(oldest, ac.currentTime);
  }
  const p = synthParams();
  const t = ac.currentTime + 0.01;
  const attack = envSeconds(p.a);
  const decay = envSeconds(p.d);
  const sustain = p.s / 100;

  const v: Voice = {
    ac,
    start: t,
    attack,
    decay,
    sustain,
    osc: ac.createOscillator(),
    filter: ac.createBiquadFilter(),
    amp: ac.createGain(),
    trem: ac.createGain(),
    lfo: ac.createOscillator(),
    lfoVol: ac.createGain(),
    lfoPitch: ac.createGain(),
    lfoFilter: ac.createGain(),
    released: false,
  };
  v.osc.frequency.value = midiToFreq(midi + 12 * p.oct);
  applyControls(v, p, t, false);

  const g = v.amp.gain;
  g.setValueAtTime(0.0001, t);
  g.linearRampToValueAtTime(VOICE_PEAK, t + attack);
  g.linearRampToValueAtTime(Math.max(sustain * VOICE_PEAK, 0.0001), t + attack + decay);

  v.osc.connect(v.filter).connect(v.amp).connect(v.trem).connect(masterBus(ac));
  v.lfo.connect(v.lfoVol).connect(v.trem.gain);
  v.lfo.connect(v.lfoPitch).connect(v.osc.detune);
  v.lfo.connect(v.lfoFilter).connect(v.filter.frequency);

  v.osc.onended = () => {
    sounding.delete(v);
    v.trem.disconnect();
    v.lfo.disconnect();
  };
  v.osc.start(t);
  v.lfo.start(t);
  sounding.add(v);
  subscribeOnce();
  return v;
}

/** Start a held note. `id` names the key, so the same key can be released later. */
export function synthNoteOn(id: string, midi: number): void {
  synthNoteOff(id);
  const v = startVoice(midi);
  if (v) held.set(id, v);
}

/** Release a held note, from wherever its envelope has got to. */
export function synthNoteOff(id: string): void {
  const v = held.get(id);
  if (!v) return;
  held.delete(id);
  release(v, v.ac.currentTime);
}

/** Release every held note: on blur, on leaving the page. */
export function synthAllNotesOff(): void {
  for (const id of [...held.keys()]) synthNoteOff(id);
}

/** A one-shot note: attack, decay, a short hold at sustain, then release. */
export function playSynthNote(midi: number): void {
  const v = startVoice(midi);
  if (!v) return;
  release(v, v.start + v.attack + v.decay + ONE_SHOT_HOLD);
}
