/**
 * @file src/components/drums/DrumMixer.tsx
 * @author Asifur Rahman
 * @description The drum mixer under the sequencer: a strip per drum row plus Chords and Main, each
 * with a fader, mute, solo and a level meter. The meters are driven by one rAF loop that writes a
 * CSS variable, never by React state.
 */
'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { MIXER_COPY, MIXER_STRIPS } from '@/content/drums';
import { useDrums, mainGain, stripGain, type StripId } from '@/store/drums';
import { useTransport } from '@/store/transport';
import { meterLevels, meterNow, meterScale } from '@/audio/drumMeters';
import styles from './mixer.module.css';

type Strip = (typeof MIXER_STRIPS)[number];

/** M and S buttons: outlined, amber when muted, blue when soloed. */
function StripButton({
  on,
  color,
  label,
  onClick,
  children,
}: {
  on: boolean;
  color: string;
  label: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className="h-11 min-w-0 flex-1 rounded-[3px] border font-mono text-[14px] font-bold transition-colors active:scale-[0.97]"
      style={{
        borderColor: on ? color : 'var(--color-faint)',
        background: on ? color : 'transparent',
        color: on ? 'var(--color-bg)' : 'var(--color-ink)',
      }}
    >
      {children}
    </button>
  );
}

function MixerStrip({
  strip,
  meterRef,
}: {
  strip: Strip;
  meterRef: (el: HTMLDivElement | null) => void;
}) {
  const { id, name, color } = strip;
  const volume = useDrums((s) => s.volume[id]);
  const muted = useDrums((s) => !!s.mute[id]);
  const soloed = useDrums((s) => (id === 'm' ? false : !!s.solo[id]));
  // Each selector returns a primitive, so a strip re-renders only when its own values change.
  const d = useDrums.getState;
  const value = Math.round(volume * 100);

  return (
    <div
      className={`${styles.strip} flex min-w-[78px] max-w-[170px] flex-[1_0_78px] flex-col overflow-hidden rounded-[4px] border border-line bg-[#2B2B2B]`}
    >
      <span
        className={`${styles.name} truncate px-1 py-1.5 text-[13px] min-[1000px]:px-2 font-bold text-bg`}
        style={{ background: color }}
      >
        {name}
      </span>
      <div className={`${styles.fader} flex h-[168px] justify-center gap-3.5 px-2 pt-3.5 pb-2`}>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          aria-label={`${name} volume`}
          onChange={(e) => d().setVolume(id, Number(e.target.value) / 100)}
          className="fader h-full w-7"
          style={{ '--fader': color } as CSSProperties}
        />
        <div
          aria-hidden="true"
          className={`${styles.meter} flex h-full w-2.5 items-end overflow-hidden rounded-[2px] bg-bg`}
        >
          <div
            ref={meterRef}
            className={`${styles.meterFill} h-full w-full will-change-transform`}
            style={
              {
                '--lvl': meterScale(0),
                background: volume > 0.92 ? 'var(--color-amber)' : 'var(--color-green)',
              } as CSSProperties
            }
          />
        </div>
      </div>
      <span className={`${styles.value} text-center font-mono text-[12px] text-dim`}>{value}</span>
      <div className={`${styles.ms} flex gap-1 p-1.5`}>
        <StripButton
          on={muted}
          color="var(--color-amber)"
          label={`Mute ${name}`}
          onClick={() => d().toggleMute(id)}
        >
          M
        </StripButton>
        {id === 'm' ? null : (
          <StripButton
            on={soloed}
            color="var(--color-blue)"
            label={`Solo ${name}`}
            onClick={() => d().toggleSolo(id)}
          >
            S
          </StripButton>
        )}
      </div>
    </div>
  );
}

/**
 * Nine strips under the sequencer: the seven drum rows, Chords (chord finder
 * previews and the loop's chords) and Main. The meters move with the sound:
 * one rAF loop reads the engine's hit times and writes each level to a ref's --lvl while
 * a beat or loop plays. With reduced motion they stay at rest.
 */
export function DrumMixer() {
  const mode = useTransport((s) => s.mode);
  const playing = mode === 'drums' || mode === 'loop';
  const meters = useRef<Partial<Record<StripId, HTMLDivElement | null>>>({});

  useEffect(() => {
    const rest = () => {
      for (const el of Object.values(meters.current)) {
        el?.style.setProperty('--lvl', String(meterScale(0)));
      }
    };
    if (!playing) return rest();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return rest();
    let raf = 0;
    const frame = () => {
      const now = meterNow();
      if (now !== null) {
        // getState() inside the loop reads the current mix, not the one at the last render.
        const s = useDrums.getState();
        const levels = meterLevels(now, mainGain(s));
        for (const strip of MIXER_STRIPS) {
          const el = meters.current[strip.id];
          // A strip silenced by mute or solo stays at rest; Main follows the loudest strip.
          const live = strip.id === 'm' ? 1 : stripGain(s, strip.id) > 0 ? 1 : 0;
          el?.style.setProperty('--lvl', String(meterScale(levels[strip.id] * live)));
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      rest();
    };
  }, [playing]);

  return (
    <div className="flex flex-col gap-2.5 border-t border-line pt-4">
      <span id="drum-mixer-label" className="label tracking-[0.14em]">
        {MIXER_COPY.label}
      </span>
      {/* Focusable region, so keyboard users can scroll the strips if they overflow. */}
      <div
        role="region"
        aria-labelledby="drum-mixer-label"
        tabIndex={0}
        className="overflow-x-auto rounded-[4px]"
      >
        <div className={`${styles.strips} flex gap-1`}>
          {MIXER_STRIPS.map((strip) => (
            <MixerStrip
              key={strip.id}
              strip={strip}
              meterRef={(el) => {
                meters.current[strip.id] = el;
              }}
            />
          ))}
        </div>
      </div>
      <p className="text-[14px] text-dim">{MIXER_COPY.note}</p>
    </div>
  );
}
