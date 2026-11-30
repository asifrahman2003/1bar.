import { claimPlayback, releasePlayback } from './exclusive';
import { getAudioContext } from './context';
import { StepScheduler, sixteenth } from './scheduler';
import { kick, noiseHit, synthNote } from './voices';
import { DELAY, MAIN, REVERB, TRACK_COUNT, useMixer, type MixerState } from '@/store/mixer';
import { useTransport } from '@/store/transport';

/**
 * The Mix page's working mixer: eight track strips with two sends each, a
 * convolution reverb return, a feedback delay return, and a main bus. It plays
 * a fixed four-bar groove at 124 BPM so changes are easy to hear.
 */

const DEMO_BPM = 124;

/** What the mixer's title strip reports about the demo loop. */
export const MIX_DEMO_INFO = { key: 'A minor', bpm: DEMO_BPM, bars: 4 } as const;

interface MixGraph {
  main: GainNode;
  ins: GainNode[];
  faders: GainNode[];
  sendA: GainNode[];
  sendB: GainNode[];
  revReturn: GainNode;
  dlyReturn: GainNode;
}

const graphs = new WeakMap<AudioContext, MixGraph>();

function impulse(ac: AudioContext, seconds: number, decay: number): AudioBuffer {
  const len = Math.floor(ac.sampleRate * seconds);
  const buf = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

function buildGraph(ac: AudioContext): MixGraph {
  const existing = graphs.get(ac);
  if (existing) return existing;
  const main = ac.createGain();
  main.connect(ac.destination);

  const revIn = ac.createGain();
  const revReturn = ac.createGain();
  const conv = ac.createConvolver();
  conv.buffer = impulse(ac, 1.8, 2.6);
  const revHp = ac.createBiquadFilter();
  revHp.type = 'highpass';
  revHp.frequency.value = 400;
  revIn.connect(revHp).connect(conv).connect(revReturn).connect(main);

  const dlyIn = ac.createGain();
  const dlyReturn = ac.createGain();
  const delay = ac.createDelay(1);
  const feedback = ac.createGain();
  const lp = ac.createBiquadFilter();
  delay.delayTime.value = (3 * (60 / DEMO_BPM)) / 4; // dotted 8th
  feedback.gain.value = 0.38;
  lp.type = 'lowpass';
  lp.frequency.value = 3200;
  dlyIn.connect(delay).connect(lp).connect(feedback).connect(delay);
  lp.connect(dlyReturn).connect(main);

  const g: MixGraph = { main, ins: [], faders: [], sendA: [], sendB: [], revReturn, dlyReturn };
  for (let i = 0; i < 8; i++) {
    const input = ac.createGain();
    const fader = ac.createGain();
    const a = ac.createGain();
    const b = ac.createGain();
    input.connect(fader);
    fader.connect(main);
    fader.connect(a).connect(revIn);
    fader.connect(b).connect(dlyIn);
    g.ins.push(input);
    g.faders.push(fader);
    g.sendA.push(a);
    g.sendB.push(b);
  }
  graphs.set(ac, g);
  return g;
}

export function applyMix(
  g: MixGraph,
  m: Pick<MixerState, 'volume' | 'sendA' | 'sendB' | 'mute' | 'solo'>,
): void {
  const anySolo = Object.values(m.solo).some(Boolean);
  for (let i = 0; i < 8; i++) {
    g.faders[i]!.gain.value = m.mute[i] || (anySolo && !m.solo[i]) ? 0 : m.volume[i]!;
    g.sendA[i]!.gain.value = m.sendA[i]!;
    g.sendB[i]!.gain.value = m.sendB[i]!;
  }
  g.revReturn.gain.value = m.mute[REVERB] ? 0 : m.volume[REVERB]! * 1.4;
  g.dlyReturn.gain.value = m.mute[DELAY] ? 0 : m.volume[DELAY]! * 1.2;
  g.main.gain.value = m.mute[MAIN] ? 0 : m.volume[MAIN]!;
}

/** The four-bar song the mixer plays (A minor: Am, F, C, G). */
export const MIX_PARTS = {
  bass: [33, 29, 36, 31],
  bassHits: [2, 3, 6, 10, 11, 14],
  chords: [
    [57, 60, 64],
    [53, 57, 60],
    [55, 60, 64],
    [55, 59, 62],
  ],
  chordHits: [0, 3, 6, 8, 11, 14],
  lead: [
    [
      [0, 76],
      [3, 74],
      [6, 72],
      [10, 69],
    ],
    [
      [0, 72],
      [3, 74],
      [6, 76],
      [11, 72],
    ],
    [
      [0, 79],
      [3, 76],
      [6, 72],
      [10, 76],
    ],
    [
      [0, 74],
      [3, 71],
      [6, 74],
      [12, 79],
    ],
  ],
  vox: [
    [[14, 72]],
    [
      [4, 69],
      [7, 72],
      [12, 69],
    ],
    [[14, 72]],
    [
      [4, 72],
      [7, 76],
      [12, 72],
    ],
  ],
} as const;

/** Whether a track plays on a global step (0–63). Used to light the strip meters. */
export function trackHitAt(track: number, globalStep: number): boolean {
  if (globalStep < 0) return false;
  const bar = Math.floor(globalStep / 16) % 4;
  const i = globalStep % 16;
  const at = (list: readonly (readonly [number, number])[]) => list.some((n) => n[0] === i);
  switch (track) {
    case 0:
      return i % 4 === 0;
    case 1:
      return i === 4 || i === 12;
    case 2:
      return i % 4 === 2;
    case 3:
      return i % 2 === 1;
    case 4:
      return (MIX_PARTS.bassHits as readonly number[]).includes(i);
    case 5:
      return (MIX_PARTS.chordHits as readonly number[]).includes(i);
    case 6:
      return at(MIX_PARTS.lead[bar]!);
    default:
      return at(MIX_PARTS.vox[bar]!);
  }
}

type MeterInput = Pick<MixerState, 'volume' | 'sendA' | 'sendB' | 'mute' | 'solo' | 'step'>;

/** Whether track `i` (0–7) can be heard: not muted, not silenced by a solo, fader up. */
function audible(i: number, m: MeterInput, anySolo: boolean): boolean {
  return !(m.mute[i] || (anySolo && !m.solo[i])) && (m.volume[i] ?? 0) > 0.01;
}

/**
 * Whether strip `i` (0–10) shows signal on the current step. A track lights
 * when it plays and can be heard; a return lights when an audible playing
 * track sends to it; the main lights when anything plays.
 */
export function stripHot(i: number, m: MeterInput): boolean {
  if (m.step < 0) return false;
  const anySolo = Object.values(m.solo).some(Boolean);
  if (i < TRACK_COUNT) return audible(i, m, anySolo) && trackHitAt(i, m.step);
  if (m.mute[i]) return false;
  for (let t = 0; t < TRACK_COUNT; t++) {
    if (!audible(t, m, anySolo) || !trackHitAt(t, m.step)) continue;
    if (i === MAIN) return true;
    const send = i === REVERB ? m.sendA[t] : m.sendB[t];
    if ((send ?? 0) > 0.02) return true;
  }
  return false;
}

let scheduler: StepScheduler | null = null;
let unsubscribe: (() => void) | null = null;
const uiTimers = new Set<ReturnType<typeof setTimeout>>();

export function startMixDemo(stopOthers: () => void): void {
  const ac = getAudioContext();
  if (!ac || scheduler) return;
  stopOthers();
  claimPlayback('mix', stopMixDemo);
  const g = buildGraph(ac);
  applyMix(g, useMixer.getState());
  unsubscribe = useMixer.subscribe((m) => applyMix(g, m));
  useTransport.getState().setMode('mix');

  const sd = sixteenth(DEMO_BPM);
  const P = MIX_PARTS;
  scheduler = new StepScheduler({
    now: () => ac.currentTime,
    stepDuration: () => sd,
    stepsPerBar: 64,
    onStep: (gs, _loop, t) => {
      const bar = Math.floor(gs / 16) % 4;
      const i = gs % 16;
      try {
        if (i % 4 === 0) kick(ac, t, 1, g.ins[0]!);
        if (i === 4 || i === 12) noiseHit(ac, t, 'bandpass', 1800, 0.18, 0.7, g.ins[1]!);
        const openAtEnd = bar === 3 && i === 14;
        if (i % 4 === 2)
          noiseHit(
            ac,
            t,
            'highpass',
            openAtEnd ? 6000 : 7000,
            openAtEnd ? 0.3 : 0.05,
            0.5,
            g.ins[2]!,
          );
        if (i % 2 === 1)
          noiseHit(ac, t, 'highpass', 9500, 0.03, i % 4 === 3 ? 0.3 : 0.16, g.ins[3]!);
        if ((P.bassHits as readonly number[]).includes(i))
          synthNote(
            ac,
            t,
            P.bass[bar]!,
            sd * 1.6,
            { wave: 'sawtooth', filter: 'lowpass', cutoff: 700, q: 2, vol: 0.5 },
            g.ins[4]!,
          );
        if ((P.chordHits as readonly number[]).includes(i))
          for (const n of P.chords[bar]!)
            synthNote(
              ac,
              t,
              n,
              sd * 1.7,
              { wave: 'sawtooth', filter: 'lowpass', cutoff: 2400, q: 1, vol: 0.16 },
              g.ins[5]!,
            );
        for (const [s, n] of P.lead[bar]!)
          if (s === i)
            synthNote(
              ac,
              t,
              n,
              sd * 2.6,
              { wave: 'square', filter: 'lowpass', cutoff: 3200, q: 2, vol: 0.14 },
              g.ins[6]!,
            );
        for (const [s, n] of P.vox[bar]!)
          if (s === i)
            synthNote(
              ac,
              t,
              n,
              sd * 3,
              { wave: 'sawtooth', filter: 'bandpass', cutoff: 1000, q: 6, vol: 0.5 },
              g.ins[7]!,
            );
      } catch (e) {
        console.error(e);
      }
      const id = setTimeout(
        () => {
          uiTimers.delete(id);
          if (scheduler?.running) useMixer.getState().setStep(gs);
        },
        Math.max(0, (t - ac.currentTime) * 1000),
      );
      uiTimers.add(id);
    },
  });
  scheduler.start();
}

export function stopMixDemo(): void {
  releasePlayback('mix');
  if (!scheduler) return;
  scheduler.stop();
  scheduler = null;
  unsubscribe?.();
  unsubscribe = null;
  uiTimers.forEach(clearTimeout);
  uiTimers.clear();
  useMixer.getState().setStep(-1);
  if (useTransport.getState().mode === 'mix') useTransport.getState().setMode(null);
}
