/**
 * @file src/components/shell/ControlBar.tsx
 * @author Asifur Rahman
 * @description The app's top bar, modelled on Live's control bar: the wordmark, play and stop,
 * tempo and Tap, key and scale (dropdowns with ‹ › steppers), the song position, search and the
 * MIDI instrument menu. Everything reads and writes the shared transport store, so every page
 * stays in the same key and tempo. Exports ControlBar.
 *
 * It publishes its own height as the `--header-h` CSS variable, which sticky panels and anchor
 * offsets use instead of a guessed number.
 */
'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useTransport } from '@/store/transport';
import { SCALES, SCALE_GROUPS } from '@/theory/scales';
import { ROOT_NAMES } from '@/theory/notes';
import { startPlayback } from '@/audio/engine';
import { stopAllPlayback } from '@/audio/exclusive';
import { Lcd } from '@/components/v3/Lcd';
import { PlayGlyph, StopGlyph } from '@/components/v3/Icon';
import { cx } from '@/components/v3/cx';
import { SelectChevron } from '@/components/ui/SelectChevron';
import { SearchTrigger } from '@/components/search/SearchTrigger';
import { InstrumentMenu } from '@/components/layout/InstrumentMenu';
import { Wordmark } from '@/components/layout/Wordmark';

const Divider = () => (
  <span aria-hidden="true" className="mx-1 h-6 w-px flex-none bg-line-strong max-[759px]:hidden" />
);

/**
 * The key and scale steppers, matching Lcd's (Tempo's): a faint well on hover, a firmer one while
 * pressed. The press itself (inner shadow, the glyph dipping 1px) is `.v3-lcd > button` in
 * src/styles/v3.css, shared with every display field.
 */
const arrow =
  'h-full w-[22px] flex-none text-[14px] text-faint hover:bg-raised/60 hover:text-ink active:bg-raised focus-visible:outline-offset-[-2px]';

/**
 * A display field whose value is a dropdown, with ‹ › steppers either side: the key and the
 * scale. The select is as wide as the chosen value (`field-sizing: content`) where the browser
 * supports it, so "A" does not sit in a box sized for "Harmonic Minor".
 */
function LcdSelect({
  label,
  prevLabel,
  nextLabel,
  onStep,
  children,
}: {
  label: string;
  prevLabel: string;
  nextLabel: string;
  onStep: (dir: 1 | -1) => void;
  /** The <select>, labelled `label`. */
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="v3-lcd flex-none">
      <button
        type="button"
        aria-label={prevLabel}
        title={prevLabel}
        onClick={() => onStep(-1)}
        className={arrow}
      >
        <span aria-hidden="true" className="v3-arrow-l">
          ‹
        </span>
      </button>
      <span className="relative flex flex-col justify-center px-0.5">
        <span className="v3-lcd-label" aria-hidden="true">
          {label}
        </span>
        {children}
        <SelectChevron className="right-0 bottom-0.5 top-auto translate-y-0 text-faint" />
      </span>
      <button
        type="button"
        aria-label={nextLabel}
        title={nextLabel}
        onClick={() => onStep(1)}
        className={arrow}
      >
        <span aria-hidden="true" className="v3-arrow-r">
          ›
        </span>
      </button>
    </div>
  );
}

const selectClass =
  'v3-lcd-value cursor-pointer appearance-none bg-transparent pr-4 text-amber-text [field-sizing:content] focus-visible:outline-offset-1';

export function ControlBar() {
  const ref = useRef<HTMLElement>(null);
  // One primitive per selector, so the bar only re-renders when a shown value changes.
  const bpm = useTransport((s) => s.bpm);
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const mode = useTransport((s) => s.mode);
  const step = useTransport((s) => s.step);
  const bar = useTransport((s) => s.bar);
  // Actions are read at click time, so the buttons do not subscribe to the store.
  const t = useTransport.getState;

  const playing = mode === 'drums' || mode === 'loop' || mode === 'bass';
  const position =
    step < 0 ? '1. 1. 1' : `${bar + 1}. ${Math.floor(step / 4) + 1}. ${(step % 4) + 1}`;

  // The exact height, not offsetHeight: that rounds to whole pixels.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      document.documentElement.style.setProperty(
        '--header-h',
        `${el.getBoundingClientRect().height}px`,
      );
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header
      ref={ref}
      className="v3-bar flex items-center gap-2 overflow-x-auto overflow-y-hidden border-b border-line bg-side pl-4 [scrollbar-width:none]"
    >
      {/*
        As wide as the sidebar under it, less the bar's padding and gap, so Play lines up with the
        page's left edge. No version badge here: the studio shows the version in the sidebar foot.
      */}
      <Wordmark
        badge={false}
        className="w-[calc(var(--side-w)-1.5rem)] max-[1179px]:w-auto max-[1179px]:pr-2"
      />

      <div className="flex flex-none gap-1">
        {/* Plays the engine's current part, or the beat when nothing plays (as Live's Play). */}
        <button
          type="button"
          aria-label={playing ? 'Playing' : 'Play beat'}
          title={playing ? 'Playing' : 'Play beat'}
          aria-pressed={playing}
          onClick={() => startPlayback(mode === 'loop' || mode === 'bass' ? mode : 'drums')}
          className="v3-btn grid h-9 w-9 place-items-center rounded-[4px] border border-amber bg-amber text-on-amber"
        >
          <PlayGlyph />
        </button>
        {/* Stops whatever plays, on any page: the engine, the Mix demo or a page's own player. */}
        <button
          type="button"
          aria-label="Stop playback"
          title="Stop"
          onClick={stopAllPlayback}
          className="v3-btn grid h-9 w-9 place-items-center rounded-[4px] border border-line-strong bg-raised text-ink hover:border-faint/60"
        >
          <StopGlyph />
        </button>
      </div>
      <Divider />
      <Lcd
        label="Tempo"
        value={bpm.toFixed(2)}
        minWidth={56}
        onPrev={() => t().nudgeBpm(-1)}
        onNext={() => t().nudgeBpm(1)}
        prevLabel="Slower"
        nextLabel="Faster"
        live
      />
      <button
        type="button"
        onClick={() => t().tap()}
        className="v3-btn h-9 flex-none rounded-[4px] border border-line-strong bg-raised px-3 text-[13px] font-medium text-ink hover:border-faint/60"
      >
        Tap
      </button>
      <Lcd label="Sig" value="4 / 4" className="max-[1179px]:hidden" />
      <Divider />
      <LcdSelect
        label="Key"
        prevLabel="Previous key"
        nextLabel="Next key"
        onStep={(d) => t().stepRoot(d)}
      >
        <select
          aria-label="Key"
          value={root}
          onChange={(e) => t().setRoot(Number(e.target.value))}
          className={cx(selectClass, 'min-w-[28px]')}
        >
          {ROOT_NAMES.map((n, i) => (
            <option key={n} value={i} className="bg-panel text-ink">
              {n}
            </option>
          ))}
        </select>
      </LcdSelect>
      <LcdSelect
        label="Scale"
        prevLabel="Previous scale"
        nextLabel="Next scale"
        onStep={(d) => t().stepScale(d)}
      >
        <select
          aria-label="Scale"
          value={scaleIndex}
          onChange={(e) => t().setScale(Number(e.target.value))}
          className={cx(selectClass, 'min-w-[84px]')}
        >
          {SCALE_GROUPS.map((group, g) => (
            <optgroup key={group} label={group} className="bg-panel text-dim">
              {SCALES.map((sc, i) =>
                sc.group === g ? (
                  <option key={sc.name} value={i} className="bg-panel text-ink">
                    {sc.name}
                  </option>
                ) : null,
              )}
            </optgroup>
          ))}
        </select>
      </LcdSelect>
      <Divider />
      <Lcd label="Position" value={position} minWidth={74} className="max-[1179px]:hidden" />
      <span
        aria-hidden="true"
        className="flex h-9 flex-none items-center gap-0.5 rounded-[4px] border border-line bg-lcd px-2 max-[1179px]:hidden"
      >
        {[10, 14, 18, 12, 8].map((h, i) => (
          <span
            key={i}
            className={cx(
              'w-[3px] origin-bottom rounded-[1px] bg-green',
              playing ? 'animate-meter' : 'opacity-30',
            )}
            style={{ height: h, animationDelay: `${i * 0.11}s` }}
          />
        ))}
      </span>

      <span className="flex-1" />
      {/*
        Search and MIDI stay pinned at the right edge. On phones the rest of the bar scrolls
        sideways under them, so these two are always in reach.
      */}
      <div className="sticky right-0 flex flex-none items-center gap-2 bg-side py-2 pr-4 pl-2 max-[759px]:shadow-[-10px_0_10px_-6px_var(--color-side)]">
        <SearchTrigger variant="bar" />
        <InstrumentMenu />
      </div>
    </header>
  );
}
