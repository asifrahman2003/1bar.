/**
 * @file src/components/notes/TrackDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for the "Make a track" notes: the first beat, the house chord stack, the
 * bassline, Simpler's modes, the arrangement, the vocal chain, the mix moves, and saving and stems.
 *
 * Each one draws what its note says; where a drawing has to pick an example (a rhythm, which layers
 * play in a section), its caption says it is one way of doing it.
 */

import type { ReactNode } from 'react';
import {
  BAR_RULER,
  Caption,
  FONT,
  Figure,
  Name,
  Pane,
  SMALL,
  Tiny,
  logHz,
  plot,
  sampleBars,
} from './figureKit';

/* ------------------------------------------------------------------ the first beat */

const BEAT_ROWS = [
  { name: 'Open hat', color: 'var(--color-green)', steps: [14] },
  { name: 'Closed hat', color: 'var(--color-blue)', steps: [0, 2, 4, 6, 8, 10, 12] },
  { name: 'Snare', color: 'var(--color-pink)', steps: [4, 12] },
  { name: 'Kick', color: 'var(--color-amber)', steps: [0, 4, 8, 12] },
] as const;

/** The beat the note builds, on one bar of sixteen steps. */
export function BeatGridDiagram() {
  return (
    <Figure
      title="The pattern · one bar, 16 steps"
      layout="one"
      label="One bar of sixteen steps. The kick is on every beat: steps 1, 5, 9 and 13. The snare is on beats 2 and 4: steps 5 and 13. Closed hats are on every eighth note, and the last one, on step 15, is swapped for an open hat."
    >
      {/* Square steps, like Live's step sequencer: the grid stops growing, not the steps. */}
      <div className="grid w-full max-w-[680px] grid-cols-[auto_repeat(16,minmax(0,1fr))] items-center gap-[3px]">
        <span />
        {BAR_RULER.map((b) => (
          <Tiny key={b} className="col-span-4">
            {b}
          </Tiny>
        ))}
        {BEAT_ROWS.map((row) => (
          <div key={row.name} className="contents">
            <span
              className="pr-2 text-[12px] font-semibold whitespace-nowrap"
              style={{ color: row.color }}
            >
              {row.name}
            </span>
            {Array.from({ length: 16 }, (_, i) => (
              <span
                key={i}
                className="aspect-square rounded-[2px]"
                style={{
                  background: (row.steps as readonly number[]).includes(i)
                    ? row.color
                    : i % 4 === 0
                      ? 'var(--color-step)'
                      : 'var(--color-raised)',
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <Caption>
        <Name>Kick</Name> on every beat, <Name>snare</Name> on beats 2 and 4,{' '}
        <Name>closed hats</Name> on every 8th note, and the last hat swapped for an{' '}
        <Name>open</Name> one. You can load this beat as House on the Drums page.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ house chords */

/** Semitones above the low root, top row first: high root, 5th, 3rd, root. */
const STACK = [
  { semi: 12, text: 'C4 · high root' },
  { semi: 7, text: 'G3 · 5th' },
  { semi: 4, text: 'E3 · 3rd' },
  { semi: 0, text: 'C3 · root' },
] as const;
const BLACK_KEYS = [1, 3, 6, 8, 10];
const STABS = [2, 6, 10, 14];

/** The four-note stack on a piano roll, and the same chord held and chopped on the 1/16 grid. */
export function HouseStackDiagram() {
  const top = 12;
  const rowH = 8;
  const rowY = (semi: number) => top + (12 - semi) * rowH;
  // The grid of the second pane: 16 steps from x = 44.
  const gx = 56;
  const step = 12.25;
  const lane = (y: number, name: string, starts: readonly number[], length: number) => (
    <g>
      <text x={4} y={y + 20} fill="var(--color-dim)" {...SMALL}>
        {name}
      </text>
      <rect x={gx} y={y} width={16 * step} height={32} rx="2" fill="var(--color-well)" />
      {[4, 8, 12].map((s) => (
        <path
          key={s}
          d={`M${gx + s * step} ${y} V${y + 32}`}
          stroke="var(--color-line)"
          strokeWidth="1"
        />
      ))}
      {starts.map((s) =>
        [0, 1, 2, 3].map((row) => (
          <rect
            key={`${s}-${row}`}
            x={gx + s * step + 1}
            y={y + 1.5 + row * 7.5}
            width={length * step - 2}
            height={6}
            rx="1"
            fill="var(--color-amber)"
          />
        )),
      )}
    </g>
  );
  return (
    <Figure
      title="The four-note house stack"
      label="A piano roll with a C major chord as four notes: the root C3 at the bottom, the third E3 and the fifth G3 above it, and the root again an octave up at C4. Beside it, one bar on the 1/16 grid twice: first with the chord held for the whole bar, then with the same chord chopped into four short stabs on the off-beats."
    >
      <Pane
        viewBox="0 0 260 128"
        caption={
          <>
            <Name>Root, 3rd, 5th, high root.</Name> The same root an octave up gives the chord more
            weight. Octaves are numbered as in Live.
          </>
        }
      >
        {Array.from({ length: 13 }, (_, semi) => {
          const black = BLACK_KEYS.includes(semi % 12);
          return (
            <g key={semi}>
              <rect
                x={10}
                y={rowY(semi)}
                width={24}
                height={rowH - 0.75}
                fill={black ? 'var(--color-well)' : 'var(--color-ink)'}
              />
              <rect
                x={38}
                y={rowY(semi)}
                width={112}
                height={rowH - 0.75}
                fill={black ? 'var(--color-well)' : 'var(--color-inset)'}
              />
            </g>
          );
        })}
        {STACK.map((n) => (
          <g key={n.semi}>
            <rect
              x={42}
              y={rowY(n.semi)}
              width={104}
              height={rowH - 0.75}
              rx="1.5"
              fill="var(--color-amber)"
            />
            <text x={157} y={rowY(n.semi) + 7} fill="var(--color-ink)" {...SMALL}>
              {n.text}
            </text>
          </g>
        ))}
      </Pane>
      <Pane
        viewBox="0 0 260 128"
        caption={
          <>
            <Name>Held or chopped.</Name> One long chord sits still. Short stabs on the 1/16 grid,
            here on the off-beats, bounce with the hats.
          </>
        }
      >
        <g fill="var(--color-dim)" {...SMALL}>
          {BAR_RULER.map((b, i) => (
            <text key={b} x={gx + i * 4 * step} y={10}>
              {b}
            </text>
          ))}
        </g>
        {lane(16, 'held', [0], 16)}
        {lane(72, 'chopped', STABS, 1)}
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ bassline */

const BASS_RHYTHM = [0, 3, 6, 8, 11, 14];

/** The bass on the root of each chord, and velocity accents on the beats. */
export function BassDiagram() {
  const gx = 50;
  const barW = 100;
  const step = barW / 16;
  return (
    <Figure
      title="Bassline · follow the chords, accent the beats"
      label="Two bars. The chords are F major 7 in bar 1 and C major 7 in bar 2. Under them, the bass plays the same rhythm in both bars: on F in bar 1 and on C in bar 2. Beside it, eight bass notes with a velocity lane: the notes on the beats have tall velocity lines and the notes between them are shorter, so the beats are accented."
    >
      <Pane
        viewBox="0 0 260 120"
        caption={
          <>
            <Name>Play the bottom note of the chord.</Name> Find a rhythm you like on one note, then
            move it to the root of each chord. This rhythm is one example.
          </>
        }
      >
        <g fill="var(--color-dim)" {...SMALL}>
          <text x={4} y={25}>
            chords
          </text>
          <text x={4} y={76}>
            bass
          </text>
        </g>
        {['Fmaj7', 'Cmaj7'].map((name, bar) => (
          <g key={name}>
            <rect
              x={gx + bar * (barW + 4)}
              y={10}
              width={barW}
              height={22}
              rx="2"
              fill="var(--color-violet)"
            />
            <text
              x={gx + bar * (barW + 4) + 7}
              y={25}
              fill="var(--color-bg)"
              {...FONT}
              fontWeight="700"
            >
              {name}
            </text>
            <rect
              x={gx + bar * (barW + 4)}
              y={44}
              width={barW}
              height={60}
              rx="2"
              fill="var(--color-well)"
            />
            {BASS_RHYTHM.map((s) => (
              <rect
                key={s}
                x={gx + bar * (barW + 4) + s * step + 0.75}
                y={bar === 0 ? 56 : 80}
                width={2 * step - 1.5}
                height={10}
                rx="1.5"
                fill="var(--color-orange)"
              />
            ))}
            <text
              x={gx + bar * (barW + 4) + 4}
              y={bar === 0 ? 52 : 100}
              fill="var(--color-orange)"
              {...SMALL}
              fontWeight="700"
            >
              {bar === 0 ? 'F' : 'C'}
            </text>
          </g>
        ))}
      </Pane>
      <Pane
        viewBox="0 0 260 120"
        caption={
          <>
            <Name>Velocity.</Name> Higher hits the note harder. Keep the notes on the beats strong
            and the ones between them a little softer.
          </>
        }
      >
        <g fill="var(--color-dim)" {...SMALL}>
          <text x={4} y={22}>
            notes
          </text>
          <text x={4} y={72}>
            velocity
          </text>
        </g>
        <path d="M62 100 H252" stroke="var(--color-line)" strokeWidth="1.5" />
        {Array.from({ length: 8 }, (_, i) => {
          const onBeat = i % 2 === 0;
          const x = 62 + i * 23.75;
          const top = 100 - (onBeat ? 56 : 34);
          const color = onBeat ? 'var(--color-amber)' : 'var(--color-orange)';
          return (
            <g key={i}>
              <rect x={x} y={12} width={20} height={12} rx="1.5" fill="var(--color-orange)" />
              <path d={`M${x + 2} 100 V${top}`} stroke={color} strokeWidth="2" />
              <circle cx={x + 2} cy={top} r={3.5} fill={color} />
              {onBeat ? (
                <text x={x} y={114} fill="var(--color-dim)" {...SMALL}>
                  {BAR_RULER[i / 2]}
                </text>
              ) : null}
            </g>
          );
        })}
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ Simpler's modes */

const SLICE_HITS = [0, 0.25, 0.5, 0.75];
const SAMPLE = sampleBars(48, SLICE_HITS, 0.07);

function SampleWave({ slices = false }: { slices?: boolean }) {
  return (
    <>
      <rect x={10} y={8} width={180} height={46} rx="2" fill="var(--color-well)" />
      {SAMPLE.map((level, i) => (
        <path
          key={i}
          d={`M${12.5 + i * 3.7} ${31 - level * 20} V${31 + level * 20}`}
          stroke="var(--color-blue)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      {slices
        ? SLICE_HITS.map((h) => (
            <path
              key={h}
              d={`M${10.75 + h * 177.6} 8 V54`}
              stroke="var(--color-amber)"
              strokeWidth="1.5"
            />
          ))
        : null}
    </>
  );
}

/** Ten white keys with their black keys; `pressed` are white-key indexes. */
function MiniKeys({ pressed }: { pressed: readonly number[] }) {
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <rect
          key={i}
          x={10 + i * 18}
          y={66}
          width={18}
          height={38}
          rx="1.5"
          fill={pressed.includes(i) ? 'var(--color-amber)' : 'var(--color-ink)'}
          stroke="var(--color-bg)"
          strokeWidth="1.5"
        />
      ))}
      {[0, 1, 3, 4, 5, 7, 8].map((i) => (
        <rect
          key={i}
          x={22.5 + i * 18}
          y={66}
          width={11}
          height={22}
          rx="1.5"
          fill="var(--color-well)"
        />
      ))}
    </>
  );
}

/** Classic, 1-Shot and Slice, each on the same sample. */
export function SimplerModesDiagram() {
  return (
    <Figure
      title="Simpler · three modes, one sample"
      layout="three"
      label="The same sample in Simpler's three modes. Classic maps the sample across the keyboard, so pressing three keys plays it as a chord. 1-Shot plays the sample through once from start to end, one note at a time. Slice cuts the sample into pieces, here one per beat, and puts each piece on its own pad."
    >
      <Pane
        viewBox="0 0 200 112"
        caption={
          <>
            <Name>Classic.</Name> The sample is mapped across the keys, so you can play chords.
          </>
        }
      >
        <SampleWave />
        <MiniKeys pressed={[2, 4, 6]} />
      </Pane>
      <Pane
        viewBox="0 0 200 112"
        caption={
          <>
            <Name>1-Shot.</Name> One key plays it through once, one note at a time.
          </>
        }
      >
        <SampleWave />
        <path
          d="M10 60 H186 M180 56.5 L187 60 L180 63.5"
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <MiniKeys pressed={[4]} />
      </Pane>
      <Pane
        viewBox="0 0 200 112"
        caption={
          <>
            <Name>Slice.</Name> It cuts the sample up, one piece per pad. Cut by beat, not by
            transient, for a loop.
          </>
        }
      >
        <SampleWave slices />
        {SLICE_HITS.map((h, i) => (
          <g key={h}>
            <rect
              x={11.5 + h * 177.6}
              y={66}
              width={41.5}
              height={38}
              rx="2"
              fill="var(--color-raised)"
              stroke="var(--color-line)"
            />
            <text
              x={32 + h * 177.6}
              y={90}
              textAnchor="middle"
              fill="var(--color-ink)"
              {...FONT}
              fontWeight="700"
            >
              {i + 1}
            </text>
          </g>
        ))}
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ arrangement */

const SECTIONS = [
  { name: 'Intro', bars: 4 },
  { name: 'Verse 1', bars: 8 },
  { name: 'Chorus', bars: 8 },
  { name: 'Verse 2', bars: 8 },
  { name: 'Chorus 2', bars: 16 },
  { name: 'Breakdown', bars: 8 },
  { name: 'Last chorus', bars: 8 },
  { name: 'Outro', bars: 4 },
] as const;
const SONG_BARS = SECTIONS.reduce((n, s) => n + s.bars, 0);

/** Which bars each layer plays in: [first bar, bar after the last], counted from 0. */
const LAYERS: readonly {
  name: string;
  color: string;
  on: readonly (readonly [number, number])[];
}[] = [
  {
    name: 'Melody',
    color: 'var(--color-lime)',
    on: [
      [0, 4],
      [12, 20],
      [28, 44],
      [52, 64],
    ],
  },
  {
    name: 'Chords',
    color: 'var(--color-violet)',
    on: [[4, 64]],
  },
  {
    name: 'Percussion',
    color: 'var(--color-blue)',
    // It drops out for the last bar before each chorus: the transition.
    on: [
      [4, 11],
      [12, 20],
      [20, 27],
      [28, 44],
      [52, 60],
    ],
  },
  {
    name: 'Drums',
    color: 'var(--color-amber)',
    on: [
      [12, 20],
      [28, 44],
      [52, 60],
    ],
  },
  {
    name: 'Bass',
    color: 'var(--color-orange)',
    on: [
      [12, 20],
      [28, 44],
      [52, 60],
    ],
  },
];
const pct = (bars: number) => `${(bars / SONG_BARS) * 100}%`;

/** The pop structure as a timeline, with one way of spreading the layers over it. */
export function ArrangementDiagram() {
  return (
    <Figure
      title="From loop to song · which layers play where"
      layout="one"
      label="A timeline of the song: intro, verse 1, chorus, verse 2, a second chorus twice as long, breakdown, last chorus and outro. The intro is the melody alone and everything else starts at bar 5. The verses have chords and percussion, and the percussion drops out for the last bar before each chorus. The choruses have every layer: melody, chords, percussion, drums and bass. The breakdown is stripped down to the chords alone."
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 gap-y-1">
        <span />
        <div className="flex">
          {SECTIONS.map((s, i) => (
            <span
              key={s.name}
              className="min-w-0 border-l border-faint pb-1 pl-1 font-mono text-[11px] leading-tight text-dim"
              style={{ width: pct(s.bars) }}
            >
              <span className="@[640px]:hidden">{i + 1}</span>
              <span className="hidden truncate @[640px]:block">{s.name}</span>
            </span>
          ))}
        </div>
        {LAYERS.map((layer) => (
          <div key={layer.name} className="contents">
            <span className="text-[12px] font-semibold" style={{ color: layer.color }}>
              {layer.name}
            </span>
            <div className="relative h-5 rounded-[2px] bg-well">
              {layer.on.map(([from, to]) => (
                <span
                  key={from}
                  className="absolute inset-y-0.5 rounded-[2px]"
                  style={{
                    left: `calc(${pct(from)} + 1px)`,
                    width: `calc(${pct(to - from)} - 2px)`,
                    background: layer.color,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="m-0 font-mono text-[11px] leading-relaxed text-dim @[640px]:hidden">
        {SECTIONS.map((s, i) => `${i + 1}\u00a0${s.name.replace(' ', '\u00a0')}`).join(' · ')}
      </p>
      <Caption>
        <Name>One way to lay it out.</Name> The intro is the melody alone, the verses hold the drums
        back, the choruses get every layer, and the breakdown strips down to the chords. The gap
        before each chorus is the last bar deactivated: a transition.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ vocals */

const VOCAL_CHAIN = [
  { kicker: 'You', name: 'Microphone', color: 'var(--color-pink)' },
  { kicker: 'Into the computer', name: 'Audio interface', color: 'var(--color-blue)' },
  { kicker: 'Audio track · Monitor Auto', name: 'Vocals', color: 'var(--color-green)' },
  { kicker: 'First device', name: 'Auto Shift', color: 'var(--color-amber)' },
  { kicker: 'After it', name: 'Reverb', color: 'var(--color-violet)' },
] as const;

/** Mic to interface to track, with Auto Shift first in the device chain. */
export function VocalChainDiagram() {
  return (
    <Figure
      title="The vocal path"
      layout="one"
      label="The path of a vocal: the microphone goes into the audio interface, which goes into an audio track named Vocals with monitoring set to Auto. On the track, Auto Shift is the first device, set to the key of the song, and Reverb comes after it. A duplicate of the whole track holds the harmony."
    >
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-1 p-0">
        {VOCAL_CHAIN.map((s, i) => (
          <li
            key={s.name}
            className="flex flex-col gap-1 rounded-[3px] p-3 text-bg"
            style={{ background: s.color }}
          >
            <span className="font-mono text-[11px] font-bold uppercase">
              {i + 1} · {s.kicker}
            </span>
            <span className="font-display text-[18px] leading-tight font-medium">{s.name}</span>
          </li>
        ))}
      </ol>
      <Caption>
        <Name>Auto Shift goes first,</Name> set to the key you are playing in, so it corrects the
        dry voice before anything else changes it. For a harmony, duplicate the whole track and
        record on the copy.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ mixing and automation */

const EQ = { x0: 12, x1: 248, top: 10, zero: 52, bottom: 100 } as const;
/** A high-pass at 90 Hz and a +6 dB high shelf at 5 kHz, in decibels. */
const eqDb = (f: number) =>
  -10 * Math.log10(1 + Math.pow(90 / f, 4)) + 6 / (1 + Math.pow(5000 / f, 2));
const eqX = (f: number) => EQ.x0 + logHz(f) * (EQ.x1 - EQ.x0);
const EQ_CURVE = plot(EQ.x0, EQ.x1 - EQ.x0, EQ.zero, 3, (t) => eqDb(20 * Math.pow(1000, t)), 120);

const BEFORE = [30, 80, 45, 95, 25, 70, 40, 88];
const THRESHOLD = 55;
/** 4:1 above the threshold, then the output turned up. */
const AFTER = BEFORE.map((v) => (v > THRESHOLD ? THRESHOLD + (v - THRESHOLD) / 4 : v) + 15);

function LevelBars({
  x,
  values,
  color,
  name,
  children,
}: {
  x: number;
  values: readonly number[];
  color: string;
  name: string;
  children?: ReactNode;
}) {
  const y = (v: number) => 104 - v * 0.86;
  const hi = Math.max(...values);
  const lo = Math.min(...values);
  return (
    <g>
      {values.map((v, i) => (
        <rect key={i} x={x + i * 13} y={y(v)} width={9} height={104 - y(v)} rx="1" fill={color} />
      ))}
      <path
        d={`M${x - 3} ${y(hi)} H${x + 104} M${x - 3} ${y(lo)} H${x + 104}`}
        stroke="var(--color-faint)"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      <path d={`M${x - 3} 104 H${x + 104}`} stroke="var(--color-line)" strokeWidth="1.5" />
      <text x={x + 50} y={120} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
        {name}
      </text>
      {children}
    </g>
  );
}

/** The three mix moves the note draws on: EQ, compression and automation. */
export function MixMovesDiagram() {
  return (
    <Figure
      title="EQ, compression, automation"
      layout="three"
      label="Three mix moves. EQ: a curve that rolls off the lows below about 90 hertz with a high-pass filter and lifts the highs above about 5 kilohertz with a high shelf. Compression: eight levels before and after. Before, they range from very quiet to very loud; after, the loud ones above the threshold are pulled down and everything is turned up, so the range is much smaller. Automation: Auto Filter's frequency stays low, then rises in a straight line from a start point to an end point that lands on the drop."
    >
      <Pane
        viewBox="0 0 260 130"
        caption={
          <>
            <Name>EQ.</Name> A high-pass carves out lows you do not need. A high shelf lifts the
            shimmer in a voice.
          </>
        }
      >
        <clipPath id="notes-eq-plot">
          <rect x={EQ.x0} y={EQ.top} width={EQ.x1 - EQ.x0} height={EQ.bottom - EQ.top} rx="3" />
        </clipPath>
        <rect
          x={EQ.x0}
          y={EQ.top}
          width={EQ.x1 - EQ.x0}
          height={EQ.bottom - EQ.top}
          rx="3"
          fill="var(--color-well)"
        />
        {[
          { f: 20, text: '20 Hz', anchor: 'start' },
          { f: 100, text: '100', anchor: 'middle' },
          { f: 1000, text: '1k', anchor: 'middle' },
          { f: 20000, text: '20k', anchor: 'end' },
        ].map((t) => (
          <g key={t.f}>
            <path d={`M${eqX(t.f)} ${EQ.top} V${EQ.bottom}`} stroke="var(--color-line)" />
            <text
              x={eqX(t.f)}
              y={EQ.bottom + 15}
              textAnchor={t.anchor as 'start' | 'middle' | 'end'}
              fill="var(--color-dim)"
              {...SMALL}
            >
              {t.text}
            </text>
          </g>
        ))}
        <path
          d={`M${EQ.x0} ${EQ.zero} H${EQ.x1}`}
          stroke="var(--color-faint)"
          strokeDasharray="3 4"
        />
        <g clipPath="url(#notes-eq-plot)">
          <path
            d={`${EQ_CURVE} L${EQ.x1} ${EQ.bottom} L${EQ.x0} ${EQ.bottom} Z`}
            fill="var(--color-amber)"
            fillOpacity="0.14"
          />
          <path
            d={EQ_CURVE}
            fill="none"
            stroke="var(--color-amber)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </g>
        <text x={eqX(60)} y={EQ.bottom - 8} fill="var(--color-ink)" {...SMALL}>
          high-pass
        </text>
        <text x={EQ.x1 - 6} y={EQ.top + 14} textAnchor="end" fill="var(--color-ink)" {...SMALL}>
          high shelf
        </text>
      </Pane>
      <Pane
        viewBox="0 0 260 130"
        caption={
          <>
            <Name>Compression.</Name> Threshold down, output up: the loud parts come down and the
            quiet and loud parts sit closer together.
          </>
        }
      >
        <LevelBars x={16} values={BEFORE} color="var(--color-blue)" name="before">
          <path
            d={`M13 ${104 - THRESHOLD * 0.86} H120`}
            stroke="var(--color-pink)"
            strokeWidth="1.5"
          />
          <text x={16} y={14} fill="var(--color-pink)" {...SMALL}>
            threshold
          </text>
          <path
            d={`M40 17 V${104 - THRESHOLD * 0.86 - 2}`}
            stroke="var(--color-pink)"
            strokeDasharray="2 3"
          />
        </LevelBars>
        <LevelBars x={144} values={AFTER} color="var(--color-amber)" name="after" />
      </Pane>
      <Pane
        viewBox="0 0 260 130"
        caption={
          <>
            <Name>Automation.</Name> A change set up in advance. Opening a filter from a start point
            to an end point builds energy into a drop.
          </>
        }
      >
        {Array.from({ length: 8 }, (_, i) => (
          <rect
            key={i}
            x={12 + i * 23.5}
            y={12}
            width={21.5}
            height={22}
            rx="2"
            fill="var(--color-step)"
          />
        ))}
        <rect x={200} y={12} width={48} height={22} rx="2" fill="var(--color-amber)" />
        <text x={224} y={27} textAnchor="middle" fill="var(--color-bg)" {...SMALL} fontWeight="700">
          drop
        </text>
        <text x={12} y={50} fill="var(--color-dim)" {...SMALL}>
          Auto Filter · Frequency
        </text>
        <rect x={12} y={56} width={236} height={52} rx="2" fill="var(--color-well)" />
        <path
          d="M12 100 H59 L200 64 H248"
          fill="none"
          stroke="var(--color-pink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <g fill="var(--color-well)" stroke="var(--color-pink)" strokeWidth="2">
          <circle cx={59} cy={100} r={4} />
          <circle cx={200} cy={64} r={4} />
        </g>
        <g fill="var(--color-ink)" {...SMALL}>
          <text x={59} y={122} textAnchor="middle">
            start point
          </text>
          <text x={200} y={122} textAnchor="middle">
            end point
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ saving and stems */

const STEMS = [
  { track: 'Drums', color: 'var(--color-amber)' },
  { track: 'Bass', color: 'var(--color-orange)' },
  { track: 'Chords', color: 'var(--color-violet)' },
  { track: 'Vocals', color: 'var(--color-pink)' },
] as const;

const FOLDER: readonly { depth: number; name: string; note?: string }[] = [
  { depth: 0, name: 'My Song Project/' },
  { depth: 1, name: 'My Song.als', note: 'the Live Set' },
  { depth: 1, name: 'Samples/' },
  { depth: 2, name: 'Imported/', note: 'copied in by Collect All and Save' },
  { depth: 3, name: 'vocal take.wav' },
  { depth: 3, name: 'drum loop.wav' },
];

/** What Collect All and Save puts in the project folder, and what exporting stems gives you. */
export function SaveAndStemsDiagram() {
  return (
    <Figure
      title="One folder to send, one file per track"
      label="Two pictures. First, a project folder after Collect All and Save: the Live Set file, and a Samples folder with an Imported folder inside it that now holds copies of the audio files the set uses. Second, exporting stems: four tracks, drums, bass, chords and vocals, each become their own audio file, where a normal export makes one file of the whole mix."
    >
      <div className="flex min-w-0 flex-col gap-2">
        <ul className="m-0 flex list-none flex-col gap-1 rounded-[3px] bg-well p-3 font-mono text-[12px]">
          {FOLDER.map((f) => (
            <li
              key={f.name}
              className="flex flex-wrap items-baseline gap-x-2"
              style={{ paddingLeft: f.depth * 14 }}
            >
              <span className={f.name.endsWith('/') ? 'font-bold text-amber' : 'text-ink'}>
                {f.name}
              </span>
              {f.note ? <span className="text-[11px] text-dim">{f.note}</span> : null}
            </li>
          ))}
        </ul>
        <Caption>
          <Name>Collect All and Save</Name> copies every imported file into the project folder, so
          the folder is all a collaborator needs.
        </Caption>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {STEMS.map((s) => (
            <li
              key={s.track}
              className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2"
            >
              <span
                className="rounded-[3px] px-2.5 py-1.5 text-[13px] font-semibold text-bg"
                style={{ background: s.color }}
              >
                {s.track}
              </span>
              <span aria-hidden="true" className="font-mono text-[13px] text-dim">
                →
              </span>
              <span className="truncate rounded-[3px] bg-well px-2.5 py-1.5 font-mono text-[12px] text-ink">
                {s.track}.wav
              </span>
            </li>
          ))}
        </ul>
        <Caption>
          <Name>Stems</Name> are the individual tracks as separate files. Select the tracks and
          export with Selected Tracks Only.
        </Caption>
      </div>
    </Figure>
  );
}
