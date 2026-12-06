/**
 * @file src/audio/callResponseDemo.ts
 * @author Asifur Rahman
 * @description The Arrange page's call-and-response examples. The three phrase sizes play a short
 * melody (the call on a lead, the response on a second sound an octave lower) over a quiet kick.
 * The worked example plays a whole 16-bar section: lead, answer, bass, drums and fills.
 *
 * `callResponseEvents` is pure and says what plays when (tested). The player reads the tempo
 * and key once at the start, puts every event on the audio clock and stops itself.
 */
import { getAudioContext, masterBus } from './context';
import { claimPlayback, releasePlayback } from './exclusive';
import { clap, closedHat, kick, noiseHit, openHat, synthNote } from './voices';
import { bassMidiFor, buildTiming } from './buildDemo';
import { useTransport } from '@/store/transport';
import { pc } from '@/theory/notes';
import {
  COMBINED,
  COMBINED_BARS,
  combinedMelody,
  degreeMidi,
  phraseFills,
  phraseMelody,
  type PhraseNote,
  type PhraseSize,
} from '@/theory/phrase';
import { SCALES } from '@/theory/scales';

/** Which example: a phrase size in bars, or the worked 16-bar section. */
export type CallResponseId = PhraseSize | 'combined';

/** The sounds the examples use. */
export type CallResponseVoice =
  'kick' | 'hat' | 'openHat' | 'clap' | 'snare' | 'crash' | 'bass' | 'call' | 'response';

/** One sound in an example. */
export interface CallResponseEvent {
  voice: CallResponseVoice;
  /** Position in bars from the start: 0 is beat 1 of bar 1. */
  at: number;
  vol: number;
  /** Length in bars, for pitched voices. */
  len?: number;
  /** Scale degree counted from 0, for the call and the response. */
  degree?: number;
}

/** How long an example lasts, in bars. */
export const callResponseBars = (id: CallResponseId): number =>
  id === 'combined' ? COMBINED_BARS : id;

const melodyEvents = (notes: readonly PhraseNote[]): CallResponseEvent[] =>
  notes.map((n) => ({ voice: n.role, at: n.at, vol: 0.3, len: n.len, degree: n.degree }));

/** A phrase on its own: the melody over a quiet kick that drops out for the beat before a fill mark ends. */
function phraseEvents(size: PhraseSize): CallResponseEvent[] {
  // The last beat (0.25 bar) of each fill mark: positions in bars, as the kicks below use.
  const gaps = new Set(phraseFills(size).map((f) => f.from + f.bars - 0.25));
  const out = melodyEvents(phraseMelody(size));
  for (let i = 0; i < size * 4; i++) {
    if (!gaps.has(i / 4)) out.push({ voice: 'kick', at: i / 4, vol: 0.4 });
  }
  return out;
}

/** The worked example: every part of a 16-bar section. */
function combinedEvents(): CallResponseEvent[] {
  const C = COMBINED;
  const out = melodyEvents(combinedMelody());
  const add = (e: CallResponseEvent) => {
    // Beat 4 of bar 16 is the gap: nothing at all starts there.
    if (e.at < C.gapFrom) out.push(e);
  };
  for (let bar = 0; bar < COMBINED_BARS; bar++) {
    for (let i = 0; i < 4; i++) {
      const beat = bar + i / 4;
      add({ voice: 'kick', at: beat, vol: 0.75 });
      if (i % 2 === 1) add({ voice: 'clap', at: beat, vol: 0.4 });
      // The one small change: from bar 9 the hat between the beats is an open one.
      add(
        bar >= C.changeAt
          ? { voice: 'openHat', at: beat + 1 / 8, vol: 0.22 }
          : { voice: 'hat', at: beat + 1 / 8, vol: 0.3 },
      );
      add({ voice: 'bass', at: beat + 1 / 8, vol: 0.45, len: 1 / 10 });
    }
  }
  // Bar 8: a fill of 16th-note snares over beats 3 and 4, getting louder.
  for (let k = 0; k < 8; k++)
    add({ voice: 'snare', at: C.fillBar + 0.5 + k / 16, vol: 0.14 + k * 0.045 });
  add({ voice: 'crash', at: C.crashBar, vol: 0.4 });
  // Bar 16: a short fill on beat 3, then the gap.
  for (let k = 0; k < 4; k++)
    add({ voice: 'snare', at: C.lastBar + 0.5 + k / 16, vol: 0.25 + k * 0.07 });
  return out;
}

/** Everything that is struck in an example, in time order. */
export function callResponseEvents(id: CallResponseId): CallResponseEvent[] {
  const out = id === 'combined' ? combinedEvents() : phraseEvents(id);
  return out.sort((a, b) => a.at - b.at);
}

/** The lead's root note for a key: between C3 and B3 in Live's naming (MIDI 60–71). */
export const leadTonicMidi = (rootPc: number): number => 60 + pc(rootPc);
/** The answering sound plays an octave below the lead. */
export const ANSWER_OCTAVE = -12;

/** Where the playhead is, in bars from the start, or null outside the example. */
export function barPosition(
  now: number,
  start: number,
  barSeconds: number,
  bars: number,
): number | null {
  const b = (now - start) / barSeconds;
  return b >= 0 && b <= bars ? b : null;
}

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

const ID = 'call-response';
/** Seconds between the click and the first sound. */
const LEAD_IN = 0.08;

interface Run {
  id: CallResponseId;
  ac: AudioContext;
  bus: GainNode;
  start: number;
  bar: number;
}

let run: Run | null = null;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Stops the example and silences notes already scheduled. */
export function stopCallResponse(): void {
  releasePlayback(ID);
  if (endTimer) clearTimeout(endTimer);
  endTimer = null;
  const was = run;
  run = null;
  if (!was) return;
  // Fade the bus, so notes already on the clock are not heard.
  was.bus.gain.setTargetAtTime(0, was.ac.currentTime, 0.01);
  setTimeout(() => was.bus.disconnect(), 250);
  emit();
}

/** Plays an example once from the start. Call from a user gesture. */
export function startCallResponse(id: CallResponseId): void {
  const ac = getAudioContext();
  if (!ac) return;
  stopCallResponse();
  claimPlayback(ID, stopCallResponse);
  const { bpm, root, scaleIndex } = useTransport.getState();
  const { bar } = buildTiming(bpm);
  // Fall back to natural minor if the scale index is out of range.
  const intervals = SCALES[scaleIndex]?.intervals ?? [0, 2, 3, 5, 7, 8, 10];
  const tonic = leadTonicMidi(root);
  const bass = bassMidiFor(root);
  const start = ac.currentTime + LEAD_IN;
  const bus = ac.createGain();
  bus.connect(masterBus(ac));
  const current: Run = { id, ac, bus, start, bar };
  run = current;

  for (const e of callResponseEvents(id)) {
    const t = start + e.at * bar;
    // Event lengths are in bars; the voices want seconds.
    const dur = (e.len ?? 0.1) * bar;
    switch (e.voice) {
      case 'kick':
        kick(ac, t, e.vol, bus);
        break;
      case 'hat':
        closedHat(ac, t, e.vol, bus);
        break;
      case 'openHat':
        openHat(ac, t, e.vol, bus);
        break;
      case 'clap':
        clap(ac, t, e.vol, bus);
        break;
      case 'snare':
        noiseHit(ac, t, 'bandpass', 1800, 0.08, e.vol, bus);
        break;
      case 'crash':
        noiseHit(ac, t, 'highpass', 5000, 1.3, e.vol, bus);
        break;
      case 'bass':
        synthNote(
          ac,
          t,
          bass,
          dur,
          { wave: 'sawtooth', filter: 'lowpass', cutoff: 500, q: 2, vol: e.vol },
          bus,
        );
        break;
      case 'call':
        synthNote(
          ac,
          t,
          degreeMidi(tonic, intervals, e.degree ?? 0),
          dur,
          { wave: 'square', filter: 'lowpass', cutoff: 2600, q: 1, vol: e.vol },
          bus,
        );
        break;
      case 'response':
        synthNote(
          ac,
          t,
          degreeMidi(tonic + ANSWER_OCTAVE, intervals, e.degree ?? 0),
          dur,
          { wave: 'sawtooth', filter: 'lowpass', cutoff: 2200, q: 2, vol: e.vol * 1.15 },
          bus,
        );
        break;
    }
  }

  endTimer = setTimeout(
    () => {
      endTimer = null;
      if (run === current) stopCallResponse();
    },
    // Milliseconds: the lead-in and the example, plus 250 ms for the last tail.
    (LEAD_IN + callResponseBars(id) * bar) * 1000 + 250,
  );
  emit();
}

/** Start an example, or stop it if it is the one playing. */
export function toggleCallResponse(id: CallResponseId): void {
  if (run?.id === id) stopCallResponse();
  else startCallResponse(id);
}

/** The example that is playing, or null. Stable between changes, for useSyncExternalStore. */
export const callResponsePlaying = (): CallResponseId | null => run?.id ?? null;

/** Subscribe to start and stop, for useSyncExternalStore. Returns the unsubscribe function. */
export function subscribeCallResponse(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Playhead position in bars for a rAF loop, or null. */
export function callResponsePlayhead(): number | null {
  return run ? barPosition(run.ac.currentTime, run.start, run.bar, callResponseBars(run.id)) : null;
}
