/**
 * @file src/components/landing/ExplodedSynth.tsx
 * @author Asifur Rahman
 * @description The landing hero's synth: a 70s-style mono synth, exploded into five layers.
 * It starts assembled, comes apart when the page opens, and scroll puts it back together. Its
 * 37 keys play through `playVintageNote`, and the voice board's signal path lights while a note
 * sounds. An original drawing: no real product's layout, name or logo. Exports ExplodedSynth.
 */
'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactElement,
} from 'react';
import { playVintageNote } from '@/audio/vintageVoice';
import { HERO_SYNTH } from '@/content/landing';
import { ROOT_NAMES, midiLabel, pc } from '@/theory/notes';
import s from './ExplodedSynth.module.css';

const LAYERS = ['lid', 'ctrl', 'voice', 'keys', 'chassis'] as const;
type LayerId = (typeof LAYERS)[number];

/** Per cent of the depth taken by the front panel at the back. */
const LID_DEPTH = 44;

const POTS = [
  [30, 40],
  [62, 40],
  [94, 40],
  [140, 40],
  [172, 40],
  [222, 34],
  [262, 40],
  [294, 40],
  [340, 40],
  [372, 40],
  [404, 40],
] as const;
const CAPS = [
  [20, 14],
  [34, 14],
  [200, 96],
  [214, 96],
  [380, 12],
  [394, 12],
  [420, 96],
] as const;
/** The voice board's chips. `sig` ones are on the signal path and light while a note plays. */
const CHIPS = [
  { label: 'VCO 1', x: 30, y: 32, w: 58, h: 28, sig: true },
  { label: 'VCO 2', x: 30, y: 70, w: 58, h: 26, sig: true },
  { label: 'MIXER', x: 120, y: 34, w: 76, h: 32, sig: true },
  { label: 'VCF · LADDER', x: 236, y: 30, w: 76, h: 40, sig: true },
  { label: 'VCA', x: 352, y: 34, w: 76, h: 32, sig: true },
  { label: 'ENV × 2', x: 240, y: 90, w: 68, h: 22, sig: false },
  { label: 'LFO', x: 140, y: 86, w: 48, h: 22, sig: false },
] as const;
const TRACES = [
  'M88 46 H 120',
  'M88 82 H 104 V 54 H 120',
  'M196 50 H 236',
  'M312 50 H 352',
  'M274 98 V 70',
  'M428 50 H 456',
];

/** A key's name in Live's numbering (MIDI 60 = C3). No key to spell against, so Live's flats. */
const noteName = (midi: number) => midiLabel(midi, ROOT_NAMES[pc(midi)]!);

// 37 keys, C1 to C4 in Live's numbering (MIDI 36 to 72).
const WHITE_STEPS = [0, 2, 4, 5, 7, 9, 11];
/** [semitone, white keys before it] for the five black keys of an octave. */
const BLACK_STEPS = [
  [1, 1],
  [3, 2],
  [6, 4],
  [8, 5],
  [10, 6],
] as const;
const WHITES: number[] = [];
const BLACKS: { midi: number; left: string }[] = [];
[36, 48, 60].forEach((base, oct) => {
  WHITE_STEPS.forEach((st) => WHITES.push(base + st));
  BLACK_STEPS.forEach(([st, before]) =>
    BLACKS.push({ midi: base + st, left: `${(((oct * 7 + before) / 22) * 100).toFixed(3)}%` }),
  );
});
WHITES.push(72);

/** Pixels of page scroll over which the synth goes back together. */
const SCROLL_RANGE = 320;
/** Delay before the synth comes apart on load, and how long the intro lasts (1.1s + stagger). */
const INTRO_DELAY = 350;
const INTRO_MS = 1500;
/** Below this much room to scroll, the page counts as not scrollable and the synth stays apart. */
const MIN_ROOM = 40;
/** How long a played key stays lit. */
const LIT_MS = 420;

type Phase = 'waiting' | 'intro' | 'scroll';

const smoothstep = (p: number) => p * p * (3 - 2 * p);
/** The middle layer (the voice board): the stack opens and closes around it. */
const MIDDLE = (LAYERS.length - 1) / 2;
/**
 * Each layer's depth, by how far apart they are (0 together, 1 apart). Measured from the middle
 * layer, so the top layers rise as the bottom ones fall: the synth stays centred in its frame
 * whether it is open or closed, instead of collapsing towards one end.
 */
const depth = (i: number, apart: number) => -(i - MIDDLE) * (7 + 78 * apart);
const layerTransform = (i: number, apart: number) => `translateZ(${depth(i, apart).toFixed(1)}px)`;

export function ExplodedSynth() {
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const [down, setDown] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  // The layers move by writing transforms straight to the DOM, once per frame at most: no React
  // state per frame. The phase only changes twice, so it lives in a ref beside them.
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let phase: Phase = reduce ? 'scroll' : 'waiting';
    let raf = 0;

    const apply = () => {
      raf = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const p = room > MIN_ROOM ? Math.min(1, Math.max(0, window.scrollY / SCROLL_RANGE)) : 0;
      const apart = phase === 'waiting' ? 0 : 1 - smoothstep(p);
      if (stage.current) stage.current.dataset.phase = phase;
      layers.current.forEach((el, i) => {
        if (el) el.style.transform = layerTransform(i, apart);
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const setPhase = (next: Phase) => {
      phase = next;
      schedule();
    };

    const waits = reduce
      ? []
      : [
          window.setTimeout(() => setPhase('intro'), INTRO_DELAY),
          window.setTimeout(() => setPhase('scroll'), INTRO_DELAY + INTRO_MS),
        ];
    apply();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      waits.forEach(clearTimeout);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const play = (midi: number) => {
    playVintageNote(midi);
    setDown(midi);
    timers.current.push(window.setTimeout(() => setDown((d) => (d === midi ? null : d)), LIT_MS));
  };
  const keyProps = (midi: number) => ({
    type: 'button' as const,
    'aria-label': HERO_SYNTH.key(noteName(midi)),
    // A pointer plays on the way down, like a key; its click that follows has a detail of 1 or
    // more and is skipped. Enter, Space and a screen reader's activate arrive as a click with 0.
    onPointerDown: () => play(midi),
    onClick: (e: MouseEvent) => {
      if (e.detail === 0) play(midi);
    },
  });

  const live = down !== null;

  const parts: Record<LayerId, ReactElement> = {
    lid: (
      <div
        role="img"
        aria-label={HERO_SYNTH.drawing}
        className={s.part}
        style={{
          left: 0,
          right: 0,
          top: 0,
          height: `${LID_DEPTH}%`,
          borderRadius: 5,
          overflow: 'hidden',
        }}
      >
        <div className={s.panel}>
          {HERO_SYNTH.panel.map((sec) => (
            <span key={sec.title} className={s.section}>
              <span className={s.lg} style={{ color: '#ededef' }}>
                {sec.title}
              </span>
              <span className={s.controls}>
                {sec.controls.map((c) => (
                  <span key={c.label} className={s.control}>
                    <span
                      className={`${s.knob} ${'big' in c && c.big ? s.big : ''}`}
                      style={{ '--r': `${c.r}deg` } as CSSProperties}
                    />
                    <span className={s.lg} style={{ color: '#ededef' }}>
                      {c.label}
                    </span>
                  </span>
                ))}
              </span>
            </span>
          ))}
        </div>
      </div>
    ),
    ctrl: (
      <div
        className={`${s.part} ${s.pcb}`}
        style={{ left: 6, right: 6, top: '2%', height: `${LID_DEPTH - 4}%` }}
        aria-hidden="true"
      >
        {POTS.map(([x, y]) => (
          <span key={x} className={s.pot} style={{ left: x, top: y }} />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={s.led} style={{ left: 36 + i * 44 }} />
        ))}
        <span className={s.ribbon} />
        <span className={s.boardLabel}>{HERO_SYNTH.controlBoard}</span>
      </div>
    ),
    voice: (
      <div
        className={`${s.part} ${s.pcb} ${live ? s.live : ''}`}
        style={{ left: 6, right: 6, top: '4%', height: '48%' }}
        aria-hidden="true"
      >
        {CAPS.map(([x, y]) => (
          <span key={`${x}-${y}`} className={s.cap} style={{ left: x, top: y }} />
        ))}
        <svg
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          viewBox="0 0 468 120"
          preserveAspectRatio="none"
          fill="none"
          strokeWidth={1.6}
        >
          {TRACES.map((d) => (
            <path key={d} className={s.trace} d={d} />
          ))}
        </svg>
        {CHIPS.map((c) => (
          <span
            key={c.label}
            className={`${s.ic} ${c.sig ? s.sig : ''}`}
            style={{ left: c.x, top: c.y, width: c.w, height: c.h }}
          >
            {c.label}
          </span>
        ))}
        <span className={s.boardLabel} style={{ bottom: 5 }}>
          {HERO_SYNTH.voiceBoard}
        </span>
      </div>
    ),
    keys: (
      <div
        className={`${s.part} ${s.keybed}`}
        style={{ left: 0, right: 0, top: `${LID_DEPTH + 2}%`, bottom: 0 }}
      >
        <span className={s.wheels} aria-hidden="true">
          <span className={s.wheel} />
          <span className={s.wheel} />
        </span>
        <span className={s.keys} role="group" aria-label={HERO_SYNTH.keys}>
          {WHITES.map((m) => (
            <button key={m} {...keyProps(m)} className={`${s.white} ${down === m ? s.on : ''}`}>
              {/* Only the Cs are named on the keys, as on a real keybed. */}
              <span aria-hidden="true">{m % 12 === 0 ? noteName(m) : ''}</span>
            </button>
          ))}
          {BLACKS.map((b) => (
            <button
              key={b.midi}
              {...keyProps(b.midi)}
              className={`${s.black} ${down === b.midi ? s.on : ''}`}
              style={{ left: b.left }}
            />
          ))}
        </span>
      </div>
    ),
    chassis: (
      <div className={`${s.part} ${s.chassis}`} aria-hidden="true">
        <span className={s.cheek} style={{ left: -16, borderRadius: '4px 0 0 4px' }} />
        <span
          className={s.cheek}
          style={{ right: -16, borderRadius: '0 4px 4px 0', transform: 'scaleX(-1)' }}
        />
        <span className={s.jacks}>
          {HERO_SYNTH.jacks.map((j) => (
            <span key={j} className={s.control}>
              <span className={s.jack} />
              <span className={s.lg} style={{ color: '#8a8d92', fontSize: 5.5 }}>
                {j}
              </span>
            </span>
          ))}
        </span>
        <span className={s.psu}>{HERO_SYNTH.psu}</span>
        <span className={s.vents}>
          <span />
          <span />
          <span />
          <span />
        </span>
      </div>
    ),
  };

  return (
    <div ref={stage} className={s.stage} data-phase="waiting">
      <div className={s.stack}>
        {LAYERS.map((id, i) => (
          // The voice board stays put; the layers above it rise and the ones below drop as it opens.
          <div
            key={id}
            ref={(el) => {
              layers.current[i] = el;
            }}
            className={s.layer}
            style={{ transform: layerTransform(i, 0), '--i': i } as CSSProperties}
          >
            {parts[id]}
          </div>
        ))}
      </div>
    </div>
  );
}
