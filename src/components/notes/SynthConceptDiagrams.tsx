/**
 * @file src/components/notes/SynthConceptDiagrams.tsx
 * @author Asifur Rahman
 * @description Original diagrams for the "Synth basics" note: one picture per idea in the owner's
 * notes (amplitude, frequency, oscillators, filter, timbre, envelopes, LFO, modulation, key
 * tracking).
 *
 * Like AudioDiagrams, each static figure is one `role="img"` with the full description in
 * `aria-label`; the drawings and captions inside it are for sighted readers. SVG text stays short
 * and sits in viewBoxes about 260 units wide, so it reads at 375px without growing huge at 1440.
 * The interactive ones (oscillator voices, LFO targets) live in SynthConceptPlayers.
 */

import type { ReactNode } from 'react';
import { biquadMagnitude, logPosition, wavePoints } from '@/theory/synth';

export { LfoTargets, OscillatorVoices } from './SynthConceptPlayers';

const FONT = { fontFamily: 'var(--font-mono)', fontSize: 12 } as const;
const SMALL = { fontFamily: 'var(--font-mono)', fontSize: 10 } as const;
const TAU = Math.PI * 2;

/** A path for y = y0 - h·f(t) as t runs 0…1 across `w` from `x0`. */
function plot(
  x0: number,
  w: number,
  y0: number,
  h: number,
  f: (t: number) => number,
  steps = 160,
): string {
  const out: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    out.push(`${i ? 'L' : 'M'}${(x0 + t * w).toFixed(1)} ${(y0 - h * f(t)).toFixed(1)}`);
  }
  return out.join(' ');
}

/**
 * A sine carrier under an envelope. It draws 24 points per cycle, so every peak and trough
 * lands exactly on the envelope instead of shimmering between samples.
 */
function carrier(
  x0: number,
  w: number,
  y0: number,
  h: number,
  cycles: number,
  env: (t: number) => number = () => 1,
): string {
  return plot(x0, w, y0, h, (t) => env(t) * Math.sin(TAU * cycles * t), Math.round(cycles * 24));
}

const GRID = {
  one: 'flex flex-col gap-3',
  two: 'grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-5',
  three: 'grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-5',
} as const;

function Figure({
  title,
  label,
  layout = 'two',
  note,
  children,
}: {
  title: string;
  label: string;
  layout?: keyof typeof GRID;
  /** A line under the whole figure. It sits outside the grid so it never adds a column. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="@container flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">{title}</p>
      <div role="img" aria-label={label} className={GRID[layout]}>
        {children}
      </div>
      {note ? <p className="m-0 text-[14px] text-dim">{note}</p> : null}
    </section>
  );
}

function Pane({
  viewBox,
  caption,
  max = 'max-w-[360px]',
  children,
}: {
  viewBox: string;
  caption?: ReactNode;
  max?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <svg viewBox={viewBox} aria-hidden="true" className={`h-auto w-full ${max}`}>
        {children}
      </svg>
      {caption ? <p className="m-0 text-[14px] text-dim">{caption}</p> : null}
    </div>
  );
}

const Name = ({ children }: { children: ReactNode }) => (
  <strong className="font-semibold text-ink">{children}</strong>
);

const Line = ({
  d,
  dashed,
  color = 'var(--color-line)',
}: {
  d: string;
  dashed?: boolean;
  color?: string;
}) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth="1.5"
    strokeDasharray={dashed ? '3 4' : undefined}
  />
);

/** A text label rotated to run up the left edge. */
const UpLabel = ({ x, y, children }: { x: number; y: number; children: string }) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fill="var(--color-dim)"
    transform={`rotate(-90 ${x} ${y})`}
    {...SMALL}
  >
    {children}
  </text>
);

/* ------------------------------------------------------------------ amplitude and altitude */

/** Fades the first and last tenth, so a wave starts and ends on its centre line. */
const taper = (t: number) => Math.min(1, 10 * t, 10 * (1 - t));
/** A rough, real-world-looking wave, scaled to peak at about ±1. */
const rough = (t: number) =>
  taper(t) *
  (0.62 * Math.sin(TAU * 5 * t) +
    0.26 * Math.sin(TAU * 13 * t + 0.9) +
    0.12 * Math.sin(TAU * 21 * t + 2.2));

function AmplitudePane() {
  const cy = 78;
  return (
    <Pane
      viewBox="0 0 260 150"
      caption={
        <>
          <Name>Amplitude</Name> is the height of the wave, heard as loudness. A whisper makes small
          waves; a jet engine makes tall ones.
        </>
      }
    >
      <Line d={`M30 ${cy} H252`} />
      <path
        d={plot(34, 96, cy, 12, rough, 320)}
        fill="none"
        stroke="var(--color-blue)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d={plot(146, 104, cy, 54, rough, 320)}
        fill="none"
        stroke="var(--color-amber)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* The dotted amplitude axis, from the centre line up to the loud wave's peak. */}
      <Line d={`M20 ${cy - 56} V${cy} M20 ${cy - 56} H252`} dashed color="var(--color-faint)" />
      <path d={`M15 ${cy - 56} H25 M15 ${cy} H25`} stroke="var(--color-ink)" strokeWidth="1.5" />
      <UpLabel x={10} y={cy - 28}>
        amplitude
      </UpLabel>
      <g fill="var(--color-ink)" {...FONT} textAnchor="middle">
        <text x={82} y={cy + 66}>
          whisper
        </text>
        <text x={198} y={cy + 66}>
          jet engine
        </text>
      </g>
    </Pane>
  );
}

/** Sea level for the mountain, and the centre line for the wave beside it. */
const SEA = 84;

/**
 * A mountain and a wave measured from the same line: the peak's height above sea level is the
 * wave's height above its centre line.
 */
function MountainPane({ tall, caption }: { tall: boolean; caption: ReactNode }) {
  const peak = { x: 88, y: tall ? 20 : 64 };
  const mountain = tall
    ? `M22 ${SEA} L46 60 L58 64 L${peak.x} ${peak.y} L108 46 L120 40 L152 ${SEA} Z`
    : `M30 ${SEA} L58 72 L${peak.x} ${peak.y} L116 73 L146 ${SEA} Z`;
  const color = tall ? 'var(--color-amber)' : 'var(--color-blue)';
  return (
    <Pane viewBox="0 0 260 150" caption={caption}>
      <Line d={`M14 ${SEA} H252`} />
      {/* The peak carried across to the top of the wave. */}
      <Line d={`M${peak.x} ${peak.y} H252`} dashed color="var(--color-faint)" />
      <path
        d={mountain}
        fill="var(--color-raised)"
        stroke="var(--color-ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {tall ? (
        <>
          {/* Snow line and a flag on the summit. */}
          <path
            d="M76 38 L82 44 L88 38 L94 45 L101 38"
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d={`M${peak.x} ${peak.y} V4`} stroke="var(--color-ink)" strokeWidth="1.5" />
          <path d={`M${peak.x} 4 l12 4 l-12 4 Z`} fill="var(--color-amber)" />
        </>
      ) : null}
      <path
        d={carrier(166, 86, SEA, SEA - peak.y, 2)}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Height, measured up from the line. */}
      <path
        d={`M10 ${SEA} V${peak.y} M5 ${peak.y} H15 M5 ${SEA} H15`}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
      />
      <text x={5} y={peak.y - 7} fill="var(--color-ink)" {...SMALL}>
        height
      </text>
    </Pane>
  );
}

/** Amplitude as wave height (whisper vs jet engine), next to the owner's altitude metaphor. */
export function AmplitudeDiagram() {
  return (
    <Figure
      title="Amplitude"
      label="Amplitude is the height of a waveform, measured up from its centre line, and it is heard as loudness. A whisper draws a small, low wave; a jet engine draws a tall one. Like altitude: a mountain's height above sea level matches the height of the wave beside it, and both are set by how hard the collision that made them was."
    >
      <AmplitudePane />
      <MountainPane
        tall
        caption={
          <>
            <Name>Like altitude.</Name> Sound and mountains both come from a collision. The harder
            it hits, the taller the mountain and the louder the sound.
          </>
        }
      />
    </Figure>
  );
}

/** The altitude metaphor on its own: a soft hit and a hard hit, each as a mountain and a wave. */
export function AltitudeDiagram() {
  return (
    <Figure
      title="Amplitude is like altitude"
      label="Two mountains, each with a wave beside it measured from the same line. A soft collision makes a low hill and a small wave: a quiet sound. A hard collision makes a tall mountain and a tall wave: a loud sound. Height above the line is the amplitude."
      note="Sound and mountains both come from a collision. Height above the line is the amplitude: the harder the hit, the taller the mountain and the louder the sound."
    >
      <MountainPane
        tall={false}
        caption={
          <>
            <Name>A soft hit.</Name> A low hill and a small wave: a quiet sound.
          </>
        }
      />
      <MountainPane
        tall
        caption={
          <>
            <Name>A hard hit.</Name> A tall mountain and a tall wave: a loud sound.
          </>
        }
      />
    </Figure>
  );
}

/* ------------------------------------------------------------------ frequency */

const FREQ_ROWS = [
  { hz: 1, name: '1 Hz', sub: '1 cycle', color: 'var(--color-green)' },
  { hz: 20, name: '20 Hz', sub: '20 cycles', color: 'var(--color-amber)' },
] as const;

/** One second of a 1 Hz wave over one second of a 20 Hz wave. */
export function FrequencyDiagram() {
  return (
    <section
      aria-label="Frequency"
      className="flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">Frequency · cycles per second</p>
      <div
        role="img"
        aria-label="Frequency is how many times a wave repeats each second, in hertz. In the same one-second window, a 1 Hz wave makes one cycle and a 20 Hz wave makes twenty cycles. 20 Hz is a very low pitch; faster waves are higher notes."
        className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2"
      >
        {FREQ_ROWS.map((r) => (
          <div key={r.hz} className="contents">
            <div className="flex min-w-[68px] flex-col">
              <span className="font-mono text-[15px] font-bold" style={{ color: r.color }}>
                {r.name}
              </span>
              <span className="font-mono text-[12px] text-dim">{r.sub}</span>
            </div>
            <div className="rounded-[3px] bg-well">
              <svg
                viewBox="0 0 400 60"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="block h-16 w-full"
              >
                <path
                  d="M0 30 H400"
                  stroke="var(--color-line)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={carrier(0, 400, 30, 22, r.hz)}
                  fill="none"
                  stroke={r.color}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </div>
        ))}
        <span />
        <div className="flex flex-col items-stretch gap-1">
          <span className="h-2 border-x-2 border-b-2 border-ink" />
          <span className="text-center font-mono text-[12px] text-ink">1 second</span>
        </div>
      </div>
      <p className="m-0 text-[14px] text-dim">
        Same second, same height. 1 Hz repeats once; 20 Hz repeats twenty times and is already a
        note, a very low one. At 16,000 Hz it would be a very high one.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ filter and strainer */

const LP_CUT = 900;
const HP_CUT = 250;
const PLOT = { x0: 12, x1: 248, top: 14, zero: 34, bottom: 112 } as const;
/** The plot's own area, used to clip the curves. */
const PLOT_BOX = {
  x: PLOT.x0,
  y: PLOT.top - 6,
  width: PLOT.x1 - PLOT.x0,
  height: PLOT.bottom - PLOT.top + 6,
};
/** A high drawing sample rate keeps the digital filter's dive near 22 kHz out of the picture. */
const DRAW_RATE = 192000;
const fx = (f: number) => PLOT.x0 + logPosition(f) * (PLOT.x1 - PLOT.x0);
/** dB to y: 0 dB near the top and -60 dB at the bottom, so both slopes stay on the plot. */
const dbY = (db: number) => PLOT.zero - (db / 60) * (PLOT.bottom - PLOT.zero);

function responsePath(kind: 'lowpass' | 'highpass', cut: number): string {
  const out: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const f = 20 * Math.pow(1000, i / 120);
    const db = 20 * Math.log10(Math.max(biquadMagnitude(kind, cut, 0.9, f, DRAW_RATE), 1e-6));
    out.push(`${i ? 'L' : 'M'}${fx(f).toFixed(1)} ${dbY(db).toFixed(1)}`);
  }
  return out.join(' ');
}

const HZ_TICKS = [
  { f: 20, text: '20 Hz', anchor: 'start' },
  { f: 250, text: '250', anchor: 'middle' },
  { f: 2000, text: '2k', anchor: 'middle' },
  { f: 20000, text: '20k', anchor: 'end' },
] as const;

/** A low-pass (and a high-pass) on a log Hz axis, next to a line-drawn kitchen strainer. */
export function FilterStrainer() {
  const lp = responsePath('lowpass', LP_CUT);
  return (
    <Figure
      title="Filter · a kitchen strainer"
      label="A filter lets some frequencies through and turns others down, like a kitchen strainer. On a frequency axis from 20 hertz through 250 and 2 kilohertz to 20 kilohertz, a low-pass filter passes everything below about 900 hertz and slopes down above it, taming a bright oscillator. A high-pass does the opposite, turning down the lows below about 250 hertz. The strainer lets the slow, low wave fall through and keeps the fast, bright wiggles back."
    >
      <Pane
        viewBox="0 0 260 150"
        caption={
          <>
            <span className="font-semibold text-amber">Low-pass:</span> the lows pass, the highs are
            turned down. <span className="font-semibold text-blue">High-pass</span> (dashed) does
            the opposite.
          </>
        }
      >
        <clipPath id="notes-filter-plot">
          <rect {...PLOT_BOX} rx="3" />
        </clipPath>
        <rect {...PLOT_BOX} rx="3" fill="var(--color-well)" />
        {HZ_TICKS.map((t) => (
          <g key={t.f}>
            <path
              d={`M${fx(t.f)} ${PLOT.top - 6} V${PLOT.bottom}`}
              stroke="var(--color-line)"
              strokeWidth="1"
            />
            <text
              x={fx(t.f)}
              y={PLOT.bottom + 16}
              textAnchor={t.anchor}
              fill="var(--color-dim)"
              {...SMALL}
            >
              {t.text}
            </text>
          </g>
        ))}
        <path
          d={`M${PLOT.x0} ${PLOT.zero} H${PLOT.x1}`}
          stroke="var(--color-faint)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <g clipPath="url(#notes-filter-plot)">
          <path
            d={`${lp} L${PLOT.x1} ${PLOT.bottom} L${PLOT.x0} ${PLOT.bottom} Z`}
            fill="var(--color-amber)"
            fillOpacity="0.16"
          />
          <path
            d={responsePath('highpass', HP_CUT)}
            fill="none"
            stroke="var(--color-blue)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <path
            d={lp}
            fill="none"
            stroke="var(--color-amber)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </g>
        <text x={fx(300)} y={PLOT.bottom - 18} fill="var(--color-ink)" {...SMALL}>
          passes
        </text>
        <text
          x={PLOT.x1 - 6}
          y={PLOT.zero + 16}
          textAnchor="end"
          fill="var(--color-ink)"
          {...SMALL}
        >
          turned down
        </text>
        <text x={PLOT.x1} y={PLOT.bottom + 32} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
          frequency →
        </text>
      </Pane>
      <Pane
        viewBox="0 0 260 150"
        caption={
          <>
            <Name>Like a strainer.</Name> Pour the sound in: the slow, low wave falls through, the
            fast, bright wiggles stay behind.
          </>
        }
      >
        {/* In: a low wave with bright wiggles riding on it. */}
        <path
          d={plot(
            40,
            150,
            20,
            1,
            (t) => 8 * Math.sin(TAU * 1.5 * t) + 4 * Math.sin(TAU * 16 * t),
            384,
          )}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="2"
        />
        <text x={36} y={24} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
          in
        </text>
        {/* The bowl, its holes and its handle. */}
        <path
          d="M34 50 H196 Q192 104 115 110 Q38 104 34 50 Z"
          fill="var(--color-well)"
          stroke="var(--color-ink)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M28 50 H202" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
        <path d="M202 50 L250 38" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
        <g fill="var(--color-faint)">
          {[60, 78, 96, 114, 132, 150, 168].map((x) => (
            <circle key={x} cx={x} cy={64} r={1.6} />
          ))}
          {[70, 88, 106, 124, 142, 160].map((x) => (
            <circle key={x} cx={x} cy={78} r={1.6} />
          ))}
          {[84, 102, 120, 138].map((x) => (
            <circle key={x} cx={x} cy={92} r={1.6} />
          ))}
        </g>
        {/* Kept back: the bright wiggles, inside the bowl. */}
        <path
          d={carrier(60, 108, 70, 4, 9)}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="2"
        />
        {/* Out: only the slow wave. */}
        <path
          d={carrier(40, 150, 132, 8, 1.5)}
          fill="none"
          stroke="var(--color-green)"
          strokeWidth="2.5"
        />
        <text x={36} y={136} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
          out
        </text>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ timbre */

/** A richer wave: a few harmonics on top of the fundamental, scaled back to a ±1 peak. */
const richRaw = (t: number) =>
  Math.sin(TAU * t) +
  0.45 * Math.sin(TAU * 2 * t + 0.6) +
  0.3 * Math.sin(TAU * 3 * t) +
  0.18 * Math.sin(TAU * 5 * t + 1.1);
const RICH_PEAK = Math.max(...Array.from({ length: 400 }, (_, i) => Math.abs(richRaw(i / 400))));
const rich = (t: number) => richRaw(t) / RICH_PEAK;

function TimbrePane({ name, color, f }: { name: string; color: string; f: (t: number) => number }) {
  const cy = 62;
  const amp = 38;
  return (
    <Pane viewBox="0 0 260 132">
      <text x={10} y={16} fill="var(--color-ink)" {...FONT} fontWeight="700">
        {name}
      </text>
      <Line d={`M10 ${cy - amp} H250 M10 ${cy + amp} H250`} dashed color="var(--color-faint)" />
      <Line d={`M10 ${cy} H250`} />
      <path
        d={plot(10, 240, cy, amp, (t) => f(2 * t), 240)}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* One period, marked under the wave. */}
      <path
        d={`M10 ${cy + amp + 14} H130 M10 ${cy + amp + 9} V${cy + amp + 19} M130 ${cy + amp + 9} V${cy + amp + 19}`}
        stroke="var(--color-dim)"
        strokeWidth="1.5"
      />
      <text x={70} y={cy + amp + 30} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
        one cycle
      </text>
    </Pane>
  );
}

/** Two sounds with the same pitch and loudness but a different shape. */
export function TimbreDiagram() {
  return (
    <Figure
      title="Timbre · same note, different flavour"
      label="Two sounds with the same frequency and the same amplitude: their cycles are the same length and reach the same height. Sound 1 is a smooth sine; Sound 2 has extra harmonics that bend its shape. The different shape is a different timbre, like two kinds of apple."
      note="Same cycle length (pitch), same height (loudness), different shape. That shape is the timbre: all apples, but Gala is not Honeycrisp."
    >
      <TimbrePane name="Sound 1" color="var(--color-pink)" f={(t) => Math.sin(TAU * t)} />
      <TimbrePane name="Sound 2" color="var(--color-blue)" f={rich} />
    </Figure>
  );
}

/* ------------------------------------------------------------------ envelopes */

/** The basic wrap: rise, hold, fall. */
const trapezoid = (t: number) => (t < 0.18 ? t / 0.18 : t < 0.7 ? 1 : Math.max(0, (1 - t) / 0.3));

/**
 * Envelope outlines in a unit box: x is time 0…1 and y is level 0…1. They are written as path
 * commands, not sampled, so a sudden stop is a true vertical line.
 */
type Cmd = readonly [string, ...number[]];
const SHAPES: readonly { name: string; color: string; cmds: readonly Cmd[] }[] = [
  // Slow swell that cuts off at the top.
  {
    name: 'swell',
    color: 'var(--color-pink)',
    cmds: [
      ['M', 0, 0],
      ['C', 0.42, 0, 0.7, 0.4, 0.8, 1],
      ['L', 0.8, 0],
      ['L', 1, 0],
    ],
  },
  // Builds all the way to the end.
  {
    name: 'build',
    color: 'var(--color-blue)',
    cmds: [
      ['M', 0, 0],
      ['C', 0.5, 0.04, 0.86, 0.4, 1, 1],
    ],
  },
  // Curved fade in, then holds until it stops.
  {
    name: 'pad',
    color: 'var(--color-green)',
    cmds: [
      ['M', 0, 0],
      ['C', 0.12, 0.55, 0.24, 0.8, 0.4, 0.8],
      ['L', 0.92, 0.8],
      ['L', 0.92, 0],
      ['L', 1, 0],
    ],
  },
  // Instant hit, decay to a level, then a straight release.
  {
    name: 'pluck',
    color: 'var(--color-violet)',
    cmds: [
      ['M', 0.04, 0],
      ['L', 0.04, 1],
      ['C', 0.12, 0.5, 0.24, 0.45, 0.6, 0.45],
      ['L', 1, 0],
    ],
  },
];
/** A shape's commands, placed in a box `w` wide and `h` tall whose floor is at `base`. */
const shapePath = (cmds: readonly Cmd[], x0: number, w: number, base: number, h: number): string =>
  cmds
    .map(
      ([c, ...n]) =>
        c + n.map((v, i) => (i % 2 === 0 ? x0 + v * w : base - v * h).toFixed(1)).join(' '),
    )
    .join(' ');

const MINI = [
  { x: 14, y: 8 },
  { x: 140, y: 8 },
  { x: 14, y: 80 },
  { x: 140, y: 80 },
] as const;

/** The envelope as a wrap around a sound, four other shapes, and a brightness envelope. */
export function EnvelopeShapes() {
  const cy = 66;
  const amp = 50;
  return (
    <Figure
      title="Envelopes · start to end"
      layout="three"
      label="An envelope wraps around a sound from the moment it starts until it ends. The amp envelope shapes the amplitude over time: here it rises, holds, then falls, and the wave inside grows and shrinks with it. Many other shapes are possible: a slow swell that cuts off, a build to the end, a pad that fades in and holds, and a pluck that hits, decays and releases. An envelope can also shape brightness: the sound starts dark and gets brighter over time."
    >
      <Pane
        viewBox="0 0 260 150"
        caption={
          <>
            <Name>Amp envelope.</Name> It wraps the sound and shapes its amplitude from start to
            end.
          </>
        }
      >
        <Line d={`M24 ${cy} H250`} />
        <path
          d={carrier(24, 226, cy, amp, 16, trapezoid)}
          fill="none"
          stroke="var(--color-blue)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d={plot(24, 226, cy, -amp, trapezoid)}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <path
          d={plot(24, 226, cy, amp, trapezoid)}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <UpLabel x={12} y={cy}>
          amplitude
        </UpLabel>
        <g fill="var(--color-dim)" {...SMALL}>
          <text x={24} y={cy + amp + 22}>
            start
          </text>
          <text x={250} y={cy + amp + 22} textAnchor="end">
            end
          </text>
        </g>
      </Pane>
      <Pane
        viewBox="0 0 260 150"
        caption={
          <>
            <Name>Many other shapes.</Name> Swell, build, pad, pluck: same idea, different journey.
          </>
        }
      >
        {SHAPES.map((s, i) => {
          const m = MINI[i] ?? MINI[0];
          const w = 106;
          const h = 46;
          return (
            <g key={s.name}>
              <path
                d={`M${m.x} ${m.y} V${m.y + h} H${m.x + w}`}
                fill="none"
                stroke="var(--color-line)"
                strokeWidth="1.5"
              />
              <path
                d={shapePath(s.cmds, m.x, w, m.y + h, h - 4)}
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <text
                x={m.x + w / 2}
                y={m.y + h + 15}
                textAnchor="middle"
                fill="var(--color-dim)"
                {...SMALL}
              >
                {s.name}
              </text>
            </g>
          );
        })}
      </Pane>
      <Pane
        viewBox="0 0 260 150"
        caption={
          <>
            <Name>Brightness envelope.</Name> It can wrap brightness instead: dark at the start,
            bright by the end.
          </>
        }
      >
        <path d="M24 10 V112 H250" fill="none" stroke="var(--color-line)" strokeWidth="1.5" />
        <path
          d={`${plot(24, 226, 112, 98, (t) => (Math.exp(4.5 * t) - 1) / (Math.exp(4.5) - 1))} L250 112 Z`}
          fill="var(--color-amber)"
          fillOpacity="0.14"
        />
        <path
          d={plot(24, 226, 112, 98, (t) => (Math.exp(4.5 * t) - 1) / (Math.exp(4.5) - 1))}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="3"
        />
        <UpLabel x={12} y={62}>
          brightness
        </UpLabel>
        {/* Under the axis: the same note, round and dark at first, sharp and bright by the end. */}
        {(['sine', 'triangle', 'sawtooth'] as const).map((w, i) => {
          const x = 39.7 + i * 75.3;
          const d = wavePoints(w)
            .map(
              ([px, py], j) =>
                `${j ? 'L' : 'M'}${(x + px * 0.11).toFixed(1)} ${(129 + (py - 60) * 0.17).toFixed(1)}`,
            )
            .join(' ');
          const color = ['var(--color-faint)', 'var(--color-dim)', 'var(--color-amber)'][i];
          return (
            <path key={w} d={d} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          );
        })}
        <g fill="var(--color-dim)" {...SMALL}>
          <text x={24} y={148}>
            dark
          </text>
          <text x={250} y={148} textAnchor="end">
            bright
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ LFO */

/**
 * The LFO drawing's geometry. The pendulum swings ±SWING degrees and is at NOW; the knob it
 * drives sweeps ±RANGE degrees, so its pointer sits the same share of the way through.
 */
const PIVOT = { x: 49, y: 24 } as const;
const ROD = 56;
const SWING = 28;
const NOW = 16;
const bobAt = (deg: number): [string, string] => {
  const a = (deg * Math.PI) / 180;
  return [(PIVOT.x + ROD * Math.sin(a)).toFixed(1), (PIVOT.y + ROD * Math.cos(a)).toFixed(1)];
};
const KNOB = { x: 222, y: 70 } as const;
const RANGE = 50;
/** A point around the knob at an angle from straight up, clockwise. */
const knobAt = (deg: number, r: number): [string, string] => {
  const a = (deg * Math.PI) / 180;
  return [(KNOB.x + r * Math.sin(a)).toFixed(1), (KNOB.y - r * Math.cos(a)).toFixed(1)];
};

/** A box with a pendulum in it, swinging a slow wave across to a knob. */
export function LfoDiagram() {
  return (
    <Figure
      title="LFO · low frequency oscillator"
      label="An ordinary oscillator swings hundreds of times a second, which you hear as a note. An LFO swings about once a second, too slow to hear. Like a pendulum, its slow swing is sent to a knob, and moves that knob back and forth."
    >
      <Pane
        viewBox="0 0 260 132"
        caption={
          <>
            <Name>Too slow to hear.</Name> An oscillator swings hundreds of times a second; an LFO
            about once.
          </>
        }
      >
        <text x={8} y={14} fill="var(--color-dim)" {...SMALL}>
          oscillator · you hear it
        </text>
        <path
          d={carrier(8, 244, 40, 16, 30)}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <text x={8} y={80} fill="var(--color-dim)" {...SMALL}>
          LFO · too slow to hear
        </text>
        <path
          d={carrier(8, 244, 106, 18, 1)}
          fill="none"
          stroke="var(--color-violet)"
          strokeWidth="3"
        />
      </Pane>
      <Pane
        viewBox="0 0 260 132"
        caption={
          <>
            <Name>A pendulum on a knob.</Name> Its swing turns something else up and down.
          </>
        }
      >
        <rect
          x={6}
          y={14}
          width={86}
          height={104}
          rx="4"
          fill="var(--color-well)"
          stroke="var(--color-violet)"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x={49}
          y={110}
          textAnchor="middle"
          fill="var(--color-violet)"
          {...FONT}
          fontWeight="700"
        >
          LFO
        </text>
        {/* The pendulum: its swing is a true arc around the pivot, with faint rods at both ends. */}
        <path
          d={`M${bobAt(-SWING).join(' ')} A${ROD} ${ROD} 0 0 0 ${bobAt(SWING).join(' ')}`}
          fill="none"
          stroke="var(--color-faint)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        {[-SWING, SWING].map((a) => (
          <path
            key={a}
            d={`M${PIVOT.x} ${PIVOT.y} L${bobAt(a).join(' ')}`}
            stroke="var(--color-faint)"
            strokeWidth="1.5"
            strokeDasharray="2 3"
          />
        ))}
        <path
          d={`M${PIVOT.x} ${PIVOT.y} L${bobAt(NOW).join(' ')}`}
          stroke="var(--color-ink)"
          strokeWidth="2"
        />
        <circle cx={PIVOT.x} cy={PIVOT.y} r={3} fill="var(--color-ink)" />
        <circle cx={bobAt(NOW)[0]} cy={bobAt(NOW)[1]} r={8} fill="var(--color-violet)" />
        {/* The LFO's output: a straight cable to the knob, carrying a slow wave. */}
        <path
          d={carrier(118, 56, 52, 7, 1)}
          fill="none"
          stroke="var(--color-violet)"
          strokeWidth="2"
        />
        <path d={`M98 ${KNOB.y} H182`} stroke="var(--color-violet)" strokeWidth="2.5" />
        <path d={`M191 ${KNOB.y} l-10 -5.5 v11 Z`} fill="var(--color-violet)" />
        {/* A Live-style knob: its track, the range the LFO sweeps, and the pointer now. */}
        <path
          d={`M${knobAt(-135, 29).join(' ')} A29 29 0 1 1 ${knobAt(135, 29).join(' ')}`}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={`M${knobAt(-RANGE, 29).join(' ')} A29 29 0 0 1 ${knobAt(RANGE, 29).join(' ')}`}
          fill="none"
          stroke="var(--color-violet)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          cx={KNOB.x}
          cy={KNOB.y}
          r={22}
          fill="var(--color-raised)"
          stroke="var(--color-ink)"
          strokeWidth="2"
        />
        {[-RANGE, RANGE].map((a) => (
          <path
            key={a}
            d={`M${KNOB.x} ${KNOB.y} L${knobAt(a, 17).join(' ')}`}
            stroke="var(--color-faint)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="2 3"
          />
        ))}
        <path
          d={`M${KNOB.x} ${KNOB.y} L${knobAt((NOW / SWING) * RANGE, 17).join(' ')}`}
          stroke="var(--color-amber)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <text x={KNOB.x} y={116} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
          any knob
        </text>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ modulation */

const ICON_STROKE = {
  fill: 'none',
  strokeWidth: 3,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

interface Icon {
  name: string;
  color: string;
  draw: ReactNode;
}

/** Things that produce movement. */
const SOURCES: readonly Icon[] = [
  {
    name: 'LFO',
    color: 'var(--color-violet)',
    draw: <path d={carrier(8, 32, 24, 11, 1)} {...ICON_STROKE} />,
  },
  {
    name: 'Envelope',
    color: 'var(--color-amber)',
    draw: <path d="M6 38 L15 10 L22 22 H33 L42 38" {...ICON_STROKE} />,
  },
  {
    name: 'Random',
    color: 'var(--color-pink)',
    draw: <path d="M6 30 H12 V14 H18 V34 H24 V20 H30 V27 H36 V12 H42" {...ICON_STROKE} />,
  },
  {
    name: 'Keyboard',
    color: 'var(--color-ink)',
    draw: (
      <>
        <rect x={7} y={10} width={34} height={28} rx={2} strokeWidth={2} fill="none" />
        <path d="M15.5 10 V38 M24 10 V38 M32.5 10 V38" strokeWidth={1.5} />
        <path d="M15.5 10 V26 M24 10 V26 M32.5 10 V26" strokeWidth={5} />
      </>
    ),
  },
];

/** Knobs that get moved. */
const DESTINATIONS: readonly Icon[] = [
  {
    name: 'Pitch',
    color: 'var(--color-blue)',
    draw: (
      <>
        <ellipse cx={16} cy={33} rx={5.5} ry={4.5} fill="var(--color-blue)" strokeWidth={0} />
        <path d="M21.5 33 V12" strokeWidth={2.5} strokeLinecap="round" />
        <path
          d="M35 14 V34 M30.5 18.5 L35 13 L39.5 18.5 M30.5 29.5 L35 35 L39.5 29.5"
          {...ICON_STROKE}
          strokeWidth={2.5}
        />
      </>
    ),
  },
  {
    name: 'Volume',
    color: 'var(--color-orange)',
    draw: (
      <>
        <path d="M24 7 V41" strokeWidth={2} strokeLinecap="round" />
        <rect
          x={15}
          y={19}
          width={18}
          height={8}
          rx={1.5}
          fill="var(--color-orange)"
          strokeWidth={0}
        />
      </>
    ),
  },
  {
    name: 'Cutoff',
    color: 'var(--color-green)',
    draw: <path d="M6 24 H22 Q29 24 31 14 Q33 24 36 31 L42 40" {...ICON_STROKE} />,
  },
  {
    name: 'Pan',
    color: 'var(--color-lime)',
    draw: (
      <>
        <path
          d="M8 24 H40 M13 18.5 L7.5 24 L13 29.5 M35 18.5 L40.5 24 L35 29.5"
          {...ICON_STROKE}
          strokeWidth={2.5}
        />
        <circle
          cx={24}
          cy={24}
          r={4}
          fill="var(--color-lime)"
          stroke="var(--color-well)"
          strokeWidth={2}
        />
      </>
    ),
  },
];

function IconGroup({ title, icons }: { title: string; icons: readonly Icon[] }) {
  return (
    <div className="flex min-w-0 flex-col gap-2.5 rounded-[3px] bg-inset p-3">
      <span className="font-mono text-[12px] text-dim">{title}</span>
      <div className="grid grid-cols-4 gap-2">
        {icons.map((icon) => (
          <div key={icon.name} className="flex min-w-0 flex-col items-center gap-1.5">
            <svg
              viewBox="0 0 48 48"
              aria-hidden="true"
              className="aspect-square h-auto w-full max-w-[72px] rounded-[3px] border border-line bg-well"
              stroke={icon.color}
            >
              {icon.draw}
            </svg>
            <span className="max-w-full truncate font-mono text-[12px] text-dim">{icon.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Modulation as routing: four sources that move, pointed at four knobs that get moved. */
export function ModulationIcons() {
  return (
    <section
      aria-label="Modulation"
      className="@container flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">Modulation · anything that moves</p>
      <div
        role="img"
        aria-label="Modulation is change. Sources make movement: an LFO, an envelope, a random source and the keyboard. Destinations are the knobs that get moved: pitch, volume, filter cutoff and pan. Point a source at a destination and that knob changes over time."
        className="grid items-center gap-x-4 gap-y-2 @[560px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
      >
        <IconGroup title="Sources · they move" icons={SOURCES} />
        <span className="rotate-90 justify-self-center font-mono text-[20px] leading-none text-violet @[560px]:rotate-0">
          →
        </span>
        <IconGroup title="Destinations · they get moved" icons={DESTINATIONS} />
      </div>
      <p className="m-0 text-[14px] text-dim">
        Point any source at any knob and that knob changes over time. An LFO on volume is tremolo;
        the keyboard on pitch is key tracking.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ key tracking */

const WHITE = [
  { name: 'C', semi: 0 },
  { name: 'D', semi: 2 },
  { name: 'E', semi: 4 },
  { name: 'F', semi: 5 },
  { name: 'G', semi: 7 },
  { name: 'A', semi: 9 },
  { name: 'B', semi: 11 },
  { name: 'C', semi: 12 },
] as const;
/** Black keys, by the white key they sit after. */
const BLACK = [
  { after: 0, semi: 1 },
  { after: 1, semi: 3 },
  { after: 3, semi: 6 },
  { after: 4, semi: 8 },
  { after: 5, semi: 10 },
] as const;
const PRESSED = 4;

/** One octave of keys, each a half-step above the last, with a pitch staircase above. */
export function KeyTrackingDiagram() {
  const x0 = 6;
  const kw = 36;
  const top = 92;
  const bottom = 164;
  const bw = 22;
  const floor = 84;
  const centre: number[] = [];
  WHITE.forEach((k, i) => (centre[k.semi] = x0 + i * kw + kw / 2));
  BLACK.forEach((k) => (centre[k.semi] = x0 + (k.after + 1) * kw));
  const stepY = (semi: number) => 80 - semi * 5;
  // Each tread runs from halfway to the key before to halfway to the key after, so the
  // staircase has no gaps where the keyboard has no black key (E to F, B to C).
  const at = (semi: number) => centre[semi] ?? 0;
  const treads = Array.from({ length: 13 }, (_, semi) => ({
    semi,
    left: semi === 0 ? at(0) - 9 : (at(semi - 1) + at(semi)) / 2,
    right: semi === 12 ? at(12) + 9 : (at(semi) + at(semi + 1)) / 2,
    y: stepY(semi),
  }));
  return (
    <Figure
      title="Key tracking · half-steps"
      layout="one"
      label="One octave of a keyboard, from C up to the next C. Each key, black or white, is one half-step above the one before, numbered 0 to 12. Key tracking turns that into pitch: the staircase above the keys climbs one step per key. The pressed key, E, plays four half-steps above C. Filter key tracking uses the same steps to open the filter for higher notes."
    >
      <div className="grid items-center gap-x-6 gap-y-3 @[640px]:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
        <Pane viewBox="0 0 300 172" max="max-w-[520px]">
          {/* The staircase: one step of pitch per key. */}
          {treads.map((t) => (
            <rect
              key={t.semi}
              x={t.left + 0.75}
              y={t.y}
              width={t.right - t.left - 1.5}
              height={floor - t.y}
              rx={1}
              fill={t.semi === PRESSED ? 'var(--color-amber)' : 'var(--color-step)'}
            />
          ))}
          <text
            x={at(PRESSED)}
            y={stepY(PRESSED) - 5}
            textAnchor="middle"
            fill="var(--color-amber)"
            {...FONT}
            fontWeight="700"
          >
            +4
          </text>
          <text x={6} y={14} fill="var(--color-dim)" {...SMALL}>
            pitch ↑ · E is 4 half-steps above C
          </text>
          {WHITE.map((k, i) => {
            const on = k.semi === PRESSED;
            const x = x0 + i * kw;
            return (
              <g key={`${k.name}${k.semi}`}>
                <rect
                  x={x}
                  y={top}
                  width={kw}
                  height={bottom - top}
                  rx={2}
                  fill={on ? 'var(--color-amber)' : 'var(--color-ink)'}
                  stroke="var(--color-bg)"
                  strokeWidth="1.5"
                />
                <text
                  x={x + kw / 2}
                  y={bottom - 20}
                  textAnchor="middle"
                  fill="var(--color-bg)"
                  {...FONT}
                  fontWeight="700"
                >
                  {k.name}
                </text>
                <text
                  x={x + kw / 2}
                  y={bottom - 7}
                  textAnchor="middle"
                  fill="var(--color-bg)"
                  {...SMALL}
                >
                  {k.semi}
                </text>
              </g>
            );
          })}
          {BLACK.map((k) => {
            const cx = x0 + (k.after + 1) * kw;
            return (
              <g key={k.semi}>
                <rect
                  x={cx - bw / 2}
                  y={top}
                  width={bw}
                  height={42}
                  rx={2}
                  fill="var(--color-well)"
                  stroke="var(--color-bg)"
                  strokeWidth="1"
                />
                <text x={cx} y={top + 35} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
                  {k.semi}
                </text>
              </g>
            );
          })}
        </Pane>
        <div className="flex flex-col gap-2.5 text-[14px] text-dim">
          <p className="m-0">
            <Name>Pitch key tracking.</Name> Every key, black or white, is one half-step up, so each
            key moves the oscillator up one step. Without it, every key would play the same note.
          </p>
          <p className="m-0">
            <Name>Filter key tracking.</Name> The same steps can open the filter a little as you
            play higher, so high notes do not sound muffled next to low ones.
          </p>
        </div>
      </div>
    </Figure>
  );
}
