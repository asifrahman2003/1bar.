/**
 * @file src/audio/vintageVoice.ts
 * @author Asifur Rahman
 * @description The landing hero synth's voice: a 70s-style mono patch. A saw plus a square an
 * octave down, through a resonant low-pass that sweeps down, with a short plucky envelope.
 * Exports `playVintageNote`.
 */

import { midiToFreq } from '@/theory/notes';
import { getAudioContext, masterBus } from './context';

/**
 * Plays one note. Call it from a pointer or key handler: the shared AudioContext is only made
 * after a user gesture. Each note is a one-shot that stops by itself, so it claims no playback.
 */
export function playVintageNote(midi: number): void {
  const ac = getAudioContext();
  if (!ac) return;
  const t = ac.currentTime + 0.005;
  const f = midiToFreq(midi);

  const filter = ac.createBiquadFilter();
  const amp = ac.createGain();
  filter.type = 'lowpass';
  filter.Q.value = 9;
  filter.connect(amp);
  amp.connect(masterBus(ac));

  const saw = ac.createOscillator();
  saw.type = 'sawtooth';
  saw.frequency.value = f;
  const sub = ac.createOscillator();
  sub.type = 'square';
  sub.frequency.value = f / 2;
  // A few cents flat, so the two oscillators beat slowly like an analogue pair.
  sub.detune.value = -6;
  saw.connect(filter);
  sub.connect(filter);

  const attack = 0.005;
  const decay = 0.35;
  const sustain = 0.5;
  const release = 0.5;
  const peak = 0.2;

  filter.frequency.setValueAtTime(4200, t);
  filter.frequency.exponentialRampToValueAtTime(380, t + decay + 0.1);

  // Exponential ramps cannot start or end at 0, hence 0.0001.
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(peak, t + attack);
  amp.gain.exponentialRampToValueAtTime(peak * sustain, t + attack + decay);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay + 0.25 + release);

  const end = t + attack + decay + 0.35 + release;
  saw.start(t);
  sub.start(t);
  saw.stop(end);
  sub.stop(end);
  saw.onended = () => {
    filter.disconnect();
    amp.disconnect();
  };
}
