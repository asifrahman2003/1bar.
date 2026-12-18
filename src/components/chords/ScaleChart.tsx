/**
 * @file src/components/chords/ScaleChart.tsx
 * @author Asifur Rahman
 * @description The Scales view of the Chords page. `ScaleChart`: every scale in Live from the
 * current root, grouped, each with a play button and a "Use this" button. `ScaleGuide`: the root
 * picker ("Start from"), what the chart shows, and links to each group.
 */
'use client';

import { SCALES, SCALE_GROUPS } from '@/theory/scales';
import { ROOT_NAMES, scaleNoteNames } from '@/theory/notes';
import { useTransport } from '@/store/transport';
import { useChords } from '@/store/chords';
import { Button, Callout, Label, Panel, cx } from '@/components/v3';
import { previewSequence } from '@/audio/engine';
import { CHORDS_GUIDE, CHORDS_SECTIONS, SCALE_NOTES, SCALE_NOTES_COPY } from '@/content/chords';
import { JoinedCells, cellClass } from './KeyPanel';
import { useKey } from './useKey';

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
const groupId = (gi: number) => `scale-group-${gi + 1}`;

/** All 35 of Live's scales from the current root, on a 12-semitone grid. */
export function ScaleChart() {
  const k = useKey();
  const { root, scaleIndex } = k;

  return (
    <Panel
      title={`${CHORDS_SECTIONS.scales.title} ${k.names[0]}`}
      color="var(--color-yellow)"
      meta={k.title}
      grow
      bodyClassName="!gap-5 [&>*]:flex-none"
    >
      {SCALE_GROUPS.map((group, gi) => (
        <section
          key={group}
          id={groupId(gi)}
          aria-labelledby={`${groupId(gi)}-title`}
          className="flex scroll-mt-2 flex-col gap-2"
        >
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h3 id={`${groupId(gi)}-title`} className="text-[15px] font-semibold text-ink">
              {group}
            </h3>
            <span className="text-[13px] text-pretty text-faint">{GROUP_NOTES[gi]}</span>
          </div>
          <ul className="overflow-hidden rounded border border-line">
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
                    className={cx(
                      'flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-3 py-2 last:border-b-0',
                      on ? 'bg-inset' : 'bg-panel',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-10 w-1.5 flex-none rounded-[2px]"
                      style={{ background: color }}
                    />
                    <div className="flex min-w-0 flex-[1_1_200px] flex-col gap-0.5">
                      <span className="flex flex-wrap items-baseline gap-x-2 text-[14.5px] leading-tight font-semibold text-ink">
                        <span className="whitespace-nowrap">{s.name}</span>
                        <span className="font-mono text-[11px] font-medium whitespace-nowrap text-faint">
                          {count}
                        </span>
                      </span>
                      <span className="text-[12.5px] text-pretty text-dim">
                        {note?.vibe ?? s.vibe}
                      </span>
                      {note?.usefulFor ? (
                        <span className="text-[12px] text-pretty text-dim">
                          <span className="font-semibold">{SCALE_NOTES_COPY.usefulFor}</span>{' '}
                          {note.usefulFor}
                        </span>
                      ) : null}
                      {note?.family ? (
                        <span className="text-[12px] text-pretty text-faint italic">
                          {note.family}
                        </span>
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
                      className="grid min-w-0 flex-[2_1_360px] grid-cols-12 gap-[3px] rounded-[3px]"
                    >
                      {cells.map((c, j) => (
                        <span
                          key={j}
                          className="grid h-9 min-w-0 place-items-center rounded-[3px] border font-mono text-[12.5px] font-semibold whitespace-nowrap"
                          style={{
                            background: c ? color : 'var(--color-raised)',
                            borderColor: c ? (j === 0 ? '#FFFFFF' : color) : 'var(--color-raised)',
                            color: fg,
                          }}
                        >
                          {c ?? ''}
                        </span>
                      ))}
                    </button>
                    <Button
                      pressed={on}
                      aria-label={`Use ${s.name}`}
                      className="w-[84px] flex-none max-[759px]:h-10"
                      onClick={() => {
                        useTransport.getState().setScale(i);
                        useChords.getState().set({ degree: 0 });
                      }}
                    >
                      {on ? CHORDS_GUIDE.scalesInUse : 'Use this'}
                    </Button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </Panel>
  );
}

/** The guide beside the chart: the root, what the chart shows, and a jump to each group. */
export function ScaleGuide() {
  const root = useTransport((s) => s.root);

  return (
    <Panel
      title={CHORDS_GUIDE.startFrom}
      color="var(--color-yellow)"
      grow
      bodyClassName="[&>*]:flex-none"
    >
      <JoinedCells label={CHORDS_GUIDE.startFrom} wide={4} narrow={6}>
        {ROOT_NAMES.map((n, pc) => (
          <button
            key={n}
            type="button"
            aria-pressed={pc === root}
            aria-label={`Start from ${n}`}
            onClick={() => useTransport.getState().setRoot(pc)}
            className={cx(cellClass(pc === root), 'font-mono')}
          >
            {n}
          </button>
        ))}
      </JoinedCells>
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
        {CHORDS_SECTIONS.scales.intro}
      </p>
      <nav aria-label="Scale groups" className="flex flex-col">
        <Label className="mb-1">Groups</Label>
        {SCALE_GROUPS.map((group, gi) => (
          <a
            key={group}
            href={`#${groupId(gi)}`}
            className="flex flex-col gap-0.5 border-t border-line py-2 text-[13.5px] hover:text-ink"
          >
            <span className="font-semibold text-ink">{group}</span>
            <span className="text-[12.5px] text-pretty text-faint">{GROUP_NOTES[gi]}</span>
          </a>
        ))}
      </nav>
      <Callout label={SCALE_NOTES_COPY.kicker}>{SCALE_NOTES_COPY.caveat}</Callout>
    </Panel>
  );
}
