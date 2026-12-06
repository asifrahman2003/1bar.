/**
 * @file src/audio/recorder.ts
 * @author Asifur Rahman
 * @description Records a take from a MIDI instrument on the Play page, and plays it back: a
 * metronome and count-in on the look-ahead scheduler, instrument events placed in 16th steps on
 * the audio clock, and playback through the Synths page voice.
 *
 * The tempo is read once when recording starts and held for the take, so the steps stay even.
 * Playback reads the transport tempo on every step, like every other player.
 *
 * Timing: the instrument's events carry `performance.now()` timestamps, and the metronome runs on
 * the audio clock. `getOutputTimestamp()` links the two clocks at the speakers, so a note played
 * in time with the click you hear lands on the beat, output latency included.
 */

import { getAudioContext, masterBus } from './context';
import { StepScheduler, sixteenth } from './scheduler';
import { claimPlayback, releasePlayback } from './exclusive';
import { scheduleSynthNote, silenceScheduledNotes } from './synth';
import { onMidiEvent } from '@/lib/midiConnection';
import {
  EMPTY_TAKE,
  addToTake,
  finishTake,
  previewTake,
  quantizeTake,
  stepAt,
  type TakeState,
} from '@/lib/midiRecord';
import { useRecorder, type TakeBars } from '@/store/recorder';
import { useTransport } from '@/store/transport';

const RECORD_ID = 'recorder';
const PLAYBACK_ID = 'recorder-playback';
/** The scheduler's start delay, so the first click is scheduled before it is due. */
const START_DELAY = 0.08;

/** A short metronome tick: higher on the downbeat of each bar. */
function click(ac: BaseAudioContext, t: number, accent: boolean, dest: AudioNode): void {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sine';
  o.frequency.value = accent ? 1760 : 1320;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(accent ? 0.35 : 0.22, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + 0.05);
}

/** The audio-clock time of a `performance.now()` moment, as heard at the speakers. */
function audioTimeOf(ac: AudioContext, perfMs: number): number {
  const ts = typeof ac.getOutputTimestamp === 'function' ? ac.getOutputTimestamp() : null;
  if (ts && ts.contextTime !== undefined && ts.performanceTime) {
    return ts.contextTime + (perfMs - ts.performanceTime) / 1000;
  }
  // No output timestamp (older browsers): the current time, less the output latency.
  const latency = ac.outputLatency || ac.baseLatency || 0;
  return ac.currentTime - latency + (perfMs - performance.now()) / 1000;
}

interface Session {
  scheduler: StepScheduler;
  stopListening: () => void;
  take: TakeState;
  lengthSteps: number;
  bpm: number;
  bars: TakeBars;
  /** Without a count-in, notes played between Record and the first downbeat still count. */
  countIn: boolean;
}

let session: Session | null = null;
let runId = 0;

/**
 * End the recording. A take stopped during the count-in is thrown away, keeping the last one;
 * otherwise the take is closed at its full length.
 */
function finishRecording(): void {
  if (!session) return;
  const s = session;
  session = null;
  s.scheduler.stop();
  s.stopListening();
  releasePlayback(RECORD_ID);
  const r = useRecorder.getState();
  if (r.phase === 'recording') {
    r.setTake({
      notes: finishTake(s.take, s.lengthSteps, s.countIn ? undefined : Infinity),
      bpm: s.bpm,
      bars: s.bars,
    });
  }
  r.setLive(null);
  r.setPhase('idle', null);
}

/** Count in, then record the chosen number of bars, with the metronome. Call from a click. */
export function startRecording(): void {
  const ac = getAudioContext();
  if (!ac || session) return;
  const r = useRecorder.getState();
  const bpm = useTransport.getState().bpm;
  const stepSeconds = sixteenth(bpm);
  const countSteps = r.countIn ? 16 : 0;
  const lengthSteps = r.bars * 16;
  const total = countSteps + lengthSteps;
  // The scheduler starts START_DELAY from now; the take starts after the count-in.
  const downbeat = ac.currentTime + START_DELAY + countSteps * stepSeconds;

  claimPlayback(RECORD_ID, finishRecording);

  let index = 0;
  const scheduler = new StepScheduler({
    now: () => ac.currentTime,
    stepDuration: () => stepSeconds,
    onStep: (_step, _bar, time) => {
      // A click on every beat: always in the count-in, and in the take when the metronome is on.
      if (
        index < total &&
        index % 4 === 0 &&
        (index < countSteps || useRecorder.getState().click)
      ) {
        click(ac, time, index % 16 === 0, masterBus(ac));
      }
      if (index === countSteps && useRecorder.getState().phase === 'countin') {
        useRecorder.getState().setPhase('recording');
      }
      // Grow the piano roll once a 16th while the take runs, not every frame.
      if (index >= countSteps && index <= total) showSoFar(index - countSteps);
      // Steps are scheduled up to 0.12 s ahead; two steps past the end, the end has passed.
      if (index >= total + 2) finishRecording();
      index++;
    },
  });

  /** Put the take so far, held notes drawn up to `now` steps, on the piano roll. */
  const showSoFar = (now: number) => {
    if (!session) return;
    const grace = session.countIn ? undefined : Infinity;
    useRecorder.getState().setLive(previewTake(session.take, now, lengthSteps, grace));
  };

  const stopListening = onMidiEvent((event, timeMs) => {
    if (!session) return;
    const at = stepAt(audioTimeOf(ac, timeMs), downbeat, stepSeconds);
    session.take = addToTake(session.take, event, at);
    // Show a new note as soon as it is played.
    if (event.type === 'noteon') showSoFar(at);
  });

  session = {
    scheduler,
    stopListening,
    take: EMPTY_TAKE,
    lengthSteps,
    bpm,
    bars: r.bars,
    countIn: r.countIn,
  };
  r.setPhase(countSteps > 0 ? 'countin' : 'recording', {
    id: ++runId,
    delay: START_DELAY + countSteps * stepSeconds,
    duration: lengthSteps * stepSeconds,
  });
  scheduler.start(START_DELAY);
}

/** Stop recording now (the Stop button). */
export function stopRecording(): void {
  finishRecording();
}

let playback: StepScheduler | null = null;

/** Stop playing the take back. */
export function stopTake(): void {
  if (!playback) return;
  playback.stop();
  playback = null;
  silenceScheduledNotes();
  releasePlayback(PLAYBACK_ID);
  useRecorder.getState().setPhase('idle', null);
}

/** Play the take once through the Synths page sound, quantized as chosen, at the transport tempo. */
export function playTake(): void {
  const ac = getAudioContext();
  const { take, grid } = useRecorder.getState();
  if (!ac || !take || session) return;
  stopTake();
  const lengthSteps = take.bars * 16;
  const notes = quantizeTake(take.notes, grid, lengthSteps);
  claimPlayback(PLAYBACK_ID, stopTake);

  let index = 0;
  const stepSeconds = () => sixteenth(useTransport.getState().bpm);
  playback = new StepScheduler({
    now: () => ac.currentTime,
    stepDuration: stepSeconds,
    onStep: (_step, _bar, time) => {
      const sec = stepSeconds();
      for (const n of notes) {
        if (n.start >= index && n.start < index + 1) {
          scheduleSynthNote(n.pitch, time + (n.start - index) * sec, n.length * sec);
        }
      }
      if (index >= lengthSteps + 2) stopTake();
      index++;
    },
  });
  useRecorder.getState().setPhase('playing', {
    id: ++runId,
    delay: START_DELAY,
    duration: lengthSteps * stepSeconds(),
  });
  playback.start(START_DELAY);
}
