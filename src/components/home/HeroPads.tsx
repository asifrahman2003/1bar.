/**
 * @file src/components/home/HeroPads.tsx
 * @author Asifur Rahman
 * @description The tilted Pads device in the home hero: sixteen one-shot pads that follow the site
 * key and light up with the drum machine while the beat plays.
 */
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { buildPads, PAD_ROW_COLORS, playPad } from '@/audio/homePads';
import { useKey } from '@/components/chords/useKey';
import { useDrums } from '@/store/drums';
import { useTransport } from '@/store/transport';
import { loopIndex } from '@/theory/grid';

/**
 * The tilted "Pads" device in the hero: sixteen one-shot pads that follow the
 * site key. While the beat plays, the drum pads light with the drum machine.
 */
export function HeroPads() {
  const k = useKey();
  const pads = useMemo(
    () => buildPads(k.root, k.scale.intervals, k.names, k.chords),
    [k.root, k.scale.intervals, k.names, k.chords],
  );
  const playing = useTransport((s) => s.mode === 'drums');
  // -1 while the drums are stopped, so the pads do not re-render as other players step.
  const step = useTransport((s) => (s.mode === 'drums' ? s.step : -1));
  const hits = useDrums((s) => s.hits);
  const bars = useDrums((s) => s.bars);
  const bar = useTransport((s) => s.bar);

  const [hit, setHit] = useState(-1);
  // A tapped pad flashes for 150 ms; the timer is cleared on unmount.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const press = (i: number) => {
    const pad = pads[i];
    if (!pad) return;
    playPad(pad);
    setHit(i);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setHit(-1), 150);
  };

  return (
    <div
      className="home-tilt min-w-0 max-w-[520px] flex-[1_1_360px] overflow-hidden rounded-[8px] border border-[#555] bg-panel shadow-[0_30px_60px_rgba(0,0,0,0.55)]"
      role="group"
      aria-label={`Pads in ${k.title}`}
    >
      <div className="flex items-center gap-2 bg-ink px-3 py-2 text-[13px] font-bold text-bg">
        <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-bg" />
        <span>Pads</span>
        <span className="ml-auto font-mono text-[11px] font-medium">TAP TO PLAY · {k.title}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 p-3.5">
        {pads.map((p, i) => {
          const lit =
            i === hit ||
            (p.lightsWith !== undefined &&
              step >= 0 &&
              hits[p.lightsWith][loopIndex(bar, step, bars)]);
          return (
            <button
              key={i}
              type="button"
              aria-label={`Play ${p.label}`}
              // Sound on pointer down, like a real pad; keyboard presses arrive as clicks with detail 0.
              onPointerDown={(e) => {
                if (e.button === 0) press(i);
              }}
              onClick={(e) => {
                if (e.detail === 0) press(i);
              }}
              className="home-pad flex aspect-square min-h-14 min-w-0 items-end justify-start overflow-hidden rounded-[6px] p-2 text-left font-mono text-[12px] font-bold leading-tight text-bg"
              style={{
                background: lit ? '#FFFFFF' : PAD_ROW_COLORS[p.row],
                // Negative delays stagger the idle shimmer diagonally.
                // It pauses while the beat plays.
                animationDelay: `-${((i % 4) + Math.floor(i / 4)) * 0.3}s`,
                animationPlayState: playing ? 'paused' : 'running',
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
