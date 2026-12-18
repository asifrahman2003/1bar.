/**
 * @file src/components/mix/Mixer.tsx
 * @author Asifur Rahman
 * @description The working mixer on the Mix page: eight track strips, two returns and the main bus,
 * playing a four-bar demo loop through the mixDemo audio graph. Exports Mixer and MixMoves (the
 * "Try this while it plays" panel).
 *
 * Each strip, slider and status line subscribes to only the store fields it shows, so moving one
 * fader or a new step re-renders that piece and not the whole mixer.
 */
'use client';

import type { CSSProperties } from 'react';
import { Button, Callout, Panel, cx, variantClass } from '@/components/v3';
import { MIX_COPY, MIX_INTRO, MIX_MOVES, MIX_STRIPS, SEND_COLORS, STRIP_KIND } from '@/content/mix';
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
    <label className="flex items-center gap-1 font-mono text-[10.5px] text-faint">
      <span aria-hidden="true">{which}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(v * 100)}
        aria-label={`${name} send to ${which === 'A' ? 'reverb' : 'delay'}`}
        className="knob h-5 min-w-0 flex-1"
        style={{ '--fader': SEND_COLORS[which] } as CSSProperties}
        onChange={(e) => m().setSend(which, i, Number(e.target.value) / 100)}
      />
    </label>
  );
}

// Mute uses the v3 "on" look (amber tint); solo is blue, as in Live.
const STRIP_BTN =
  'h-7 min-w-0 flex-1 rounded border px-0 font-mono text-[12px] font-semibold transition-colors';
const SOLO_ON = 'border-blue/60 bg-blue/15 text-blue';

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
      className={cx(
        styles.strip,
        'flex min-h-0 flex-col overflow-hidden rounded border bg-inset',
        selected ? 'border-amber' : 'border-line',
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`Show the device chain for ${name}`}
        className={`${styles.name} h-7 flex-none truncate px-2 text-left text-[12.5px] max-[1439px]:px-1 max-[1439px]:text-[11.5px] max-[1439px]:tracking-[-0.015em] font-semibold whitespace-nowrap text-bg focus-visible:outline-offset-[-4px] focus-visible:outline-bg`}
        style={{ background: color }}
        onClick={() => m().select(i)}
      >
        {name}
      </button>
      <div className={`${styles.sends} flex h-[52px] flex-none flex-col gap-0.5 px-1.5 pt-1.5`}>
        {isTrack ? (
          <>
            <SendSlider i={i} which="A" name={name} />
            <SendSlider i={i} which="B" name={name} />
          </>
        ) : (
          <p className="text-[11px] leading-[1.3] text-pretty text-faint">{STRIP_KIND[i]}</p>
        )}
      </div>
      <div
        className={`${styles.fader} mx-1.5 flex min-h-[110px] flex-[1_1_0] justify-center gap-2.5 rounded-[3px] border border-line bg-lcd px-1.5 py-2`}
      >
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(vol * 100)}
          aria-label={`${name} volume`}
          className="fader h-full w-[22px]"
          style={{ '--fader': color } as CSSProperties}
          onChange={(e) => m().setVolume(i, Number(e.target.value) / 100)}
        />
        <span
          aria-hidden="true"
          className={`${styles.meter} flex h-full w-1.5 items-end overflow-hidden rounded-[2px] bg-bg`}
        >
          {/* The meter level is a CSS transition on --lvl, not per-frame React state. */}
          <span
            className={`${styles.meterFill} w-full transition-[height,width] duration-[220ms] ease-out motion-reduce:transition-none`}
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
        className={`${styles.value} pt-1 text-center font-mono text-[11.5px] text-dim tabular-nums`}
      >
        {Math.round(vol * 100)}
      </span>
      <div className={`${styles.ms} flex flex-none gap-[3px] p-1.5 pt-1`}>
        <button
          type="button"
          aria-pressed={muted}
          aria-label={`Mute ${name}`}
          className={cx(STRIP_BTN, variantClass('default', muted))}
          onClick={() => m().toggleMute(i)}
        >
          M
        </button>
        {isTrack ? (
          <button
            type="button"
            aria-pressed={soloed}
            aria-label={`Solo ${name}`}
            className={cx(STRIP_BTN, soloed ? SOLO_ON : variantClass('default'))}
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

  return (
    <Panel title="Mixer" color="var(--color-green)" meta={<MixStatus />} grow>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-[1_1_320px] text-[13.5px] leading-relaxed text-pretty text-dim">
          {MIX_INTRO.mixer}
        </p>
        {/* Play is always the right-most control, also when this row wraps under the text. */}
        <div className="ml-auto flex flex-none gap-1.5">
          <Button onClick={() => m().reset()}>{MIX_COPY.reset}</Button>
          <Button
            variant={playing ? 'default' : 'primary'}
            pressed={playing}
            onClick={() => (playing ? stopMixDemo() : startDemo())}
          >
            {playing ? 'Stop' : 'Play the demo loop'}
          </Button>
        </div>
      </div>

      {/* Below the desktop width the strips scroll sideways; on phones they stack as rows. */}
      <div
        role="region"
        aria-label="Mixer strips"
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col overflow-x-auto overflow-y-hidden rounded"
      >
        <div
          className={`${styles.strips} grid min-h-0 min-w-[700px] flex-1 grid-cols-11 grid-rows-[minmax(0,1fr)] gap-1`}
        >
          {MIX_STRIPS.map((s, i) => (
            <Strip key={s.name} i={i} />
          ))}
        </div>
      </div>
    </Panel>
  );
}

/** "Try this while it plays": moves that set the mixer and start the loop, and what to hear. */
export function MixMoves() {
  const move = useMixer((s) => s.move);
  return (
    <Panel title={MIX_COPY.movesTitle} color="var(--color-green)" className="flex-none">
      <div role="group" aria-label={MIX_COPY.movesTitle} className="flex flex-wrap gap-1.5">
        {MIX_MOVES.map((mv, i) => (
          <Button
            key={mv.label}
            size="sm"
            pressed={move === i}
            onClick={() => {
              m().applyMove(i, mv.preset);
              // Read the mode now, not from render, so a quick second click sees the change.
              if (useTransport.getState().mode !== 'mix') startDemo();
            }}
          >
            {mv.label}
          </Button>
        ))}
      </div>
      <div aria-live="polite">
        <Callout label={move < 0 ? MIX_COPY.idleLabel : MIX_COPY.listenLabel}>
          {move < 0 ? MIX_INTRO.tryIdle : MIX_MOVES[move]?.tip}
        </Callout>
      </div>
    </Panel>
  );
}
