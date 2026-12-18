/**
 * @file src/components/notes/LayeringDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for "Sound layering": a layered kick and a layered bass as rows of layers,
 * each owning one band on a log frequency axis like the Spectrum device's; and a snare built from
 * three short clips (crack, body, tail) laid out like Arrangement View, then heard as one.
 */

import type { ReactNode } from 'react';
import { Caption, Figure, Name, Pane, SMALL, Tiny, logHz } from './figureKit';

/* ------------------------------------------------------------------ frequency split */

interface Layer {
  name: string;
  job: string;
  lo: number;
  hi: number;
  color: string;
}

/** Layers from the top of the spectrum down, the way the note lists them. */
const KICK: readonly Layer[] = [
  { name: 'Click', job: 'attack', lo: 2000, hi: 8000, color: 'var(--color-green)' },
  { name: 'Body', job: 'punch', lo: 90, hi: 2000, color: 'var(--color-blue)' },
  { name: 'Sub', job: 'weight', lo: 35, hi: 90, color: 'var(--color-orange)' },
];

const BASS: readonly Layer[] = [
  { name: 'Top', job: 'grit', lo: 2500, hi: 10000, color: 'var(--color-green)' },
  { name: 'Mid', job: 'the note', lo: 120, hi: 2500, color: 'var(--color-blue)' },
  { name: 'Sub', job: 'weight, mono', lo: 35, hi: 120, color: 'var(--color-orange)' },
];

const RULER = [
  [20, '20'],
  [100, '100'],
  [1000, '1k'],
  [10000, '10k'],
] as const;

const pct = (hz: number) => `${(logHz(hz) * 100).toFixed(2)}%`;
const short = (hz: number) => (hz >= 1000 ? `${hz / 1000}k` : String(hz));
const spokenHz = (hz: number) => (hz >= 1000 ? `${hz / 1000} kilohertz` : `${hz} hertz`);
const spokenStack = (layers: readonly Layer[]) =>
  layers.map((l) => `${l.name}, ${l.job}, from ${spokenHz(l.lo)} to ${spokenHz(l.hi)}`).join('; ');

/** One stack: a row per layer, each with its band drawn on a shared 20 Hz to 20 kHz axis. */
function BandStack({ layers }: { layers: readonly Layer[] }) {
  return (
    <div className="flex flex-col gap-2 rounded-[3px] bg-well p-3">
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {layers.map((l) => (
          <li key={l.name} className="flex flex-col gap-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className="flex min-w-0 items-baseline gap-1.5 text-[13px]">
                <span
                  aria-hidden="true"
                  className="inline-block size-2 flex-none rounded-[2px]"
                  style={{ background: l.color }}
                />
                <span className="font-semibold text-ink">{l.name}</span>
                <span className="text-dim">{l.job}</span>
              </span>
              <Tiny className="whitespace-nowrap">
                {short(l.lo)}–{short(l.hi)} Hz
              </Tiny>
            </span>
            <span className="relative block h-3 overflow-hidden rounded-[2px] border border-line bg-panel">
              {RULER.slice(1).map(([hz]) => (
                <span
                  key={hz}
                  className="absolute inset-y-0 w-px bg-line"
                  style={{ left: pct(hz) }}
                />
              ))}
              <span
                className="absolute inset-y-0"
                style={{
                  left: pct(l.lo),
                  width: `${((logHz(l.hi) - logHz(l.lo)) * 100).toFixed(2)}%`,
                  background: l.color,
                }}
              />
            </span>
          </li>
        ))}
      </ul>
      <span className="relative block h-4">
        {RULER.map(([hz, text]) => (
          <Tiny
            key={hz}
            className="absolute top-0 whitespace-nowrap"
            style={{ left: pct(hz), transform: hz === 20 ? undefined : 'translateX(-50%)' }}
          >
            {text}
          </Tiny>
        ))}
      </span>
    </div>
  );
}

/** A kick and a bass split into layers, each owning one band of the spectrum. */
export function LayerBandsDiagram() {
  return (
    <Figure
      title="One owner per range · a kick and a bass in layers"
      label={`Two stacks of layers on a frequency axis from 20 hertz to 20 kilohertz, drawn on a log scale like Live's Spectrum device. Each layer owns one band and the bands touch without overlapping. The kick, from the top down: ${spokenStack(KICK)}. The bass, from the top down: ${spokenStack(BASS)}. Where one band ends, the next begins: that is where you high-pass the layer above and low-pass the layer below.`}
    >
      <div className="flex min-w-0 flex-col gap-2">
        <BandStack layers={KICK} />
        <Caption>
          <Name>Kick.</Name> A sine for the weight, a punchy kick for the body and a short click for
          the attack. Often the body and the click come from one top kick, high-passed at about 90
          {'\u00a0'}Hz.
        </Caption>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <BandStack layers={BASS} />
        <Caption>
          <Name>Bass.</Name> A sine owns the sub. The mid layer is high-passed where the sub stops,
          so only one sound lives below 120{'\u00a0'}Hz. The top layer is optional.
        </Caption>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ time split */

/** The drawing covers this many milliseconds. */
const SPAN_MS = 400;
const X0 = 8;
const W = 244;
const RULER_Y = 10;
const STRIP = 13;
const msX = (ms: number) => X0 + (ms / SPAN_MS) * W;

interface Part {
  name: string;
  /** How long the clip is, in ms. */
  length: number;
  color: string;
  /** Level 0…1 at a time in ms. */
  env: (ms: number) => number;
  /** True for noise, which looks ragged; false for a tone, which looks smooth. */
  noisy: boolean;
}

const PARTS: readonly Part[] = [
  {
    name: 'Crack · transient',
    length: 40,
    color: 'var(--color-green)',
    env: (ms) => (ms < 1 ? ms : Math.exp(-(ms - 1) / 6)),
    noisy: true,
  },
  {
    name: 'Body · tone',
    length: 200,
    color: 'var(--color-blue)',
    // A few milliseconds of attack: softened, so only the crack owns the start.
    env: (ms) => (ms < 6 ? (ms / 6) * 0.8 : 0.8 * Math.exp(-(ms - 6) / 50)),
    noisy: false,
  },
  {
    name: 'Tail · noise and room',
    length: SPAN_MS,
    color: 'var(--color-violet)',
    env: (ms) => (ms < 15 ? 0.2 + (ms / 15) * 0.35 : 0.55 * Math.exp(-(ms - 15) / 120)),
    noisy: true,
  },
];

/** A fixed, uneven texture so noise looks like noise and a tone looks smooth. */
const rough = (i: number, noisy: boolean) =>
  noisy
    ? 0.5 + 0.5 * Math.abs(Math.sin(i * 12.9898) * Math.cos(i * 4.1414))
    : 0.9 + 0.1 * Math.abs(Math.sin(i * 0.7));

/** A clip's waveform as Live draws it: mirrored about the middle of the clip. */
function wavePath(part: Part, mid: number, half: number): string {
  const steps = Math.max(24, Math.round((part.length / SPAN_MS) * 240));
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const ms = (i / steps) * part.length;
    const a = half * part.env(ms) * rough(i, part.noisy);
    const x = msX(ms).toFixed(1);
    top.push(`${i ? 'L' : 'M'}${x} ${(mid - a).toFixed(1)}`);
    bottom.unshift(`L${x} ${(mid + a).toFixed(1)}`);
  }
  return `${top.join(' ')} ${bottom.join(' ')} Z`;
}

/** The time ruler over the clips, in milliseconds. */
function MsRuler() {
  return (
    <g {...SMALL} fill="var(--color-dim)">
      {[0, 100, 200, 300, 400].map((ms) => (
        <text
          key={ms}
          x={msX(ms)}
          y={RULER_Y}
          textAnchor={ms === 0 ? 'start' : ms === SPAN_MS ? 'end' : 'middle'}
        >
          {ms === 0 ? '0 ms' : ms}
        </text>
      ))}
    </g>
  );
}

/** One clip: a coloured title strip with its name, and the waveform under it. */
function Clip({
  y,
  length,
  bodyH,
  name,
  color,
  children,
}: {
  y: number;
  length: number;
  bodyH: number;
  name: string;
  color: string;
  children: ReactNode;
}) {
  const w = msX(length) - X0;
  // Live cuts a long name off at the clip's edge; here a short clip has its name beside it.
  const inside = w > 110;
  return (
    <g>
      <rect x={X0} y={y} width={w} height={STRIP + bodyH} rx="1.5" fill="var(--color-panel)" />
      <rect x={X0} y={y} width={w} height={STRIP} rx="1.5" fill={color} />
      <text
        x={inside ? X0 + 3 : X0 + w + 4}
        y={y + 10}
        fill={inside ? 'var(--color-bg)' : color}
        {...SMALL}
      >
        {name}
      </text>
      {children}
    </g>
  );
}

const LANE_BODY = 26;
const LANE_GAP = 4;
const LANES_TOP = 16;
const SUM_BODY = 3 * (STRIP + LANE_BODY) + 2 * LANE_GAP - STRIP;
const SUM_MID = LANES_TOP + STRIP + SUM_BODY / 2;

/** A snare from three clips that each do one job, then the three played together. */
export function LayerTimeDiagram() {
  return (
    <Figure
      title="Transient, body, tail · a snare from three layers"
      label={`Two pictures of a snare over ${SPAN_MS} milliseconds, drawn as audio clips in Arrangement View. First, three layers on their own. The crack is a 40 millisecond clip of noise that is loudest in its first millisecond and gone within about 20: it is the transient. The body is a 200 millisecond tone with a softened start: it rises over 6 milliseconds and falls away over about 150. The tail is noise and room that starts quietly, peaks at 15 milliseconds and rings to the end of the ${SPAN_MS}. Second, the three played together as one clip: the crack makes the start sharp, the body fills the next tenth of a second, and the tail carries the sound out.`}
    >
      <Pane
        viewBox="0 0 260 146"
        caption={
          <>
            <Name>Three layers.</Name> Each clip is only as long as its job. Only the crack has a
            sharp start.
          </>
        }
      >
        <MsRuler />
        {PARTS.map((p, i) => {
          const y = LANES_TOP + i * (STRIP + LANE_BODY + LANE_GAP);
          return (
            <Clip
              key={p.name}
              y={y}
              length={p.length}
              bodyH={LANE_BODY}
              name={p.name}
              color={p.color}
            >
              <path d={wavePath(p, y + STRIP + LANE_BODY / 2, LANE_BODY / 2 - 2)} fill={p.color} />
            </Clip>
          );
        })}
      </Pane>
      <Pane
        viewBox="0 0 260 146"
        caption={
          <>
            <Name>Played together.</Name> One hit: the crack says where, the body says what, the
            tail says how long.
          </>
        }
      >
        <MsRuler />
        <Clip
          y={LANES_TOP}
          length={SPAN_MS}
          bodyH={SUM_BODY}
          name="Snare · 3 layers"
          color="var(--color-dim)"
        >
          {[...PARTS].reverse().map((p) => (
            <path
              key={p.name}
              d={wavePath(p, SUM_MID, SUM_BODY / 2 - 4)}
              fill={p.color}
              fillOpacity="0.8"
            />
          ))}
          <g {...SMALL}>
            <text x={msX(12)} y={SUM_MID - 40} fill="var(--color-green)">
              crack
            </text>
            <text x={msX(60)} y={SUM_MID - 26} fill="var(--color-blue)">
              body
            </text>
            <text x={msX(200)} y={SUM_MID - 12} fill="var(--color-violet)">
              tail
            </text>
          </g>
        </Clip>
      </Pane>
    </Figure>
  );
}
