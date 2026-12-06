/**
 * @file src/components/mix/Mixer.tsx
 * @author Asifur Rahman
 * @description The working mixer on the Mix page: eight track strips, two returns and the main bus,
 * playing a four-bar demo loop through the mixDemo audio graph. Exports Mixer.
 *
 * Each strip, slider and status line subscribes to only the store fields it shows, so moving one
 * fader or a new step re-renders that piece and not the whole mixer.
 */
'use client';

import type { CSSProperties } from 'react';
import { Panel } from '@/components/ui/Panel';
import { MIX_INTRO, MIX_MOVES, MIX_STRIPS, SEND_COLORS, STRIP_KIND } from '@/content/mix';
import { TRACK_COUNT, useMixer } from '@/store/mixer';
import { useTransport } from '@/store/transport';
import { MIX_DEMO_INFO, startMixDemo, stopMixDemo, stripHot } from '@/audio/mixDemo';
import { stopPlayback } from '@/audio/engine';
import styles from './mix.module.css';

// Handlers read mixer actions at click time, so controls do not subscribe to the whole store.
const m = useMixer.getState;

/** Starts the demo loop; stopPlayback is passed in to stop any other player first. */
function startDemo() {
  startMixDemo(stopPlayback);
}

/** "Demo loop · A minor · 124 BPM · Bar 2 of 4". Re-renders on each step, on its own. */
function MixStatus() {
  const step = useMixer((s) => s.step);
  const pos = step < 0 ? 'Stopped' : `Bar ${Math.floor(step / 16) + 1} of ${MIX_DEMO_INFO.bars}`;
  return (
    <>
      Demo loop · {MIX_DEMO_INFO.key} · {MIX_DEMO_INFO.bpm} BPM · {pos}
    </>
  );
}

/** A send knob to the reverb (A) or delay (B) return, for track strip `i`. */
function SendSlider({ i, which, name }: { i: number; which: 'A' | 'B'; name: string }) {
  const v = useMixer((s) => (which === 'A' ? s.sendA[i] : s.sendB[i]) ?? 0);
  return (
    <label className="flex items-center gap-1.5 font-mono text-[11px] text-dim">
      <span aria-hidden="true">{which}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(v * 100)}
        aria-label={`${name} send to ${which === 'A' ? 'reverb' : 'delay'}`}
        className="knob h-6 min-w-0 flex-1"
        style={{ '--fader': SEND_COLORS[which] } as CSSProperties}
        onChange={(e) => m().setSend(which, i, Number(e.target.value) / 100)}
      />
    </label>
  );
}

const STRIP_BTN = 'opt opt-key opt-ghost h-9 min-w-0 flex-1 px-0';

/** One channel strip: name, sends, fader with meter, value, mute and solo. */
function Strip({ i }: { i: number }) {
  const { name, color } = MIX_STRIPS[i]!;
  const isTrack = i < TRACK_COUNT;
  // Every selector returns a primitive, so a strip re-renders only when its own values change.
  const vol = useMixer((s) => s.volume[i] ?? 0);
  const muted = useMixer((s) => !!s.mute[i]);
  const soloed = useMixer((s) => !!s.solo[i]);
  const hot = useMixer((s) => stripHot(i, s));
  const selected = useMixer((s) => s.selected === i);

  return (
    <div
      className={`${styles.strip} flex flex-col overflow-hidden rounded-[4px] border-2 bg-[#2b2b2b] ${
        selected ? 'border-white' : 'border-line'
      }`}
    >
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`Show the device chain for ${name}`}
        className={`${styles.name} h-[34px] truncate px-2 text-left text-[13px] font-bold text-bg focus-visible:outline-bg focus-visible:outline-offset-[-4px]`}
        style={{ background: color }}
        onClick={() => m().select(i)}
      >
        {name}
      </button>
      <div className={`${styles.sends} flex h-16 flex-col gap-1 px-2 pt-2`}>
        {isTrack ? (
          <>
            <SendSlider i={i} which="A" name={name} />
            <SendSlider i={i} which="B" name={name} />
          </>
        ) : (
          <p className="font-mono text-[11px] leading-[1.4] text-dim">{STRIP_KIND[i]}</p>
        )}
      </div>
      <div className={`${styles.fader} flex h-[150px] justify-center gap-3 px-2 pb-2 pt-1.5`}>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(vol * 100)}
          aria-label={`${name} volume`}
          className="fader h-full w-[26px]"
          style={{ '--fader': color } as CSSProperties}
          onChange={(e) => m().setVolume(i, Number(e.target.value) / 100)}
        />
        <span
          aria-hidden="true"
          className={`${styles.meter} flex h-full w-2 items-end overflow-hidden rounded-[2px] bg-bg`}
        >
          {/* The meter level is a CSS transition on --lvl, not per-frame React state. */}
          <span
            className={`${styles.meterFill} w-full transition-[height,width] duration-[220ms] ease-out`}
            style={
              {
                '--lvl': hot ? `${Math.round(18 + 82 * vol)}%` : '3%',
                background: vol > 0.92 ? 'var(--color-amber)' : 'var(--color-green)',
              } as CSSProperties
            }
          />
        </span>
      </div>
      <span
        aria-hidden="true"
        className={`${styles.value} text-center font-mono text-[12px] text-dim`}
      >
        {Math.round(vol * 100)}
      </span>
      <div className={`${styles.ms} flex gap-[3px] p-1.5`}>
        <button
          type="button"
          aria-pressed={muted}
          aria-label={`Mute ${name}`}
          className={STRIP_BTN}
          onClick={() => m().toggleMute(i)}
        >
          M
        </button>
        {isTrack ? (
          <button
            type="button"
            aria-pressed={soloed}
            aria-label={`Solo ${name}`}
            className={STRIP_BTN}
            style={{ '--on': 'var(--color-blue)' } as CSSProperties}
            onClick={() => m().toggleSolo(i)}
          >
            S
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** A working mixer: eight strips, two returns and the main bus, playing a four-bar loop. */
export function Mixer() {
  const playing = useTransport((s) => s.mode === 'mix');
  const move = useMixer((s) => s.move);

  return (
    <Panel
      title="Mixer"
      color="var(--color-green)"
      meta={<MixStatus />}
      bodyClassName="flex flex-col gap-4 p-4 min-[821px]:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-[1_1_360px] text-[15px] text-dim">{MIX_INTRO.mixer}</p>
        {/* Play is always the right-most control, also when this row wraps under the text. */}
        <div className="ml-auto flex flex-wrap justify-end gap-1.5">
          <button
            type="button"
            className="opt opt-ghost h-11 px-3.5 text-[14px] font-semibold"
            onClick={() => m().reset()}
          >
            Reset
          </button>
          <button
            type="button"
            aria-pressed={playing}
            className={`btn-primary border border-amber ${playing ? 'bg-transparent text-amber' : ''}`}
            onClick={() => (playing ? stopMixDemo() : startDemo())}
          >
            {playing ? 'Stop' : 'Play the demo loop'}
          </button>
        </div>
      </div>

      {/* Between 821px and 1100px the strips scroll sideways; on phones they stack as rows. */}
      <div
        role="region"
        aria-label="Mixer strips"
        tabIndex={0}
        className="overflow-x-auto rounded-[4px]"
      >
        <div className={`${styles.strips} grid min-w-[1100px] grid-cols-11 gap-1`}>
          {MIX_STRIPS.map((s, i) => (
            <Strip key={s.name} i={i} />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="label font-normal">Try this while it plays</h3>
        <div className="flex flex-wrap gap-1">
          {MIX_MOVES.map((mv, i) => (
            <button
              key={mv.label}
              type="button"
              className="opt opt-ghost font-semibold"
              onClick={() => {
                m().applyMove(i, mv.preset);
                // Read the mode now, not from render, so a quick second click sees the change.
                if (useTransport.getState().mode !== 'mix') startDemo();
              }}
            >
              {mv.label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-[15px]">
          <span className="hl">{move < 0 ? MIX_INTRO.tryIdle : MIX_MOVES[move]?.tip}</span>
        </p>
      </div>
    </Panel>
  );
}
