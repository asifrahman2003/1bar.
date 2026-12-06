/**
 * @file src/audio/bassVoice.ts
 * @author Asifur Rahman
 * @description Synthesised bass sounds: the list of sounds shown in the UI (`BASS_SOUNDS`),
 * a dedicated bass bus, a sidechain-style `duck()`, and `bassNote()` to play one note.
 */
import { midiToFreq } from '@/theory/notes';
import { masterBus } from './context';

/** The bass sounds, in the order `bassNote()` indexes them, with a one-line description each. */
export const BASS_SOUNDS = [
  {
    name: 'Sub',
    note: 'A pure sine. The part you feel more than hear. Use headphones: laptop speakers cannot play it.',
  },
  {
    name: 'Round',
    note: 'A filtered triangle. Still deep, with a few harmonics so it shows up on small speakers.',
  },
  {
    name: 'Saw',
    note: 'Mid bass: a sawtooth through a low-pass filter that closes after each note. Buzzy and present.',
  },
  {
    name: 'Sub + saw',
    note: 'Two layers: a sine for weight and a filtered saw on top for presence. The classic club bass.',
  },
  {
    name: 'Pluck',
    note: 'Very short notes with a fast filter decay. Bouncy; good with rolling and stab patterns.',
  },
] as const;

const buses = new WeakMap<BaseAudioContext, GainNode>();

/** The bass gets its own bus so it can duck under the kick like a sidechain. */
export function bassBus(ac: BaseAudioContext): GainNode {
  let g = buses.get(ac);
  if (!g) {
    g = ac.createGain();
    g.connect(masterBus(ac));
    buses.set(ac, g);
  }
  return g;
}

/** Dips the bass bus on a kick and lets it swell back, like a sidechained compressor. */
export function duck(bus: GainNode, t: number): void {
  // Cancel any swell still running from the last kick, then drop to about -18 dB at once.
  bus.gain.cancelScheduledValues(t);
  bus.gain.setValueAtTime(0.12, t);
  bus.gain.linearRampToValueAtTime(1, t + 0.16);
}

/**
 * Plays one bass note with the chosen sound (index into BASS_SOUNDS).
 * `gain` scales the sound's level: 1 for an accent, less for a softer note.
 */
export function bassNote(
  ac: BaseAudioContext,
  t: number,
  midi: number,
  dur: number,
  sound: number,
  dest: AudioNode,
  gain = 1,
): void {
  const f = midiToFreq(midi);
  // Kept above zero: exponential ramps cannot reach or start from 0.
  const level = Math.max(0.0002, Math.min(1, gain));
  const voice = (
    type: OscillatorType,
    level0: number,
    filter: BiquadFilterType,
    cutoff: number,
    endCutoff?: number,
    q = 0.7,
    length = dur,
  ) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    const fl = ac.createBiquadFilter();
    const vol = level0 * level;
    o.type = type;
    o.frequency.value = f;
    fl.type = filter;
    fl.Q.value = q;
    fl.frequency.setValueAtTime(cutoff, t);
    if (endCutoff) fl.frequency.exponentialRampToValueAtTime(endCutoff, t + Math.min(length, 0.35));
    // 6 ms attack and 30 ms release: short enough to stay tight, long enough not to click.
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.setValueAtTime(vol, t + Math.max(0.01, length - 0.03));
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(fl).connect(g).connect(dest);
    o.start(t);
    // Stop just after the fade so the node is freed without cutting the tail.
    o.stop(t + length + 0.05);
  };

  switch (sound) {
    case 0:
      voice('sine', 0.95, 'lowpass', 400);
      break;
    case 1:
      voice('triangle', 0.8, 'lowpass', 900);
      break;
    case 2:
      voice('sawtooth', 0.42, 'lowpass', 1500, 260, 5);
      break;
    case 3:
      voice('sine', 0.75, 'lowpass', 300);
      voice('sawtooth', 0.22, 'bandpass', 900, 350, 1.2);
      break;
    default:
      voice('square', 0.4, 'lowpass', 2200, 180, 6, Math.min(dur, 0.16));
  }
}
