/**
 * @file src/components/chords/ScaleChart.tsx
 * @author Asifur Rahman
 * @description The scale chart on the Chords page. Exports `ScaleChart`: every scale in Live from
 * the current root, grouped, each with a play button and a "Use this" button.
 */
'use client';

import { SCALES, SCALE_GROUPS } from '@/theory/scales';
import { ROOT_NAMES, scaleNoteNames } from '@/theory/notes';
import { useTransport } from '@/store/transport';
import { useChords } from '@/store/chords';
import { OptionButton } from '@/components/ui/OptionButton';
import { previewSequence } from '@/audio/engine';
import { SCALE_NOTES, SCALE_NOTES_COPY } from '@/content/chords';

const GROUP_COLORS = ['', '#FFB32C', '#F598B4', '#7EE0B0', '#B79CF5'];
const GROUP_NOTES = [
  'Brightest at the top, darkest at the bottom.',
  'Pentatonics, blues and the two other minors.',
  'Unusual scales that still build seven chords.',
  'For melodies and basslines. No chord row.',
  'Six to ten notes in repeating patterns. For tension and texture.',
];
/** Mode colours dark enough to need white note names (Phrygian, Locrian). */
const LIGHT_TEXT = new Set(['#6F60D6', '#5440B0']);

/** All 35 of Live's scales from the current root, on a 12-semitone grid. */
export function ScaleChart() {
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);

  // A grid, not a flex column, so Reveal fades in each group on its own. As one block the
  // chart is too tall on a phone ever to be 10% in view, and it would stay hidden.
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-10">
      <div className="flex flex-wrap items-center gap-3">
        <span className="label">Start from</span>
        <div className="flex flex-wrap gap-1">
          {ROOT_NAMES.map((n, pc) => (
            <OptionButton
              key={n}
              mono
              on={pc === root}
              label={`Start from ${n}`}
              onClick={() => useTransport.getState().setRoot(pc)}
            >
              {n}
            </OptionButton>
          ))}
        </div>
        <p className="w-full text-[14px] text-dim">
          <span className="mr-2 font-mono text-[11px] tracking-[0.1em] text-amber uppercase">
            {SCALE_NOTES_COPY.kicker}
          </span>
          {SCALE_NOTES_COPY.caveat}
        </p>
      </div>

      {SCALE_GROUPS.map((group, gi) => (
        <div key={group} className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="font-sans text-[20px] font-semibold tracking-normal">{group}</h3>
            <span className="text-[14px] text-dim">{GROUP_NOTES[gi]}</span>
          </div>
          <ul className="overflow-hidden rounded-[4px] border border-line">
            {SCALES.map((s, i) => ({ s, i }))
              .filter(({ s }) => s.group === gi)
              .map(({ s, i }) => {
                const on = i === scaleIndex;
                const note = SCALE_NOTES[s.name];
                const names = scaleNoteNames(root, s.intervals);
                const color = s.color ?? GROUP_COLORS[gi]!;
                const fg = LIGHT_TEXT.has(color) ? '#FFFFFF' : '#1A1A1A';
                const cells: (string | null)[] = Array(12).fill(null);
                s.intervals.forEach((iv, j) => (cells[iv] = names[j]!));
                const count =
                  s.intervals.length === 7 ? '7 notes, chords' : `${s.intervals.length} notes`;
                return (
                  <li
                    key={s.name}
                    className={`flex flex-wrap items-center gap-x-4 gap-y-2.5 border-b border-line px-4 py-2.5 last:border-b-0 ${on ? 'bg-[#303030]' : 'bg-panel'}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-11 w-2.5 shrink-0 rounded-[2px]"
                      style={{ background: color }}
                    />
                    <div className="flex min-w-0 flex-[1_1_210px] flex-col gap-0.5">
                      <span className="font-display text-[19px] leading-tight font-semibold tracking-[-0.01em]">
                        {s.name}{' '}
                        <span className="font-mono text-[12px] font-medium tracking-normal text-dim">
                          {count}
                        </span>
                      </span>
                      <span className="text-[13px] text-dim">{note?.vibe ?? s.vibe}</span>
                      {note?.usefulFor ? (
                        <span className="text-[12px] text-dim">
                          <span className="font-semibold">{SCALE_NOTES_COPY.usefulFor}</span>{' '}
                          {note.usefulFor}
                        </span>
                      ) : null}
                      {note?.family ? (
                        <span className="text-[12px] text-dim italic">{note.family}</span>
                      ) : null}
                    </div>
                    {/* One button for the whole row: a tap anywhere plays the scale. */}
                    <button
                      type="button"
                      aria-label={`Hear ${s.name} from ${names[0]}: ${names.join(' ')}`}
                      title="Hear it"
                      onClick={() =>
                        previewSequence(
                          [...s.intervals, 12].map((iv) => [60 + root + iv]),
                          0.18,
                          0.3,
                        )
                      }
                      className="grid min-w-0 flex-[2_1_420px] grid-cols-12 gap-[3px] rounded-[3px]"
                    >
                      {cells.map((c, j) => (
                        <span
                          key={j}
                          className="grid h-[38px] min-w-0 place-items-center rounded-[3px] border font-mono text-[13px] font-bold"
                          style={{
                            background: c ? color : '#2B2B2B',
                            borderColor: c ? (j === 0 ? '#FFFFFF' : color) : '#2B2B2B',
                            color: fg,
                          }}
                        >
                          {c ?? ''}
                        </span>
                      ))}
                    </button>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`Use ${s.name}`}
                      className="h-11 w-24 shrink-0 rounded-[4px] border text-[14px] font-semibold transition-colors active:scale-[0.97]"
                      style={
                        on
                          ? {
                              background: 'var(--color-amber)',
                              borderColor: 'var(--color-amber)',
                              color: 'var(--color-bg)',
                            }
                          : { borderColor: 'var(--color-faint)' }
                      }
                      onClick={() => {
                        useTransport.getState().setScale(i);
                        useChords.getState().set({ degree: 0 });
                      }}
                    >
                      {on ? 'In use' : 'Use this'}
                    </button>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </div>
  );
}
