/**
 * @file src/audio/synth.ts
 * @author Asifur Rahman
 * @description The Synths page voice: oscillators → filter → amp envelope → LFO tremolo → main
 * bus. Exports held notes (`synthNoteOn`/`synthNoteOff`), one-shots and the loop's scheduled
 * notes.
 *
 * Three sources feed the filter, each through its own gain: the oscillator, a detuned copy of
 * it (silent when Detune is 0) and a sine one octave below (silent when Sub is 0).
 *
 * The filter's cutoff is the knob, moved by the LFO, on `filter.frequency`. Key tracking and
 * the filter envelope work on `filter.detune`, in cents, so they never fight the knob: key
 * tracking sets its value, and the envelope is a constant source whose level follows the ADSR,
 * scaled to cents by the Envelope amount.
 *
 * Every note reads the store with getState() when it starts, so it always uses
 * the current controls. While a note sounds, every control except the envelope's
 * attack, decay and sustain is applied to it live, and so is the tempo when the LFO
 * is synced. The envelope runs while the key is held and releases when it comes up,
 * from whatever level it has reached.
 *
 * Notes are short and user-held, so the synth does not claim exclusive playback:
 * you can play it over the drum loop. The Synths page loop (`synthLoop.ts`) schedules
 * its notes here with `scheduleSynthNote`, and it does claim playback.
 */
import { getAudioContext, masterBus } from './context';
import { synthParams, useSynth } from '@/store/synth';
import { useTransport } from '@/store/transport';
import { midiToFreq } from '@/theory/notes';
import {
  ONE_SHOT_HOLD,
  VOICE_PEAK,
  cutoffHz,
  detuneVoices,
  envSeconds,
  envelopeLevel,
  filterEnvCents,
  filterQdB,
  keyTrackCents,
  lfoRateHz,
  subGain,
  type SynthParams,
} from '@/theory/synth';

/** One sounding note: its nodes, and the envelope settings it started with. */
interface Voice {
  ac: AudioContext;
  start: number;
  attack: number;
  decay: number;
  sustain: number;
  /** The note that sounds, after the octave switch. Key tracking needs it. */
  midi: number;
  osc: OscillatorNode;
  oscGain: GainNode;
  /** The detuned copy. */
  osc2: OscillatorNode;
  osc2Gain: GainNode;
  /** The sine one octave below. */
  sub: OscillatorNode;
  subGain: GainNode;
  filter: BiquadFilterNode;
  /** The ADSR as a signal (0–1), and its amount in cents on the filter. */
  env: ConstantSourceNode;
  envAmount: GainNode;
  amp: GainNode;
  trem: GainNode;
  lfo: OscillatorNode;
  lfoVol: GainNode;
  lfoPitch: GainNode;
  lfoFilter: GainNode;
  /** The last gain stage. Only used to fade a voice out fast, without clicks. */
  out: GainNode;
  released: boolean;
}

/** Polyphony limit: more voices than this and the oldest makes room. */
const MAX_VOICES = 12;
/** Time constant, in seconds, for live control changes (about 50 ms to settle). */
const SMOOTH = 0.015;

/** Voices whose key is still down, by key id. */
const held = new Map<string, Voice>();
/** Every voice still making sound, including ones in their release. */
const sounding = new Set<Voice>();
/** Voices started by `scheduleSynthNote`, so the loop can silence its own notes when it stops. */
const scheduled = new Set<Voice>();
let subscribed = false;

/**
 * Sets an AudioParam: smoothly for a live change (setTargetAtTime does not click and a new
 * target replaces the old one), or exactly at `at` when a voice is being built.
 */
function setParam(param: AudioParam, value: number, at: number, smooth: boolean): void {
  if (smooth) param.setTargetAtTime(value, at, SMOOTH);
  else param.setValueAtTime(value, at);
}

/** Point the voice at the current controls. Everything here is safe to change mid-note. */
function applyControls(v: Voice, p: SynthParams, at: number, smooth: boolean): void {
  v.osc.type = p.wave;
  v.osc2.type = p.wave;
  v.lfo.type = p.shape;
  v.filter.type = p.ft;
  const cut = cutoffHz(p.cut);
  const dep = p.depth / 100;
  const det = detuneVoices(p.detune);
  setParam(v.osc.detune, det.main, at, smooth);
  setParam(v.osc2.detune, det.copy, at, smooth);
  setParam(v.oscGain.gain, det.mainGain, at, smooth);
  setParam(v.osc2Gain.gain, det.copyGain, at, smooth);
  setParam(v.subGain.gain, subGain(p.sub), at, smooth);
  setParam(v.filter.frequency, cut, at, smooth);
  setParam(v.filter.Q, filterQdB(p.ft, p.res), at, smooth);
  setParam(v.filter.detune, keyTrackCents(v.midi, p.ktrack), at, smooth);
  setParam(v.envAmount.gain, filterEnvCents(p.fenv), at, smooth);
  // Synced, the rate follows the tempo, read now and again whenever it changes.
  setParam(v.lfo.frequency, lfoRateHz(p, useTransport.getState().bpm), at, smooth);
  // Tremolo swings the gain between 1 - depth and 1.
  setParam(v.trem.gain, p.lfo === 'vol' ? 1 - 0.5 * dep : 1, at, smooth);
  setParam(v.lfoVol.gain, p.lfo === 'vol' ? 0.5 * dep : 0, at, smooth);
  // Vibrato: up to a semitone (100 cents) either way.
  setParam(v.lfoPitch.gain, p.lfo === 'pitch' ? dep * 100 : 0, at, smooth);
  // Wobble: the cutoff swings up to 85% either side of the knob.
  setParam(v.lfoFilter.gain, p.lfo === 'filter' ? dep * cut * 0.85 : 0, at, smooth);
}

/** Subscribes to the synth and transport stores on the first note, so live changes reach voices. */
function subscribeOnce(): void {
  if (subscribed) return;
  subscribed = true;
  const reapply = (): void => {
    if (sounding.size === 0) return;
    const p = synthParams();
    for (const v of sounding) applyControls(v, p, v.ac.currentTime, true);
  };
  useSynth.subscribe(reapply);
  // A synced LFO follows the tempo while a note sounds.
  useTransport.subscribe((t, prev) => {
    if (t.bpm !== prev.bpm) reapply();
  });
}

/** Everything in a voice that was started and has to be stopped. */
const sources = (v: Voice): AudioScheduledSourceNode[] => [v.osc, v.osc2, v.sub, v.lfo, v.env];

/** Start the release at `at`, from the level the envelope has reached by then. */
function release(v: Voice, at: number): void {
  if (v.released) return;
  v.released = true;
  const when = Math.max(at, v.start);
  // Work the level out from the envelope: the release can be scheduled ahead (one-shots, the
  // loop), so gain.value, the level now, would be wrong.
  const env = envelopeLevel(when - v.start, v.attack, v.decay, v.sustain);
  const level = Math.max(VOICE_PEAK * env, 0.0001);
  // Read the release now, so moving the knob while holding a note counts.
  const r = envSeconds(useSynth.getState().r);
  const g = v.amp.gain;
  // Drop the rest of the attack/decay ramps and pin the level, so the release starts from it.
  g.cancelScheduledValues(when);
  g.setValueAtTime(level, when);
  g.linearRampToValueAtTime(0.0001, when + r);
  // The filter envelope lets go with it.
  const e = v.env.offset;
  e.cancelScheduledValues(when);
  e.setValueAtTime(env, when);
  e.linearRampToValueAtTime(0, when + r);
  for (const n of sources(v)) n.stop(when + r + 0.05);
}

/** Fade a voice out in a few milliseconds and stop it, whatever its envelope is doing. */
function choke(v: Voice, at: number): void {
  v.released = true;
  v.out.gain.setTargetAtTime(0, at, 0.008);
  try {
    for (const n of sources(v)) n.stop(at + 0.06);
  } catch {
    // Already stopped.
  }
}

/** Start a voice now, or at `at` on the audio clock. */
function startVoice(midi: number, at?: number): Voice | null {
  const ac = getAudioContext();
  if (!ac) return null;
  if (sounding.size >= MAX_VOICES) {
    // Make room: let a held note go, or cut short one that is already fading.
    // A Set iterates in insertion order, so the first value is the oldest voice.
    const oldest = sounding.values().next().value;
    if (oldest) {
      if (oldest.released) choke(oldest, ac.currentTime);
      else release(oldest, ac.currentTime);
    }
  }
  const p = synthParams();
  // 10 ms ahead, so every node is set up before the note starts.
  const t = at ?? ac.currentTime + 0.01;
  const attack = envSeconds(p.a);
  const decay = envSeconds(p.d);
  const sustain = p.s / 100;

  const v: Voice = {
    ac,
    start: t,
    attack,
    decay,
    sustain,
    midi: midi + 12 * p.oct,
    osc: ac.createOscillator(),
    oscGain: ac.createGain(),
    osc2: ac.createOscillator(),
    osc2Gain: ac.createGain(),
    sub: ac.createOscillator(),
    subGain: ac.createGain(),
    filter: ac.createBiquadFilter(),
    env: ac.createConstantSource(),
    envAmount: ac.createGain(),
    amp: ac.createGain(),
    trem: ac.createGain(),
    lfo: ac.createOscillator(),
    lfoVol: ac.createGain(),
    lfoPitch: ac.createGain(),
    lfoFilter: ac.createGain(),
    out: ac.createGain(),
    released: false,
  };
  const freq = midiToFreq(v.midi);
  v.osc.frequency.value = freq;
  v.osc2.frequency.value = freq;
  v.sub.type = 'sine';
  v.sub.frequency.value = freq / 2;
  applyControls(v, p, t, false);

  const g = v.amp.gain;
  g.setValueAtTime(0.0001, t);
  g.linearRampToValueAtTime(VOICE_PEAK, t + attack);
  g.linearRampToValueAtTime(Math.max(sustain * VOICE_PEAK, 0.0001), t + attack + decay);

  // The filter envelope: the same attack, decay and sustain as the volume, from 0 to 1.
  const e = v.env.offset;
  e.setValueAtTime(0, t);
  e.linearRampToValueAtTime(1, t + attack);
  e.linearRampToValueAtTime(sustain, t + attack + decay);

  v.osc.connect(v.oscGain).connect(v.filter);
  v.osc2.connect(v.osc2Gain).connect(v.filter);
  v.sub.connect(v.subGain).connect(v.filter);
  v.filter.connect(v.amp).connect(v.trem).connect(v.out).connect(masterBus(ac));
  v.env.connect(v.envAmount).connect(v.filter.detune);
  v.lfo.connect(v.lfoVol).connect(v.trem.gain);
  // Vibrato moves all three sources together.
  v.lfo.connect(v.lfoPitch);
  v.lfoPitch.connect(v.osc.detune);
  v.lfoPitch.connect(v.osc2.detune);
  v.lfoPitch.connect(v.sub.detune);
  v.lfo.connect(v.lfoFilter).connect(v.filter.frequency);

  // When the voice ends, forget it and unplug its nodes so they can be garbage collected.
  v.osc.onended = () => {
    sounding.delete(v);
    scheduled.delete(v);
    v.out.disconnect();
    for (const n of sources(v)) n.disconnect();
  };
  for (const n of sources(v)) n.start(t);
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

/**
 * A note on the audio clock, for the loop: it starts at `at`, is held for `hold` seconds and
 * then releases. It reads the controls when it is scheduled, a moment before it sounds.
 */
export function scheduleSynthNote(midi: number, at: number, hold: number): void {
  const v = startVoice(midi, at);
  if (!v) return;
  scheduled.add(v);
  release(v, at + hold);
}

/** Fade out every note the loop scheduled, including ones that have not started yet. */
export function silenceScheduledNotes(): void {
  for (const v of [...scheduled]) choke(v, v.ac.currentTime);
  scheduled.clear();
}
