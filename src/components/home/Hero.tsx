/**
 * @file src/components/home/Hero.tsx
 * @author Asifur Rahman
 * @description The landing hero on the home page: a DAW-style grid, drifting waves, a slow amber
 * playhead, the headline, the calls to action and the playable pads. The motion is CSS only.
 */
'use client';

import Link from 'next/link';
import { togglePlayback } from '@/audio/engine';
import { HERO } from '@/content/home';
import { useTransport } from '@/store/transport';
import { HeroPads } from './HeroPads';

/** The three background waves: an SVG path each, drifting at its own speed via CSS animation. */
const WAVES = [
  {
    top: '6%',
    h: '34%',
    color: 'var(--color-amber)',
    width: 2,
    d: 'M0 100 Q100 30 200 100 T400 100 T600 100 T800 100 T1000 100 T1200 100 T1400 100 T1600 100 T1800 100 T2000 100 T2200 100 T2400 100',
    anim: { animationDuration: '26s' },
  },
  {
    top: '52%',
    h: '44%',
    color: 'var(--color-blue)',
    width: 2,
    d: 'M0 100 Q150 10 300 100 T600 100 T900 100 T1200 100 T1500 100 T1800 100 T2100 100 T2400 100',
    anim: { animationDuration: '40s', animationDirection: 'reverse' },
  },
  {
    top: '66%',
    h: '28%',
    color: 'var(--color-pink)',
    width: 1.5,
    d: 'M0 100 Q60 60 120 100 T240 100 T360 100 T480 100 T600 100 T720 100 T840 100 T960 100 T1080 100 T1200 100 T1320 100 T1440 100 T1560 100 T1680 100 T1800 100 T1920 100 T2040 100 T2160 100 T2280 100 T2400 100',
    anim: { animationDuration: '60s' },
  },
] as const;

/** Landing hero: DAW grid, drifting waves, a slow amber playhead and the playable pads. */
export function Hero() {
  // A boolean selector, so the hero re-renders on play and stop, not on every step.
  const playing = useTransport((s) => s.mode === 'drums');

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden rounded-[6px] border border-line bg-[#202020]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '120px 100%, 30px 100%',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-55"
        style={{ maskImage: 'linear-gradient(90deg, rgba(0,0,0,0.25) 0%, #000 70%)' }}
      >
        {WAVES.map((w) => (
          <svg
            key={w.top}
            viewBox="0 0 2400 200"
            preserveAspectRatio="none"
            className="absolute left-0 w-[200%] animate-drift"
            style={{ top: w.top, height: w.h, ...w.anim }}
          >
            <path
              d={w.d}
              fill="none"
              stroke={w.color}
              strokeWidth={w.width}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-[2px] animate-sweep bg-amber opacity-50"
        style={{ boxShadow: '0 0 18px 3px rgba(255,179,44,0.35)', animationDuration: '18s' }}
      />

      <div className="relative flex flex-wrap items-center gap-12 p-[clamp(24px,5vw,64px)]">
        <div className="@container flex min-w-0 flex-[1_1_440px] flex-col gap-[22px]">
          {/* Solid background, so the playhead passes behind the tag. One line even on phones. */}
          <span className="flex items-center gap-2 self-start rounded-[3px] border border-faint bg-[#202020] px-2.5 py-1.5 font-mono text-[11px] tracking-[0.04em] whitespace-nowrap text-ink animate-rise min-[420px]:text-[12px] min-[420px]:tracking-[0.08em]">
            <span aria-hidden="true" className="home-blink size-2 rounded-full bg-[#FF5A4C]" />
            {HERO.kicker}
          </span>
          {/* "finish a track." is about 6.3em wide, so 15cqi keeps it on one line in this column. */}
          <h1
            id="hero-title"
            className="text-[clamp(42px,min(6.4vw,15cqi),88px)] font-semibold leading-[1.02] tracking-[-0.035em]"
          >
            <span className="block animate-rise">{HERO.headline[0]}</span>
            <span className="block animate-rise" style={{ animationDelay: '0.15s' }}>
              {HERO.headline[1]}
            </span>
            <span className="block animate-rise" style={{ animationDelay: '0.3s' }}>
              <span className="home-wipe mt-[0.1em] inline-block rounded-[4px] px-[0.16em] pb-[0.06em] pt-[0.02em] text-bg">
                {HERO.headline[2]}
              </span>
            </span>
          </h1>
          <p
            className="max-w-[46ch] text-pretty text-[18px] text-[#C8C8C8] animate-rise"
            style={{ animationDelay: '0.3s' }}
          >
            {HERO.intro}
          </p>
          <div className="flex flex-wrap gap-2 animate-rise" style={{ animationDelay: '0.3s' }}>
            <Link href={HERO.primary.href} className="btn-primary h-12 px-5">
              {HERO.primary.label}
            </Link>
            <button
              type="button"
              aria-pressed={playing}
              onClick={() => togglePlayback('drums')}
              className="inline-flex h-12 items-center gap-2.5 rounded-[4px] border border-ink bg-[rgba(26,26,26,0.6)] px-[18px] text-[15px] font-semibold text-ink transition-transform active:scale-[0.97]"
            >
              <svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14">
                {playing ? (
                  <path d="M0 1h12v12H0z" fill="currentColor" />
                ) : (
                  <path d="M0 0l12 7-12 7z" fill="currentColor" />
                )}
              </svg>
              <span>{playing ? HERO.stopLabel : HERO.playLabel}</span>
            </button>
          </div>
        </div>

        <HeroPads />
      </div>
    </section>
  );
}
