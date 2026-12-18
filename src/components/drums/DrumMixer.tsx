/**
 * @file src/components/drums/DrumMixer.tsx
 * @author Asifur Rahman
 * @description The drum mixer panel: a strip per drum row plus Chords and Main, each with a fader,
 * mute, solo and a level meter. The meters are driven by one rAF loop that writes a CSS variable,
 * never by React state.
 */
'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { Panel } from '@/components/v3';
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
      title={label}
      onClick={onClick}
      className="rounded-[3px] border font-mono text-[11.5px] font-bold transition-colors max-[759px]:text-[14px]"
      style={{
        borderColor: on ? color : 'var(--color-line-strong)',
        background: on ? color : 'var(--color-raised)',
        color: on ? 'var(--color-on-amber, #141416)' : 'var(--color-dim)',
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
    <div className={`${styles.strip} rounded border border-line bg-inset/60`}>
      <span
        className={`${styles.name} flex min-w-0 items-center rounded-l-[3px] px-2 text-[12px] font-semibold whitespace-nowrap text-on-amber`}
        style={{ background: color }}
      >
        <span className="truncate">{name}</span>
      </span>
      <div className={styles.fader}>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          aria-label={`${name} volume`}
          onChange={(e) => d().setVolume(id, Number(e.target.value) / 100)}
          className="knob"
          style={{ '--fader': color } as CSSProperties}
        />
        <div aria-hidden="true" className={`${styles.meter} overflow-hidden rounded-xs bg-well`}>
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
      <span className={`${styles.value} font-mono text-[11.5px] text-dim tabular-nums`}>
        {value}
      </span>
      <div className={styles.ms}>
        <StripButton
          on={muted}
          color="var(--color-amber)"
          label={`Mute ${name}`}
          onClick={() => d().toggleMute(id)}
        >
          M
        </StripButton>
        {id === 'm' ? (
          // Keeps Main's M in line with the others' M.
          <span aria-hidden="true" className="w-6 max-[759px]:w-11" />
        ) : (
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
 * Nine strips: the seven drum rows, Chords (chord finder previews and the loop's chords) and
 * Main. The meters move with the sound: one rAF loop reads the engine's hit times and writes each
 * level to a ref's --lvl while a beat or loop plays. With reduced motion they stay at rest.
 * Not grown, it keeps its own height, but may shrink and scroll on a short screen so the panel
 * under it keeps some room.
 */
export function DrumMixer({ grow = false }: { grow?: boolean }) {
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
    <Panel
      title={MIXER_COPY.label}
      color="var(--color-pink)"
      meta={`${MIXER_STRIPS.length} strips`}
      grow={grow}
    >
      <div className={styles.strips}>
        <div className={styles.list}>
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
      <p className="text-[12.5px] leading-relaxed text-pretty text-dim">{MIXER_COPY.note}</p>
    </Panel>
  );
}
