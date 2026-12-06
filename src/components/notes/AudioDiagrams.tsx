/**
 * @file src/components/notes/AudioDiagrams.tsx
 * @author Asifur Rahman
 * @description Static diagrams for the "Audio basics" notes: waves, harmonics, sample rate,
 * headroom, panning and phase.
 *
 * Each figure is one `role="img"` with a full description in `aria-label`; the drawings and
 * captions inside it are for sighted readers. SVG text is kept to a few short labels so it stays
 * legible at 375px.
 */

import type { ReactNode } from 'react';
import { harmonics, wavePath, type Wave } from '@/theory/synth';

const FONT = { fontFamily: 'var(--font-mono)', fontSize: 12 } as const;

/** A sine path: `cycles` cycles across `w` from `x0`, centred on `cy`. Negative `amp` flips it. */
function sinePath(x0: number, w: number, cy: number, amp: number, cycles: number): string {
  const steps = Math.max(96, Math.round(cycles * 48));
  const out: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + t * w;
    const y = cy - amp * Math.sin(2 * Math.PI * cycles * t);
    out.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return out.join(' ');
}

const GRID = {
  two: 'grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-5',
  four: 'grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-5',
  one: 'flex flex-col gap-3',
} as const;

function Figure({
  title,
  label,
  layout = 'two',
  children,
}: {
  title: string;
  label: string;
  layout?: keyof typeof GRID;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">{title}</p>
      <div role="img" aria-label={label} className={GRID[layout]}>
        {children}
      </div>
    </section>
  );
}

function Pane({
  viewBox,
  caption,
  children,
}: {
  viewBox: string;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <svg viewBox={viewBox} aria-hidden="true" className="h-auto w-full max-w-[360px]">
        {children}
      </svg>
      <p className="m-0 text-[14px] text-dim">{caption}</p>
    </div>
  );
}

const Axis = ({ x1, x2, y }: { x1: number; x2: number; y: number }) => (
  <path d={`M${x1} ${y} H${x2}`} stroke="var(--color-line)" strokeWidth="1.5" />
);

/** A dimension line with end ticks, for wavelength. */
const Span = ({ x1, x2, y, text }: { x1: number; x2: number; y: number; text: string }) => (
  <g>
    <path
      d={`M${x1} ${y} H${x2} M${x1} ${y - 5} V${y + 5} M${x2} ${y - 5} V${y + 5}`}
      stroke="var(--color-ink)"
      strokeWidth="1.5"
    />
    <text x={(x1 + x2) / 2} y={y + 18} textAnchor="middle" fill="var(--color-ink)" {...FONT}>
      {text}
    </text>
  </g>
);

/** One slow cycle with amplitude and wavelength marked, next to a faster wave. */
export function WaveDiagram() {
  const cy = 60;
  const amp = 44;
  return (
    <Figure
      title="A sound wave"
      label="Two sound waves over the same time. A low note makes one long cycle: its height is the amplitude, heard as loudness, and the length of one cycle is the wavelength. A higher note fits four shorter cycles into the same time at the same amplitude."
    >
      <Pane
        viewBox="0 0 260 150"
        caption="Low note: one long, slow cycle. Height is amplitude (loudness); the length of one cycle is the wavelength."
      >
        <Axis x1={40} x2={252} y={cy} />
        <path
          d={`M28 ${cy - amp} H95`}
          stroke="var(--color-faint)"
          strokeWidth="1.5"
          strokeDasharray="3 4"
        />
        <path
          d={`M28 ${cy - amp} V${cy} M23 ${cy - amp} H33 M23 ${cy} H33`}
          stroke="var(--color-ink)"
          strokeWidth="1.5"
        />
        <text
          x={16}
          y={cy - amp / 2}
          textAnchor="middle"
          fill="var(--color-ink)"
          transform={`rotate(-90 16 ${cy - amp / 2})`}
          {...FONT}
        >
          amplitude
        </text>
        <path
          d={sinePath(40, 212, cy, amp, 1)}
          fill="none"
          stroke="var(--color-green)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <Span x1={40} x2={252} y={cy + amp + 16} text="wavelength" />
      </Pane>
      <Pane
        viewBox="0 0 260 150"
        caption="Higher note: more cycles in the same time, so each one is shorter. Same height, so the same loudness."
      >
        <Axis x1={40} x2={252} y={cy} />
        <path
          d={sinePath(40, 212, cy, amp, 4)}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <Span x1={40} x2={93} y={cy + amp + 16} text="wavelength" />
      </Pane>
    </Figure>
  );
}

const WAVES: readonly { wave: Wave; name: string; text: string }[] = [
  { wave: 'sine', name: 'Sine', text: 'The fundamental only.' },
  { wave: 'triangle', name: 'Triangle', text: 'Odd harmonics, very quiet.' },
  { wave: 'square', name: 'Square', text: 'Odd harmonics, louder.' },
  { wave: 'sawtooth', name: 'Saw', text: 'Every harmonic.' },
];

/** Each basic waveform above bars for its first twelve harmonics. */
export function HarmonicsDiagram() {
  return (
    <Figure
      title="Waveforms and their harmonics"
      layout="four"
      label="Four waveforms with bars for their first twelve harmonics, the fundamental first. Sine has the fundamental only. Triangle has odd harmonics that fade very fast. Square has odd harmonics, each quieter than the last. Saw has every harmonic, each quieter than the last."
    >
      {WAVES.map(({ wave, name, text }) => (
        <Pane
          key={wave}
          viewBox="0 0 240 160"
          caption={
            <>
              <strong className="font-semibold text-ink">{name}.</strong> {text}
            </>
          }
        >
          {/* Inset a little, so the stroke is never cut off at the edge of the drawing. */}
          <g transform="translate(4 0) scale(0.58)">
            <path
              d={wavePath(wave)}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
          <Axis x1={0} x2={240} y={152} />
          {harmonics(wave, 12).map((level, i) => {
            const h = level > 0 ? Math.max(2.5, level * 64) : 0;
            return (
              <rect
                key={i}
                x={4 + i * 20}
                y={152 - h}
                width={12}
                height={h}
                rx={1.5}
                fill={i === 0 ? 'var(--color-amber)' : 'var(--color-green)'}
              />
            );
          })}
        </Pane>
      ))}
    </Figure>
  );
}

/** Sample dots on a slow wave, and on a wave at the two-samples-per-cycle limit. */
export function SampleRateDiagram() {
  const cy = 62;
  const amp = 44;
  const pane = (cycles: number, times: number[], color: string) => (
    <>
      <Axis x1={10} x2={250} y={cy} />
      <path
        d={sinePath(10, 240, cy, amp, cycles)}
        fill="none"
        stroke="var(--color-faint)"
        strokeWidth="2"
      />
      {times.map((t) => {
        const x = 10 + t * 240;
        const y = cy - amp * Math.sin(2 * Math.PI * cycles * t);
        return (
          <g key={t}>
            <path d={`M${x} ${cy} V${y}`} stroke={color} strokeWidth="1.5" />
            <circle cx={x} cy={y} r={3.5} fill={color} />
          </g>
        );
      })}
    </>
  );
  // 12 samples per cycle over two cycles; then 2 per cycle (at the peaks) over six cycles.
  const dense = Array.from({ length: 24 }, (_, j) => (j + 0.5) / 24);
  const limit = Array.from({ length: 12 }, (_, j) => (j * 0.5 + 0.25) / 6);
  return (
    <Figure
      title="Sample rate"
      label="A wave measured as samples. On a low wave, each dot is one sample of its level, many per cycle. On a high wave, there are only two samples per cycle, one at each peak and trough: the limit, which is why the highest frequency a file can store is half its sample rate."
    >
      <Pane
        viewBox="0 0 260 124"
        caption="Each dot is one sample, a snapshot of the wave's level. At 44.1 kHz there are 44,100 every second."
      >
        {pane(2, dense, 'var(--color-blue)')}
      </Pane>
      <Pane
        viewBox="0 0 260 124"
        caption="A wave needs at least two samples per cycle, so the highest frequency a file holds is half its sample rate: 22,050 Hz at 44.1 kHz."
      >
        {pane(6, limit, 'var(--color-amber)')}
      </Pane>
    </Figure>
  );
}

const METERS: readonly { name: string; db: number; color: string }[] = [
  { name: 'One track', db: -12, color: 'var(--color-green)' },
  { name: 'Main, before mastering', db: -6, color: 'var(--color-green)' },
  { name: 'Master, after Limiter', db: -1, color: 'var(--color-amber)' },
];
const FLOOR_DB = -36;
/** dBFS to a CSS percentage along the meter: FLOOR_DB at 0%, 0 dBFS at 100%. */
const pct = (db: number) => `${((db - FLOOR_DB) / -FLOOR_DB) * 100}%`;
/** A dB figure with a typographic minus, as in the rest of the site's copy. */
const minus = (db: number) => (db < 0 ? `−${-db}` : String(db));

/** Three peak meters on a dBFS scale, with the headroom left above each. */
export function HeadroomDiagram() {
  return (
    <Figure
      title="Peaks and headroom"
      layout="one"
      label="Peak meters on a dBFS scale from −36 to 0. One track peaks around −12 dBFS. The Main track peaks around −6 dBFS before mastering, leaving 6 dB of headroom. After the Limiter, the master peaks at −1 dB true peak. Above 0 dBFS the audio clips."
    >
      {METERS.map((m) => (
        <div key={m.name} className="flex flex-col gap-1.5">
          <p className="m-0 flex justify-between gap-3 text-[14px]">
            <span>{m.name}</span>
            <span className="font-mono text-dim">{minus(m.db)} dBFS</span>
          </p>
          <div className="relative h-3.5 overflow-hidden rounded-[3px] bg-well">
            <div
              className="absolute inset-y-0 left-0"
              style={{ width: pct(m.db), background: m.color }}
            />
            <div
              className="absolute inset-y-0 right-0 border-l border-dashed border-faint"
              style={{ left: pct(m.db) }}
            />
            <div className="absolute inset-y-0 right-0 w-[3px] bg-orange" />
          </div>
        </div>
      ))}
      <div className="relative h-5 font-mono text-[12px] text-dim">
        {[-36, -24, -12, -6, 0].map((db) => (
          <span
            key={db}
            className="absolute top-0 -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
            style={{ left: pct(db) }}
          >
            {minus(db)}
          </span>
        ))}
      </div>
      <p className="m-0 text-[14px] text-dim">
        The gap between a peak and 0 dBFS is your headroom. The orange line at 0 is the top: past
        it, the audio clips.
      </p>
    </Figure>
  );
}

const PANS: readonly { name: string; from: number; to: number; color: string }[] = [
  { name: 'Kick', from: 0, to: 0, color: 'var(--color-amber)' },
  { name: 'Bass', from: 0, to: 0, color: 'var(--color-amber)' },
  { name: 'Lead vocal', from: 0, to: 0, color: 'var(--color-amber)' },
  { name: 'Snare, clap', from: 0, to: 0, color: 'var(--color-amber)' },
  { name: 'Hats', from: 0.3, to: 0.3, color: 'var(--color-blue)' },
  { name: 'Percussion', from: -0.45, to: -0.45, color: 'var(--color-blue)' },
  { name: 'Chords, pads', from: -0.6, to: 0.6, color: 'var(--color-green)' },
  { name: 'Reverb return', from: -0.95, to: 0.95, color: 'var(--color-violet)' },
];
/** Pan from −1 (hard left) to +1 (hard right) as a CSS left position. */
const panPct = (p: number) => `${((p + 1) / 2) * 100}%`;

/** Where parts of a typical mix sit between left and right. */
export function PanDiagram() {
  return (
    <Figure
      title="A typical stereo picture"
      layout="one"
      label="Where parts of a typical mix sit between left and right. Kick, bass, lead vocal and snare sit in the centre. Hats sit a little right and percussion a little left. Chords and pads spread wide, and the reverb return is widest."
    >
      <div className="grid grid-cols-[minmax(0,110px)_1fr] items-center gap-x-3 gap-y-2">
        <span />
        <span className="flex justify-between font-mono text-[12px] text-dim">
          <span>L</span>
          <span>C</span>
          <span>R</span>
        </span>
        {PANS.map((p) => (
          <div key={p.name} className="contents">
            <span className="truncate text-[14px]">{p.name}</span>
            <span className="relative h-4 rounded-[3px] bg-well">
              <span className="absolute inset-y-0 left-1/2 w-px bg-line" />
              <span
                className="absolute top-1/2 h-2.5 min-w-2.5 -translate-x-[5px] -translate-y-1/2 rounded-full"
                style={{
                  left: panPct(p.from),
                  width: `calc(${((p.to - p.from) / 2) * 100}% + 10px)`,
                  background: p.color,
                }}
              />
            </span>
          </div>
        ))}
      </div>
      <p className="m-0 text-[14px] text-dim">
        The low end (kick and bass) stays in the centre and in mono. Width comes from the parts
        around them.
      </p>
    </Figure>
  );
}

/** Two copies of a wave adding up, and cancelling when one is flipped. */
export function PhaseDiagram() {
  const rows = (flip: boolean) => (
    <>
      <g fill="var(--color-dim)" {...FONT}>
        <text x={0} y={28}>
          A
        </text>
        <text x={0} y={70}>
          B
        </text>
        <text x={0} y={130}>
          A+B
        </text>
      </g>
      <path
        d={sinePath(40, 196, 24, 14, 2)}
        fill="none"
        stroke="var(--color-blue)"
        strokeWidth="2.5"
      />
      <path
        d={sinePath(40, 196, 66, flip ? -14 : 14, 2)}
        fill="none"
        stroke="var(--color-pink)"
        strokeWidth="2.5"
      />
      <path d="M40 94 H236" stroke="var(--color-line)" strokeWidth="1.5" strokeDasharray="3 4" />
      <path
        d={flip ? 'M40 126 H236' : sinePath(40, 196, 126, 28, 2)}
        fill="none"
        stroke="var(--color-amber)"
        strokeWidth="3"
      />
    </>
  );
  return (
    <Figure
      title="Phase and polarity"
      label="Two copies of the same wave. When they line up, they add together into one wave twice the height, about 6 dB louder. When one copy is flipped to opposite polarity, they cancel into a flat line: silence."
    >
      <Pane viewBox="0 0 240 160" caption="Lined up: they add together, about 6 dB louder.">
        {rows(false)}
      </Pane>
      <Pane
        viewBox="0 0 240 160"
        caption="One flipped (opposite polarity): they cancel to silence."
      >
        {rows(true)}
      </Pane>
    </Figure>
  );
}
