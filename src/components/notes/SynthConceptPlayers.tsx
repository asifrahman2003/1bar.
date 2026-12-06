/**
 * @file src/components/notes/SynthConceptPlayers.tsx
 * @author Asifur Rahman
 * @description The interactive parts of the "Synth basics" note: `OscillatorVoices` and
 * `LfoTargets`, client components that play through the site's synth.
 *
 * "Hear it" borrows the Synths page synth: it saves the synth store, sets the controls for the
 * demo, plays, then puts the store back, so a visit to the notes never changes the owner's Synths
 * page settings. Only one demo plays at a time; starting another (or leaving the note) stops the
 * last one.
 */

'use client';

import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { getAudioContext } from '@/audio/context';
import { playSynthNote, synthNoteOff, synthNoteOn } from '@/audio/synth';
import { synthParams, useSynth } from '@/store/synth';
import {
  DEFAULT_SYNTH,
  ONE_SHOT_HOLD,
  biquadMagnitude,
  envSeconds,
  lfoHz,
  logPosition,
  wavePath,
  type LfoTarget,
  type SynthParams,
  type Wave,
} from '@/theory/synth';
import { HEAR_BUTTON } from '@/components/synths/WaveCards';

const NOTE_ID = 'notes-synth-demo';
const HOLD_MS = 2000;

interface Demo {
  id: string;
  saved: SynthParams;
  timers: number[];
  held: boolean;
}

let active: Demo | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribeDemo = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const activeId = () => active?.id ?? null;
const noDemo = () => null;

/** Stop the demo, if any, and give the synth back its own settings. */
function stopDemo(): void {
  const d = active;
  if (!d) return;
  active = null;
  d.timers.forEach((t) => window.clearTimeout(t));
  if (d.held) synthNoteOff(NOTE_ID);
  useSynth.getState().apply(d.saved);
  emit();
}

/**
 * Set the synth for a demo and play it. A held demo plays `midi` for HOLD_MS and then releases;
 * a one-shot plays the synth's own one-shot note. Either way the store is restored afterwards.
 */
function startDemo(id: string, params: SynthParams, midi: number, held: boolean): void {
  stopDemo();
  // Audio may only start from a gesture: this runs in a click handler.
  if (!getAudioContext()) return;
  const demo: Demo = { id, saved: synthParams(), timers: [], held };
  active = demo;
  useSynth.getState().apply(params);
  if (held) {
    synthNoteOn(NOTE_ID, midi);
    demo.timers.push(
      window.setTimeout(() => {
        synthNoteOff(NOTE_ID);
        demo.held = false;
      }, HOLD_MS),
      // Restore once the short release has finished.
      window.setTimeout(stopDemo, HOLD_MS + (envSeconds(params.r) + 0.1) * 1000),
    );
  } else {
    playSynthNote(midi);
    const s = envSeconds(params.a) + envSeconds(params.d) + ONE_SHOT_HOLD + envSeconds(params.r);
    demo.timers.push(window.setTimeout(stopDemo, (s + 0.1) * 1000));
  }
  emit();
}

function useDemo(ids: readonly string[]) {
  const playing = useSyncExternalStore(subscribeDemo, activeId, noDemo);
  // Leaving the note (or the page) stops a demo that belongs here.
  const key = ids.join(' ');
  useEffect(
    () => () => {
      if (active && key.split(' ').includes(active.id)) stopDemo();
    },
    [key],
  );
  return playing;
}

const REDUCE = '(prefers-reduced-motion: reduce)';
function subscribeMotion(cb: () => void) {
  const m = window.matchMedia(REDUCE);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
}
/** True when the reader asked for less motion. The server assumes so, and stays still. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );
}

/** A clean starting point for every demo: no LFO, a quick release. */
const BASE: SynthParams = {
  ...DEFAULT_SYNTH,
  res: 0,
  a: 6,
  d: 30,
  s: 80,
  r: 22,
  lfo: 'off',
  oct: 0,
};

/* ------------------------------------------------------------------ oscillator voices */

const VOICES: readonly { wave: Wave; name: string; text: string; color: string }[] = [
  {
    wave: 'sine',
    name: 'Sine',
    text: 'Pure and round. One voice, no overtones.',
    color: 'var(--color-pink)',
  },
  {
    wave: 'square',
    name: 'Square',
    text: 'Hollow and reedy, like a clarinet.',
    color: 'var(--color-blue)',
  },
  {
    wave: 'sawtooth',
    name: 'Sawtooth',
    text: 'Bright and buzzy, the brassiest voice.',
    color: 'var(--color-amber)',
  },
  {
    wave: 'triangle',
    name: 'Triangle',
    text: 'Soft, a little like a flute.',
    color: 'var(--color-green)',
  },
];
const VOICE_MIDI = 60;

/** Four oscillators as four voices, each with a button to hear it. */
export function OscillatorVoices() {
  const playing = useDemo(VOICES.map((v) => `voice-${v.wave}`));
  return (
    <section
      aria-label="Oscillators: four voices"
      className="flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">Oscillators · four voices</p>
      <ul
        role="list"
        className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(130px,100%),1fr))] gap-2 p-0"
      >
        {VOICES.map((v, i) => {
          const id = `voice-${v.wave}`;
          return (
            <li key={v.wave} className="flex min-w-0 flex-col gap-2 rounded-[3px] bg-inset p-3">
              <span className="font-mono text-[12px] text-dim">Voice {i + 1}</span>
              <span className="font-display text-[20px] leading-none">{v.name}</span>
              <div className="rounded-[3px] bg-well p-1.5">
                <svg
                  role="img"
                  aria-label={`${v.name} wave, two cycles. ${v.text}`}
                  viewBox="0 0 400 120"
                  preserveAspectRatio="none"
                  className="block h-14 w-full"
                >
                  <path
                    d="M0 60 H400"
                    stroke="var(--color-line)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={wavePath(v.wave)}
                    fill="none"
                    stroke={v.color}
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
              <p className="m-0 text-[14px] text-dim">{v.text}</p>
              <button
                type="button"
                aria-label={`Hear it: ${v.name}`}
                className={`${HEAR_BUTTON} mt-auto`}
                data-playing={playing === id || undefined}
                onClick={() =>
                  startDemo(id, { ...BASE, wave: v.wave, cut: 92, s: 60 }, VOICE_MIDI, false)
                }
              >
                Hear it
              </button>
            </li>
          );
        })}
      </ul>
      <p className="m-0 text-[14px] text-dim">
        Each plays middle C through the Synths page synth with the filter wide open.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ LFO targets */

interface Target {
  id: string;
  name: string;
  to: string;
  lfo: LfoTarget;
  text: string;
  label: string;
  params: SynthParams;
  midi: number;
}

const TARGETS: readonly Target[] = [
  {
    id: 'lfo-tremolo',
    name: 'Tremolo',
    to: 'LFO → volume',
    lfo: 'vol',
    text: 'The swing pushes a volume fader up and down: a repeating change in loudness.',
    label:
      'Tremolo: the LFO moves a volume fader up and down, so the wave grows and shrinks in a steady pulse.',
    params: { ...BASE, wave: 'square', cut: 55, lfo: 'vol', rate: 40, depth: 95 },
    midi: 60,
  },
  {
    id: 'lfo-vibrato',
    name: 'Vibrato',
    to: 'LFO → pitch',
    lfo: 'pitch',
    text: 'The swing nudges the pitch a little above and below the key you hold.',
    label:
      'Vibrato: the LFO bends the pitch of a held key a little sharp and a little flat, back and forth.',
    params: { ...BASE, wave: 'sawtooth', cut: 58, lfo: 'pitch', rate: 45, depth: 50 },
    midi: 67,
  },
  {
    id: 'lfo-wobble',
    name: 'Wobble',
    to: 'LFO → filter cutoff',
    lfo: 'filter',
    text: 'The swing opens and closes a resonant low-pass: the wobble bass.',
    label:
      'Wobble bass: the LFO slides a resonant low-pass filter’s cutoff down and up, so the bass opens and closes.',
    params: {
      ...BASE,
      wave: 'sawtooth',
      cut: 42,
      res: 12,
      s: 100,
      lfo: 'filter',
      rate: 24,
      depth: 85,
    },
    midi: 36,
  },
];

/** SMIL motion at the LFO's own rate, drawn only while it plays and motion is allowed. */
function Swing({ values, hz, children }: { values: string; hz: number; children: ReactNode }) {
  return (
    <g>
      {children}
      <animateTransform
        attributeName="transform"
        type="translate"
        values={values}
        dur={`${(1 / hz).toFixed(3)}s`}
        repeatCount="indefinite"
        calcMode="spline"
        keyTimes="0;0.5;1"
        keySplines="0.45 0 0.55 1;0.45 0 0.55 1"
      />
    </g>
  );
}

function TremoloArt({ moving }: { moving: number | null }) {
  const cap = (
    <rect
      x={30}
      y={53}
      width={40}
      height={14}
      rx={2}
      fill="var(--color-amber)"
      stroke="var(--color-bg)"
      strokeWidth="1.5"
    />
  );
  const env = (t: number) => 0.55 + 0.45 * Math.sin(Math.PI * 2 * 2 * t + Math.PI / 2);
  const wave: string[] = [];
  const top: string[] = [];
  const bottom: string[] = [];
  // 12 carrier cycles at 32 points each, so the peaks are drawn and follow the envelope.
  for (let i = 0; i <= 384; i++) {
    const t = i / 384;
    const x = (96 + t * 98).toFixed(1);
    wave.push(
      `${i ? 'L' : 'M'}${x} ${(60 - 40 * env(t) * Math.sin(Math.PI * 2 * 12 * t)).toFixed(1)}`,
    );
    top.push(`${i ? 'L' : 'M'}${x} ${(60 - 40 * env(t)).toFixed(1)}`);
    bottom.push(`${i ? 'L' : 'M'}${x} ${(60 + 40 * env(t)).toFixed(1)}`);
  }
  return (
    <>
      <path d="M50 12 V108" stroke="var(--color-line)" strokeWidth="4" strokeLinecap="round" />
      <path d="M50 26 l-5 7 h10 Z M50 94 l-5 -7 h10 Z" fill="var(--color-violet)" />
      {moving ? (
        <Swing values="0 -22;0 22;0 -22" hz={moving}>
          {cap}
        </Swing>
      ) : (
        cap
      )}
      <path
        d={wave.join(' ')}
        fill="none"
        stroke="var(--color-blue)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d={top.join(' ')} fill="none" stroke="var(--color-violet)" strokeWidth="2.5" />
      <path
        d={bottom.join(' ')}
        fill="none"
        stroke="var(--color-violet)"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
    </>
  );
}

function VibratoArt({ moving }: { moving: number | null }) {
  const kw = 26;
  const x0 = 9;
  const pressed = 3;
  const cx = x0 + pressed * kw + kw / 2;
  const marker = (
    <>
      <path d={`M${cx} 22 V54`} stroke="var(--color-violet)" strokeWidth="2.5" />
      <circle cx={cx} cy={22} r={5} fill="var(--color-violet)" />
    </>
  );
  return (
    <>
      {/* The pitch wobbling either side of the held key. */}
      <path
        d={`M${cx - 18} 10 H${cx + 18}`}
        stroke="var(--color-faint)"
        strokeWidth="1.5"
        strokeDasharray="3 4"
      />
      <path
        d={`M${cx - 18} 6 V14 M${cx + 18} 6 V14`}
        stroke="var(--color-faint)"
        strokeWidth="1.5"
      />
      {moving ? (
        <Swing values="-14 0;14 0;-14 0" hz={moving}>
          {marker}
        </Swing>
      ) : (
        marker
      )}
      {Array.from({ length: 7 }, (_, i) => (
        <rect
          key={i}
          x={x0 + i * kw}
          y={58}
          width={kw}
          height={54}
          rx={2}
          fill={i === pressed ? 'var(--color-amber)' : 'var(--color-ink)'}
          stroke="var(--color-bg)"
          strokeWidth="1.5"
        />
      ))}
      {[0, 1, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={x0 + (i + 1) * kw - 8}
          y={58}
          width={16}
          height={32}
          rx={2}
          fill="var(--color-well)"
        />
      ))}
    </>
  );
}

/**
 * A resonant low-pass in a 200×120 box, from 20 Hz to 20 kHz. The slope is not clamped to the
 * floor: the plot's clip path cuts it off, so the line leaves the box instead of running along it.
 */
function resonantPath(cut: number): string {
  const out: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const f = 20 * Math.pow(1000, i / 120);
    const db = 20 * Math.log10(Math.max(biquadMagnitude('lowpass', cut, 5, f, 192000), 1e-6));
    const y = 56 - db * 2.2;
    out.push(`${i ? 'L' : 'M'}${(8 + logPosition(f) * 184).toFixed(1)} ${y.toFixed(1)}`);
  }
  return out.join(' ');
}
const WOBBLE_LOW = resonantPath(260);
const WOBBLE_MID = resonantPath(700);
const WOBBLE_HIGH = resonantPath(1900);

function WobbleArt({ moving }: { moving: number | null }) {
  const curve = (
    <path
      d={WOBBLE_MID}
      fill="none"
      stroke="var(--color-amber)"
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
  return (
    <>
      <clipPath id="notes-wobble-plot">
        <rect x={8} y={4} width={184} height={110} rx={3} />
      </clipPath>
      <rect x={8} y={4} width={184} height={110} rx={3} fill="var(--color-well)" />
      <g clipPath="url(#notes-wobble-plot)">
        <path
          d={WOBBLE_LOW}
          fill="none"
          stroke="var(--color-faint)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        <path
          d={WOBBLE_HIGH}
          fill="none"
          stroke="var(--color-faint)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        {moving ? (
          <Swing values="-26 0;26 0;-26 0" hz={moving}>
            {curve}
          </Swing>
        ) : (
          curve
        )}
      </g>
      {/* The cutoff's travel, above the three peaks. */}
      <path
        d="M78 14 H128 M78 14 l7 -4 v8 Z M128 14 l-7 -4 v8 Z"
        stroke="var(--color-violet)"
        strokeWidth="2"
        fill="var(--color-violet)"
      />
    </>
  );
}

const ART = { vol: TremoloArt, pitch: VibratoArt, filter: WobbleArt, off: TremoloArt } as const;

/** Tremolo, vibrato and wobble: the same LFO pointed at three different knobs. */
export function LfoTargets() {
  const playing = useDemo(TARGETS.map((t) => t.id));
  const still = useReducedMotion();
  return (
    <section
      aria-label="Point the LFO at a knob"
      className="flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">One LFO, three knobs</p>
      <ul
        role="list"
        className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-2 p-0"
      >
        {TARGETS.map((t) => {
          const on = playing === t.id;
          const Art = ART[t.lfo];
          return (
            <li key={t.id} className="flex min-w-0 flex-col gap-2 rounded-[3px] bg-inset p-3">
              <span className="font-mono text-[12px] text-violet">{t.to}</span>
              <span className="font-display text-[20px] leading-none">{t.name}</span>
              <svg
                role="img"
                aria-label={t.label}
                viewBox="0 0 200 120"
                className="h-auto w-full max-w-[280px]"
              >
                <Art moving={on && !still ? lfoHz(t.params.rate) : null} />
              </svg>
              <p className="m-0 text-[14px] text-dim">{t.text}</p>
              <button
                type="button"
                aria-label={`Hear it: ${t.name}`}
                aria-pressed={on}
                className={`${HEAR_BUTTON} mt-auto aria-pressed:bg-amber aria-pressed:text-bg`}
                onClick={() => (on ? stopDemo() : startDemo(t.id, t.params, t.midi, true))}
              >
                Hear it
              </button>
            </li>
          );
        })}
      </ul>
      <p className="m-0 text-[14px] text-dim">
        Each plays a held note for two seconds with the Synths page LFO pointed at that knob. Press
        again to stop.
      </p>
    </section>
  );
}
