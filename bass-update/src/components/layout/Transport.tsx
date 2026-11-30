'use client';

import { ROOT_NAMES } from '@/theory/notes';
import { SCALES } from '@/theory/scales';
import { useTransport } from '@/store/transport';
import { togglePlayback } from '@/audio/engine';

const seg = 'flex items-center rounded-[4px] bg-raised overflow-hidden h-11';
const segBtn =
  'h-full w-10 grid place-items-center text-ink hover:bg-step transition-colors font-mono text-[15px]';

/** Live-style transport: play, tempo, tap, key, scale and position. Shared by every page. */
export function Transport() {
  const bpm = useTransport((s) => s.bpm);
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const mode = useTransport((s) => s.mode);
  const step = useTransport((s) => s.step);
  const bar = useTransport((s) => s.bar);
  const t = useTransport.getState;

  const playing = mode === 'drums' || mode === 'loop' || mode === 'bass';
  const pos =
    step < 0 ? '1 . 1 . 1' : `${bar + 1} . ${Math.floor(step / 4) + 1} . ${(step % 4) + 1}`;

  return (
    <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-2 px-5 py-2 min-[821px]:px-0">
      <button
        type="button"
        onClick={() => togglePlayback(mode === 'loop' || mode === 'bass' ? mode : 'drums')}
        aria-pressed={playing}
        className="btn-primary"
      >
        {playing ? 'Stop' : 'Play beat'}
      </button>

      <div className={seg} role="group" aria-label="Tempo">
        <button
          type="button"
          className={segBtn}
          onClick={() => t().nudgeBpm(-1)}
          aria-label="Slower"
        >
          −
        </button>
        <output className="px-3 font-mono text-[14px] text-dim" aria-live="polite">
          BPM <b className="text-ink">{bpm}</b>
        </output>
        <button
          type="button"
          className={segBtn}
          onClick={() => t().nudgeBpm(1)}
          aria-label="Faster"
        >
          +
        </button>
      </div>

      <button
        type="button"
        className="opt opt-ghost h-11 px-4 text-[14px]"
        onClick={() => t().tap()}
      >
        Tap
      </button>

      <div className={seg} role="group" aria-label="Key">
        <button
          type="button"
          className={segBtn}
          onClick={() => t().stepRoot(-1)}
          aria-label="Previous key"
        >
          ‹
        </button>
        <span className="px-3 font-mono text-[14px] text-dim">
          KEY <b className="ml-2 text-amber">{ROOT_NAMES[root]}</b>
        </span>
        <button
          type="button"
          className={segBtn}
          onClick={() => t().stepRoot(1)}
          aria-label="Next key"
        >
          ›
        </button>
      </div>

      <div className={seg} role="group" aria-label="Scale">
        <button
          type="button"
          className={segBtn}
          onClick={() => t().stepScale(-1)}
          aria-label="Previous scale"
        >
          ‹
        </button>
        <span className="flex w-[218px] items-center justify-between px-3 font-mono text-[14px] text-dim">
          SCALE <b className="truncate text-amber">{SCALES[scaleIndex]!.name}</b>
        </span>
        <button
          type="button"
          className={segBtn}
          onClick={() => t().stepScale(1)}
          aria-label="Next scale"
        >
          ›
        </button>
      </div>

      <span className="px-2 font-mono text-[14px] text-dim">
        POS <b className="text-ink">{pos}</b>
      </span>

      <div
        aria-hidden="true"
        className="ml-auto flex h-11 items-end gap-[3px] rounded-[4px] bg-raised px-2.5 py-2"
      >
        {['--color-green', '--color-amber', '--color-blue', '--color-green', '--color-amber'].map(
          (c, i) => (
            <span
              key={i}
              className={`w-[5px] origin-bottom rounded-[1px] ${playing ? 'animate-meter' : ''}`}
              style={{
                height: [12, 22, 16, 9, 18][i],
                background: `var(${c})`,
                animationDelay: `${i * 0.11}s`,
                opacity: playing ? 1 : 0.55,
              }}
            />
          ),
        )}
      </div>
    </div>
  );
}
