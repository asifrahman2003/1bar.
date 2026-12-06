/**
 * @file src/components/notes/TensionDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for "Tension, drops and space": the layers across a breakdown, build and
 * drop, the snare roll that doubles, the beat of silence before the drop, and a bar with rests in
 * it.
 *
 * Each one is an example, not a rule; the captions say so. Lanes and grids are HTML so their text
 * stays at the site's sizes.
 */

import { rollHits } from '@/theory/studyGuides';
import { BAR_RULER, Caption, Figure, Name, Pane, SMALL, Tiny } from './figureKit';

/* ------------------------------------------------------------------ breakdown, build, gap, drop */

/*
 * One column per bar: 4 of breakdown, 8 of build, 4 of drop. The last bar of the build is split
 * into its first three beats and its last beat, the gap, so the gap is drawn to scale.
 */
const BREAK_BARS = 4;
const BUILD_BARS = 8;
const DROP_BARS = 4;
const GAP_COL = BREAK_BARS + BUILD_BARS;
const MAP_COLS = GAP_COL + 1 + DROP_BARS;
const MAP_TEMPLATE = `52px  repeat(${GAP_COL - 1}, minmax(0, 1fr)) minmax(0, 0.75fr) minmax(0, 0.25fr) repeat(${DROP_BARS}, minmax(0, 1fr))`;

const inBreak = (c: number) => c < BREAK_BARS;
const inBuild = (c: number) => c >= BREAK_BARS && c < GAP_COL;
const inDrop = (c: number) => c > GAP_COL;
/** How far through the build a column is, 0…1. */
const buildProgress = (c: number) => (c - BREAK_BARS) / (BUILD_BARS - 1);

const MAP_LANES: readonly {
  name: string;
  color: string;
  on: (c: number) => boolean;
  /** Lanes that grow through the build are drawn fainter at its start. */
  grows?: boolean;
}[] = [
  { name: 'Hook', color: 'var(--color-pink)', on: (c) => inBreak(c) || inDrop(c) },
  { name: 'Chords', color: 'var(--color-yellow)', on: (c) => c !== GAP_COL },
  { name: 'Riser', color: 'var(--color-violet)', on: inBuild, grows: true },
  { name: 'Roll', color: 'var(--color-blue)', on: inBuild, grows: true },
  {
    name: 'Kick',
    color: 'var(--color-amber)',
    // Out for the last two bars of the build.
    on: (c) => (inBuild(c) && c < GAP_COL - 2) || inDrop(c),
  },
  { name: 'Bass', color: 'var(--color-orange)', on: inDrop },
];

/** Energy per column, 0–100: low in the breakdown, climbing in the build, nothing in the gap. */
const MAP_ENERGY = [30, 28, 30, 34, 40, 46, 52, 58, 66, 74, 82, 90, 0, 100, 100, 100, 100] as const;

const MAP_SECTIONS = [
  { label: 'Breakdown', short: 'Break', span: BREAK_BARS, color: 'var(--color-violet)' },
  { label: 'Build · 8 bars', short: '', span: BUILD_BARS + 1, color: 'var(--color-blue)' },
  { label: 'Drop', short: '', span: DROP_BARS, color: 'var(--color-amber)' },
] as const;

/** The layers that leave and return across a breakdown, an 8-bar build, the gap and the drop. */
export function BuildMapDiagram() {
  const cols = Array.from({ length: MAP_COLS }, (_, c) => c);
  return (
    <Figure
      title="Tension and release · what leaves, what returns"
      layout="one"
      label="Sixteen bars as lanes: four bars of breakdown, eight bars of build and four bars of drop. In the breakdown only the hook and the chords play, and the energy is low. In the build the hook stops, a riser and a snare roll come in and grow, and the kick plays for six bars and then drops out for the last two. The bass stays out the whole time. The energy climbs bar by bar. The last beat of the build is a gap: every lane is empty and the energy falls to nothing. On the first beat of the drop the kick, bass, chords and hook all come back together, the riser and roll are gone, and the energy is at its highest."
    >
      <div className="flex flex-col gap-1 rounded-[3px] bg-well p-3">
        <div className="grid gap-x-[2px]" style={{ gridTemplateColumns: MAP_TEMPLATE }}>
          <span />
          {MAP_SECTIONS.map((s) => (
            <Tiny
              key={s.label}
              className="truncate uppercase"
              style={{ gridColumn: `span ${s.span}`, color: s.color }}
            >
              {s.short ? (
                <>
                  <span className="@lg:hidden">{s.short}</span>
                  <span className="hidden @lg:inline">{s.label}</span>
                </>
              ) : (
                s.label
              )}
            </Tiny>
          ))}
        </div>
        {MAP_LANES.map((lane) => (
          <div
            key={lane.name}
            className="grid items-center gap-x-[2px]"
            style={{ gridTemplateColumns: MAP_TEMPLATE }}
          >
            <span className="text-[12px] font-semibold" style={{ color: lane.color }}>
              {lane.name}
            </span>
            {cols.map((c) => (
              <span
                key={c}
                className="h-5 rounded-[2px]"
                style={{
                  background: lane.on(c)
                    ? lane.color
                    : c === GAP_COL
                      ? 'transparent'
                      : 'var(--color-raised)',
                  opacity: lane.on(c) && lane.grows ? 0.35 + 0.65 * buildProgress(c) : 1,
                }}
              />
            ))}
          </div>
        ))}
        <div
          className="mt-1 grid items-end gap-x-[2px] border-t border-line pt-2"
          style={{ gridTemplateColumns: MAP_TEMPLATE }}
        >
          <span className="self-center text-[12px] font-semibold text-green">Energy</span>
          {cols.map((c) => (
            <span key={c} className="flex h-10 items-end">
              <span
                className="w-full rounded-[2px] bg-green"
                style={{ height: `${MAP_ENERGY[c] ?? 0}%` }}
              />
            </span>
          ))}
        </div>
        <div className="grid gap-x-[2px]" style={{ gridTemplateColumns: MAP_TEMPLATE }}>
          <Tiny
            className="text-right whitespace-nowrap"
            style={{ gridColumn: `1 / span ${GAP_COL + 2}`, color: 'var(--color-amber)' }}
          >
            the gap: 1 beat of nothing ↑
          </Tiny>
        </div>
      </div>
      <Caption>
        <Name>Take away, wind up, stop, give it all back.</Name> One column is one bar. The low end
        leaves before the drop, so its return is the release. This is one common layout, not the
        only one.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ the snare roll */

const ROLL = [
  { perBar: 4, value: '1/4' },
  { perBar: 8, value: '1/8' },
  { perBar: 16, value: '1/16' },
  { perBar: 32, value: '1/32' },
] as const;
const ROLL_HITS = rollHits(ROLL.map((r) => r.perBar));

/** Four bars of snare hits that double each bar and get louder, ending on the drop. */
export function SnareRollDiagram() {
  const x0 = 8;
  const barW = 54;
  const base = 62;
  const end = x0 + ROLL.length * barW;
  return (
    <Figure
      title="Snare roll · twice as fast each bar"
      layout="one"
      label={`The last four bars of a build, with a snare roll. ${ROLL.map((r, i) => `Bar ${i + 1} has ${r.perBar} hits, ${r.value} notes`).join('. ')}. That is ${ROLL_HITS.length} hits in all. The hits also get louder from the first to the last, so the roll grows as well as speeds up. It stops on the bar line, where the drop starts.`}
    >
      <Pane
        viewBox="0 0 260 82"
        max="max-w-[460px]"
        caption={
          <>
            <Name>Double the speed each bar and raise the velocity as you go.</Name> Taller lines
            are louder hits. Over eight bars, hold each speed for two bars. The roll ends on the bar
            line: nothing rings over the drop.
          </>
        }
      >
        <rect x={x0} y={18} width={end - x0} height={base - 18} fill="var(--color-well)" />
        {ROLL.map((r, i) => (
          <g key={r.value}>
            <path
              d={`M${x0 + i * barW} 14 V${base + 4}`}
              stroke="var(--color-line)"
              strokeWidth="1"
            />
            <text x={x0 + i * barW + 2} y={11} fill="var(--color-dim)" {...SMALL}>
              bar {i + 1}
            </text>
            <text
              x={x0 + i * barW + barW / 2}
              y={base + 16}
              textAnchor="middle"
              fill="var(--color-blue)"
              {...SMALL}
            >
              {r.value}
            </text>
          </g>
        ))}
        {ROLL_HITS.map((pos) => {
          // Velocity climbs across the roll.
          const h = 12 + 28 * (pos / ROLL.length);
          return (
            <rect
              key={pos}
              x={x0 + pos * barW + 0.4}
              y={base - h}
              width={0.9}
              height={h}
              fill="var(--color-blue)"
            />
          );
        })}
        <rect x={end} y={14} width={252 - end} height={base - 10} fill="var(--color-amber)" />
        <text
          x={(end + 252) / 2}
          y={base + 16}
          textAnchor="middle"
          fill="var(--color-amber)"
          {...SMALL}
        >
          drop
        </text>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ the gap */

/* The last bar of the build as 16 steps, then the first beat of the drop. */
const GAP_FROM = 12;
const DROP_FROM = 16;
const GAP_COLS = 20;
const before = (s: number) => s < GAP_FROM;
const GAP_LANES: readonly {
  name: string;
  color: string;
  on: (s: number) => boolean;
  grows?: boolean;
}[] = [
  { name: 'Riser', color: 'var(--color-violet)', on: before, grows: true },
  { name: 'Roll', color: 'var(--color-blue)', on: before },
  { name: 'Chords', color: 'var(--color-yellow)', on: (s) => before(s) || s >= DROP_FROM },
  { name: 'Crash', color: 'var(--color-green)', on: (s) => s === DROP_FROM },
  { name: 'Kick', color: 'var(--color-amber)', on: (s) => s === DROP_FROM },
  { name: 'Bass', color: 'var(--color-orange)', on: (s) => s >= DROP_FROM },
];
const GAP_RULER = ['8', '8.2', '8.3', '8.4', 'Drop'] as const;
const GAP_GRID = 'grid grid-cols-[52px_repeat(20,minmax(0,1fr))] items-center gap-x-[2px]';

/** The last bar of a build: three beats of noise, one beat of silence, then the drop. */
export function GapDiagram() {
  return (
    <Figure
      title="The gap · one beat of silence"
      layout="one"
      label="The last bar of an eight-bar build, bar 8, as sixteen steps, followed by the first beat of the drop. For the first three beats the riser, the snare roll and the chords play. The kick and bass are out. On beat 4, position 8.4, everything stops: four empty steps in every lane. On the next downbeat the drop starts: kick, bass, chords and a crash together."
    >
      <div className="flex flex-col gap-1 rounded-[3px] bg-well p-3">
        <div className={GAP_GRID}>
          <span />
          {GAP_RULER.map((b, i) => (
            <Tiny
              key={b}
              className="col-span-4 uppercase"
              style={i >= 3 ? { color: 'var(--color-amber)' } : undefined}
            >
              {b}
            </Tiny>
          ))}
        </div>
        {GAP_LANES.map((lane) => (
          <div key={lane.name} className={GAP_GRID}>
            <span className="text-[12px] font-semibold" style={{ color: lane.color }}>
              {lane.name}
            </span>
            {Array.from({ length: GAP_COLS }, (_, s) => {
              const gap = s >= GAP_FROM && s < DROP_FROM;
              return (
                <span
                  key={s}
                  className="h-5 rounded-[2px]"
                  style={{
                    background: lane.on(s)
                      ? lane.color
                      : gap
                        ? 'transparent'
                        : 'var(--color-raised)',
                    border: gap ? '1px dashed var(--color-amber)' : undefined,
                    opacity: lane.on(s) && lane.grows ? 0.4 + 0.6 * (s / (GAP_FROM - 1)) : 1,
                  }}
                />
              );
            })}
          </div>
        ))}
        <div className={GAP_GRID}>
          <Tiny
            className="col-span-4 col-start-14 text-center"
            style={{ color: 'var(--color-amber)' }}
          >
            silence
          </Tiny>
        </div>
      </div>
      <Caption>
        <Name>Stop everything on beat 4.</Name> Cut the riser, the roll and the reverb tails dead,
        or leave one word or one hit alone in the gap. A full bar of silence works too; it is a
        bigger statement.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ space in a bar */

const SPACE_ROWS = [
  { name: 'Lead', color: 'var(--color-pink)' },
  { name: 'Chords', color: 'var(--color-yellow)' },
  { name: 'Bass', color: 'var(--color-orange)' },
  { name: 'Kick', color: 'var(--color-amber)' },
] as const;
type SpaceRow = (typeof SPACE_ROWS)[number]['name'];

const every = Array.from({ length: 16 }, (_, i) => i);
const KICK = [0, 4, 8, 12];
/** Every part plays all the time. */
const CROWDED: Record<SpaceRow, readonly number[]> = {
  Lead: every,
  Chords: every,
  Bass: every,
  Kick: KICK,
};
/** The chords speak, the lead answers, the bass plays between the kicks, and beat 4 thins out. */
const SPACED: Record<SpaceRow, readonly number[]> = {
  Lead: [8, 9, 10, 11, 12, 13],
  Chords: [0, 1, 2, 3, 4, 5],
  Bass: [2, 3, 6, 7, 10, 11],
  Kick: KICK,
};

function SpaceGrid({
  title,
  steps,
}: {
  title: string;
  steps: Record<SpaceRow, readonly number[]>;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-[3px] bg-well p-3">
      <Tiny className="mb-1 uppercase">{title}</Tiny>
      <div className="grid grid-cols-[52px_repeat(16,minmax(0,1fr))] items-center gap-x-[2px] gap-y-1">
        <span />
        {BAR_RULER.map((b) => (
          <Tiny key={b} className="col-span-4">
            {b}
          </Tiny>
        ))}
        {SPACE_ROWS.map((row) => (
          <div key={row.name} className="contents">
            <span className="text-[12px] font-semibold" style={{ color: row.color }}>
              {row.name}
            </span>
            {every.map((i) => (
              <span
                key={i}
                className="h-5 rounded-[2px]"
                style={{
                  background: steps[row.name].includes(i) ? row.color : 'var(--color-raised)',
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The same four parts in one bar: every step filled, then with rests so each part has room. */
export function SpaceDiagram() {
  return (
    <Figure
      title="Space · leave some steps empty"
      label="One bar of sixteen steps, twice, with a lead, chords, a bass and a kick on every beat. In the first bar the lead, chords and bass play on all sixteen steps: nothing stands out. In the second bar the chords play only in the first six steps, the lead answers in steps 9 to 14, and the bass plays in the gaps after the first three kicks. Steps 15 and 16 are empty in every lane, so the next bar has room to land."
    >
      <div className="flex min-w-0 flex-col gap-2">
        <SpaceGrid title="Every step filled" steps={CROWDED} />
        <Caption>
          <Name>No room.</Name> Three parts talk at once, all the time. It sounds full for two bars
          and flat after eight.
        </Caption>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <SpaceGrid title="With rests" steps={SPACED} />
        <Caption>
          <Name>Each part gets a turn.</Name> The chords speak, the lead answers, the bass sits
          between the kicks, and the end of the bar is left open.
        </Caption>
      </div>
    </Figure>
  );
}
