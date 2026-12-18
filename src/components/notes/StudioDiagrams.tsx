/**
 * @file src/components/notes/StudioDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for the Sound design, House and Audio basics notes that had none: sidechain
 * ducking, phrases, isolating a reference with EQ, file sizes, audio against MIDI, buffer size and
 * speaker placement.
 *
 * Numbers in them are worked out here from the same facts the notes state, not typed in.
 */

import { FREQ_LANES } from '@/content/synths';
import { Caption, Figure, Name, Pane, SMALL, Tiny, logHz, sampleBars } from './figureKit';

/* ------------------------------------------------------------------ sidechain */

/** Bass level from one kick to the next (0…1): pushed down at the hit, then it climbs back. */
const recover = (since: number) => 1 - 0.78 * Math.exp(-since * 5);

/**
 * The bass level through one bar, as a path. Each beat is drawn on its own and joined to the
 * next with a straight drop, so the duck at each kick is truly vertical and the bar does not
 * end on a drop that has no kick.
 */
function duckPath(x0: number, w: number, floor: number, h: number): string {
  const out: string[] = [];
  for (let beat = 0; beat < 4; beat++) {
    for (let i = 0; i <= 40; i++) {
      const x = x0 + ((beat + i / 40) * w) / 4;
      out.push(
        `${out.length ? 'L' : 'M'}${x.toFixed(1)} ${(floor - h * recover(i / 40)).toFixed(1)}`,
      );
    }
  }
  return out.join(' ');
}

/** The compressor's sidechain: the kick turns the bass down each time it hits. */
export function SidechainDiagram() {
  const x0 = 44;
  const w = 206;
  const curve = duckPath(x0, w, 110, 54);
  return (
    <Figure
      title="Sidechain · the bass ducks under the kick"
      label="One bar with a kick on each of the four beats. Under it, the level of the bass: it drops sharply each time the kick hits and climbs back up before the next kick. Beside it, the routing: the Compressor sits on the bass track, and its sidechain input listens to the kick track."
    >
      <Pane
        viewBox="0 0 260 130"
        caption={
          <>
            <Name>The pumping feel.</Name> Each kick pushes the bass down for a moment, so the two
            do not fight for the same low end.
          </>
        }
      >
        <g fill="var(--color-dim)" {...SMALL}>
          <text x={4} y={27}>
            kick
          </text>
          <text x={4} y={86}>
            bass
          </text>
        </g>
        <rect x={x0} y={12} width={w} height={24} rx="2" fill="var(--color-well)" />
        <rect x={x0} y={52} width={w} height={60} rx="2" fill="var(--color-well)" />
        {[0, 1, 2, 3].map((beat) => (
          <g key={beat}>
            <rect
              x={x0 + (beat * w) / 4 + 1}
              y={15}
              width={15}
              height={18}
              rx="2"
              fill="var(--color-amber)"
            />
            <path
              d={`M${x0 + (beat * w) / 4 + 1} 36 V52`}
              stroke="var(--color-amber)"
              strokeDasharray="2 3"
            />
          </g>
        ))}
        <path
          d={`${curve} L${x0 + w} 112 L${x0} 112 Z`}
          fill="var(--color-orange)"
          fillOpacity="0.2"
        />
        <path
          d={curve}
          fill="none"
          stroke="var(--color-orange)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <g fill="var(--color-dim)" {...SMALL}>
          {['1', '1.2', '1.3', '1.4'].map((b, i) => (
            <text key={b} x={x0 + (i * w) / 4} y={126}>
              {b}
            </text>
          ))}
        </g>
      </Pane>
      <div className="flex min-w-0 flex-col gap-2">
        {/* A label column and a chain column: if the chain wraps, it wraps under its first device. */}
        <div className="grid grid-cols-[52px_minmax(0,1fr)] items-center gap-x-1.5 gap-y-1.5 rounded-[3px] bg-well p-3">
          <Tiny>KICK</Tiny>
          <span className="justify-self-start rounded-[3px] bg-amber px-2.5 py-1.5 text-[13px] font-semibold text-bg">
            Drum Rack
          </span>
          <div
            className="col-start-2 font-mono text-[12px] leading-none text-amber"
            aria-hidden="true"
          >
            ↓ <span className="text-dim">Sidechain · Audio From: Kick</span>
          </div>
          <Tiny>BASS</Tiny>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-[3px] bg-orange px-2.5 py-1.5 text-[13px] font-semibold text-bg">
              Bass synth
            </span>
            {/* The arrow travels with the device it points at, never left hanging at a line end. */}
            <span className="inline-flex flex-none items-center gap-1.5">
              <span aria-hidden="true" className="font-mono text-[13px] text-dim">
                →
              </span>
              <span className="rounded-[3px] border border-orange px-2.5 py-1.5 text-[13px] font-semibold">
                Compressor
              </span>
            </span>
          </div>
        </div>
        <Caption>
          <Name>The routing.</Name> The Compressor sits on the bass. Open its Sidechain section and
          choose the kick track in Audio From, so the kick decides when it clamps down.
        </Caption>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ phrasing */

const PHRASE_BARS = 32;
const PHRASE_LAYERS: readonly {
  name: string;
  color: string;
  on: readonly (readonly [number, number])[];
  ramp?: boolean;
}[] = [
  { name: 'Kick and bass', color: 'var(--color-amber)', on: [[0, 32]] },
  { name: 'Percussion', color: 'var(--color-blue)', on: [[8, 32]] },
  { name: 'Synth', color: 'var(--color-violet)', on: [[16, 32]] },
  {
    name: 'Drum fill',
    color: 'var(--color-pink)',
    on: [
      [7, 8],
      [15, 16],
      [23, 24],
    ],
  },
  { name: 'Build-up', color: 'var(--color-green)', on: [[24, 32]], ramp: true },
];
const bar = (n: number) => `${(n / PHRASE_BARS) * 100}%`;

/** Four 8-bar phrases, with something changing at each boundary. */
export function PhraseDiagram() {
  return (
    <Figure
      title="Phrasing · something changes every 8 bars"
      layout="one"
      label="Thirty-two bars as four phrases of eight. The kick and bass play throughout. Percussion comes in at bar 9, the start of the second phrase, and a synth comes in at bar 17, the start of the third. A short drum fill sits in the last bar of each of the first three phrases. The last phrase, bars 25 to 32, is a build-up that rises towards the next big moment."
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5 gap-y-1">
        <span />
        <div className="flex">
          {[1, 9, 17, 25].map((n) => (
            <span
              key={n}
              className="w-1/4 border-l border-amber pb-1 pl-1 font-mono text-[11px] leading-tight text-dim"
            >
              <span className="@[520px]:hidden">{n}</span>
              <span className="hidden @[520px]:inline">
                Bars {n} to {n + 7}
              </span>
            </span>
          ))}
        </div>
        {PHRASE_LAYERS.map((layer) => (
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
                    left: `calc(${bar(from)} + 1px)`,
                    width: `calc(${bar(to - from)} - 2px)`,
                    background: layer.color,
                    clipPath: layer.ramp ? 'polygon(0 100%, 100% 0, 100% 100%)' : undefined,
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <Caption>
        <Name>Change at the boundary.</Name> A part comes in at the start of a phrase, a short fill
        marks the end of one, and a build-up fills the last phrase before the next big moment. This
        is one example; the parts are yours to choose.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ isolating a reference */

const BAND = { x0: 58, x1: 250, top: 10, row: 14 } as const;
const bandX = (hz: number) => BAND.x0 + logHz(hz) * (BAND.x1 - BAND.x0);
const BAND_BOTTOM = BAND.top + FREQ_LANES.length * BAND.row;

/** The parts of a track on a frequency axis, with one side of an EQ cut removed. */
function BandsPane({ id, cut, keep }: { id: string; cut: number; keep: 'below' | 'above' }) {
  const x = bandX(cut);
  const kept = keep === 'below' ? { x: BAND.x0, w: x - BAND.x0 } : { x, w: BAND.x1 - x };
  const lanes = (opacity: number) =>
    FREQ_LANES.map((lane, i) => (
      <rect
        key={lane.name}
        x={bandX(lane.lo)}
        y={BAND.top + i * BAND.row + 2}
        width={bandX(lane.hi) - bandX(lane.lo)}
        height={BAND.row - 4}
        rx="2"
        fill={lane.color}
        fillOpacity={opacity}
      />
    ));
  return (
    <>
      <clipPath id={id}>
        <rect x={kept.x} y={BAND.top} width={kept.w} height={BAND_BOTTOM - BAND.top} />
      </clipPath>
      <rect
        x={BAND.x0}
        y={BAND.top}
        width={BAND.x1 - BAND.x0}
        height={BAND_BOTTOM - BAND.top}
        rx="2"
        fill="var(--color-well)"
      />
      <rect
        x={kept.x}
        y={BAND.top}
        width={kept.w}
        height={BAND_BOTTOM - BAND.top}
        fill="var(--color-raised)"
      />
      {/* Every part, faint; then the part of each that survives the cut, at full strength. */}
      {lanes(0.18)}
      <g clipPath={`url(#${id})`}>{lanes(1)}</g>
      {FREQ_LANES.map((lane, i) => (
        <text
          key={lane.name}
          x={BAND.x0 - 6}
          y={BAND.top + i * BAND.row + 11}
          textAnchor="end"
          fill="var(--color-dim)"
          {...SMALL}
        >
          {lane.name}
        </text>
      ))}
      <path
        d={`M${x} ${BAND.top - 4} V${BAND_BOTTOM + 4}`}
        stroke="var(--color-amber)"
        strokeWidth="2"
      />
      <g fill="var(--color-dim)" {...SMALL}>
        <text x={BAND.x0} y={BAND_BOTTOM + 16}>
          20 Hz
        </text>
        <text x={bandX(1000)} y={BAND_BOTTOM + 16} textAnchor="middle">
          1k
        </text>
        <text x={BAND.x1} y={BAND_BOTTOM + 16} textAnchor="end">
          20k
        </text>
      </g>
      <text
        x={x}
        y={BAND_BOTTOM + 16}
        textAnchor="middle"
        fill="var(--color-amber)"
        {...SMALL}
        fontWeight="700"
      >
        {cut}
      </text>
    </>
  );
}

/** EQ Eight used as a pair of ears: keep only the lows, or everything but the lows. */
export function IsolateWithEqDiagram() {
  return (
    <Figure
      title="EQ Eight as a pair of ears"
      label="Rough frequency ranges of a track's parts: kick and bass lowest, chords and vocal in the middle, clap higher and hats at the top. With a low-pass at about 150 hertz, only the kick and the bottom of the bass are left. With a low-cut at about 200 hertz, the kick and most of the bass are gone and the chords, vocal, clap and hats are left."
      note="The ranges are a rough guide, the same ones as the frequency map on the Synths page."
    >
      <Pane
        viewBox="0 0 260 116"
        caption={
          <>
            <Name>Low-pass at about 150 Hz.</Name> Only the kick and the bass are left.
          </>
        }
      >
        <BandsPane id="notes-keep-low" cut={150} keep="below" />
      </Pane>
      <Pane
        viewBox="0 0 260 116"
        caption={
          <>
            <Name>Low-cut at about 200 Hz.</Name> The hats, vocals and chords are left.
          </>
        }
      >
        <BandsPane id="notes-keep-high" cut={200} keep="above" />
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ file formats */

/** One stereo minute at 44.1 kHz and 24-bit, in megabytes (1 MB = 1,000,000 bytes). */
const WAV_MB = (44100 * 3 * 2 * 60) / 1e6;
/** One minute of 320 kbps MP3. */
const MP3_MB = ((320000 / 8) * 60) / 1e6;
const FORMATS = [
  {
    name: 'WAV or AIFF',
    kind: 'Uncompressed',
    mb: WAV_MB,
    text: 'Every sample, stored as it is.',
    color: 'var(--color-green)',
  },
  {
    name: 'FLAC',
    kind: 'Lossless',
    mb: WAV_MB / 2,
    text: 'Every sample, packed to roughly half.',
    color: 'var(--color-blue)',
  },
  {
    name: 'MP3 320 kbps',
    kind: 'Lossy',
    mb: MP3_MB,
    text: 'Detail removed for good.',
    color: 'var(--color-orange)',
  },
] as const;
const mb = (n: number) => (n >= 10 ? n.toFixed(0) : n.toFixed(1));

/** How big one stereo minute is in each kind of file. */
export function FileSizeDiagram() {
  return (
    <Figure
      title="One stereo minute · 44.1 kHz, 24-bit"
      layout="one"
      label={`The size of one stereo minute of audio in three kinds of file. Uncompressed WAV or AIFF: about ${mb(WAV_MB)} megabytes, every sample stored as it is. Lossless FLAC: roughly half that, about ${mb(WAV_MB / 2)} megabytes, and it unpacks to identical audio. Lossy MP3 at 320 kilobits per second: about ${mb(MP3_MB)} megabytes, with detail removed for good.`}
    >
      <div className="flex flex-col gap-2.5">
        {FORMATS.map((f) => (
          <div key={f.name} className="flex flex-col gap-1">
            <p className="m-0 flex flex-wrap items-baseline justify-between gap-x-3 text-[14px]">
              <span>
                <Name>{f.name}</Name> <span className="text-dim">· {f.kind}</span>
              </span>
              <span className="font-mono text-[13px] text-dim">about {mb(f.mb)} MB</span>
            </p>
            <div className="h-3.5 overflow-hidden rounded-[3px] bg-well">
              <div
                className="h-full rounded-[3px]"
                style={{ width: `${(f.mb / WAV_MB) * 100}%`, background: f.color }}
              />
            </div>
            <p className="m-0 text-[13px] text-dim">{f.text}</p>
          </div>
        ))}
      </div>
      <Caption>
        The FLAC figure is a typical one: how small it gets depends on the music. The WAV and MP3
        sizes follow from the numbers and do not.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ audio vs MIDI */

const CLIP_WAVE = sampleBars(58, [0, 0.25, 0.5, 0.75], 0.09);
/** Notes of a small MIDI clip: row from the top, start step, length in steps, velocity 0…1. */
const CLIP_NOTES = [
  { row: 4, start: 0, len: 3, vel: 1 },
  { row: 2, start: 3, len: 2, vel: 0.6 },
  { row: 4, start: 6, len: 2, vel: 0.8 },
  { row: 1, start: 8, len: 3, vel: 1 },
  { row: 3, start: 10, len: 2, vel: 0.55 },
  { row: 5, start: 12, len: 3, vel: 0.75 },
] as const;

/** An audio clip (a waveform) beside a MIDI clip (notes and velocities). */
export function AudioVsMidiDiagram() {
  const step = 236 / 16;
  return (
    <Figure
      title="An audio clip and a MIDI clip"
      label="Two clips side by side. The audio clip shows a waveform: a recording, where what you hear is what is stored. The MIDI clip shows notes on a grid, each with a pitch, a length and a velocity line under it. It makes no sound until an instrument plays it."
    >
      <Pane
        viewBox="0 0 260 120"
        caption={
          <>
            <Name>Audio</Name> is a recording. It shows a waveform, and what you hear is what is
            stored.
          </>
        }
      >
        <rect x={12} y={8} width={236} height={104} rx="3" fill="var(--color-well)" />
        <path d="M12 11 a3 3 0 0 1 3 -3 h230 a3 3 0 0 1 3 3 v11 h-236 Z" fill="var(--color-blue)" />
        <text x={18} y={19} fill="var(--color-bg)" {...SMALL} fontWeight="700">
          Vocal take
        </text>
        {CLIP_WAVE.map((level, i) => (
          <path
            key={i}
            d={`M${16 + i * 4} ${67 - level * 36} V${67 + level * 36}`}
            stroke="var(--color-blue)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ))}
      </Pane>
      <Pane
        viewBox="0 0 260 120"
        caption={
          <>
            <Name>MIDI</Name> is notes on a grid: pitch, length and velocity. It needs an instrument
            to make a sound.
          </>
        }
      >
        <rect x={12} y={8} width={236} height={104} rx="3" fill="var(--color-well)" />
        <path d="M12 11 a3 3 0 0 1 3 -3 h230 a3 3 0 0 1 3 3 v11 h-236 Z" fill="var(--color-pink)" />
        <text x={18} y={19} fill="var(--color-bg)" {...SMALL} fontWeight="700">
          Bass notes
        </text>
        {[4, 8, 12].map((s) => (
          <path key={s} d={`M${12 + s * step} 22 V112`} stroke="var(--color-line)" />
        ))}
        <path d="M12 82 H248" stroke="var(--color-line)" />
        {CLIP_NOTES.map((n) => {
          const x = 12 + n.start * step;
          return (
            <g key={n.start}>
              <rect
                x={x + 1}
                y={26 + n.row * 8.5}
                width={n.len * step - 2}
                height={7}
                rx="1.5"
                fill="var(--color-pink)"
              />
              <path
                d={`M${x + 3} 109 V${109 - n.vel * 22}`}
                stroke="var(--color-pink)"
                strokeWidth="2"
              />
              <circle cx={x + 3} cy={109 - n.vel * 22} r={2.6} fill="var(--color-pink)" />
            </g>
          );
        })}
        <text x={244} y={92} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
          velocity
        </text>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ buffer size */

const RATE = 48000;
const BUFFERS = [64, 128, 256, 512, 1024] as const;
const blockMs = (samples: number) => (samples / RATE) * 1000;
const LONGEST = blockMs(1024);
const FEELS_INSTANT_MS = 10;
const JOB: Partial<Record<(typeof BUFFERS)[number], string>> = {
  64: 'Recording',
  128: 'Recording',
  512: 'Mixing',
  1024: 'Mixing',
};

/** The delay of one block at each buffer size, against the 10 ms that feels instant. */
export function BufferSizeDiagram() {
  return (
    <Figure
      title="Buffer size · the delay of one block at 48 kHz"
      layout="one"
      label={`The delay of one block of audio at 48 kilohertz for five buffer sizes: ${BUFFERS.map((b) => `${b} samples is about ${blockMs(b).toFixed(1)} milliseconds`).join(', ')}. A line at 10 milliseconds marks where a delay stops feeling instant. 64 and 128 samples are for recording; 512 and 1024 are for mixing.`}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5">
        {BUFFERS.map((b) => {
          const ms = blockMs(b);
          const job = JOB[b];
          return (
            <div key={b} className="contents">
              <span className="font-mono text-[13px] font-bold">{b}</span>
              <div className="relative h-5 rounded-[3px] bg-well">
                <div
                  className="h-full rounded-[3px]"
                  style={{
                    width: `${(ms / LONGEST) * 100}%`,
                    background:
                      ms < FEELS_INSTANT_MS ? 'var(--color-green)' : 'var(--color-orange)',
                  }}
                />
                <span
                  className="absolute inset-y-[-3px] w-px bg-ink"
                  style={{ left: `${(FEELS_INSTANT_MS / LONGEST) * 100}%` }}
                />
              </div>
              <span className="flex flex-col items-end leading-tight">
                <span className="font-mono text-[13px] text-ink">{ms.toFixed(1)} ms</span>
                <Tiny>{job ?? ' '}</Tiny>
              </span>
            </div>
          );
        })}
        <span />
        <div className="relative h-4">
          <Tiny
            className="absolute top-0 -translate-x-1/2 whitespace-nowrap"
            style={{ left: `${(FEELS_INSTANT_MS / LONGEST) * 100}%` }}
          >
            10 ms
          </Tiny>
        </div>
        <span />
      </div>
      <Caption>
        <Name>Smaller is faster and harder on the CPU.</Name> Under about 10 ms feels instant. These
        are one block each; input and output both add their share, so the round trip you hear is
        longer.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ speaker placement */

/** Top and side views of a listening position. */
export function SpeakerTriangleDiagram() {
  // An equilateral triangle: speakers 84 apart, the listener 84 from each.
  const left = { x: 88, y: 46 };
  const right = { x: 172, y: 46 };
  const you = { x: 130, y: 46 + 84 * Math.sin(Math.PI / 3) };
  const speaker = (p: { x: number; y: number }, turn: number) => (
    <g transform={`rotate(${turn} ${p.x} ${p.y})`}>
      <rect
        x={p.x - 12}
        y={p.y - 9}
        width={24}
        height={18}
        rx="2"
        fill="var(--color-raised)"
        stroke="var(--color-ink)"
        strokeWidth="1.5"
      />
      <path d={`M${p.x - 7} ${p.y + 9} H${p.x + 7}`} stroke="var(--color-amber)" strokeWidth="3" />
    </g>
  );
  const tick = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const nx = (-(b.y - a.y) / len) * 4;
    const ny = ((b.x - a.x) / len) * 4;
    return (
      <path
        d={`M${mx - nx} ${my - ny} L${mx + nx} ${my + ny}`}
        stroke="var(--color-amber)"
        strokeWidth="1.5"
      />
    );
  };
  return (
    <Figure
      title="Where to sit, where to put the speakers"
      label="Two views of a listening position. From above: the two speakers and your head are the three corners of a triangle with equal sides, the speakers are turned in to point at you, they stand away from the front wall, and the whole triangle is centred between the side walls. From the side: the speaker is raised on a stand so that its tweeter is level with your ear."
    >
      <Pane
        viewBox="0 0 260 150"
        caption={
          <>
            <Name>From above.</Name> Your head and the two speakers are the corners of an
            equal-sided triangle, away from the wall and centred in the room.
          </>
        }
      >
        <rect
          x={22}
          y={8}
          width={216}
          height={134}
          rx="3"
          fill="var(--color-well)"
          stroke="var(--color-line)"
          strokeWidth="2"
        />
        <text x={130} y={22} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
          front wall
        </text>
        <path
          d={`M${left.x} ${left.y} L${right.x} ${right.y} L${you.x} ${you.y} Z`}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        {tick(left, right)}
        {tick(left, you)}
        {tick(right, you)}
        {speaker(left, -30)}
        {speaker(right, 30)}
        <circle cx={you.x} cy={you.y} r={9} fill="var(--color-ink)" />
        <path
          d={`M${you.x - 3.5} ${you.y - 8} L${you.x} ${you.y - 13} L${you.x + 3.5} ${you.y - 8} Z`}
          fill="var(--color-ink)"
        />
        <text x={168} y={96} fill="var(--color-ink)" {...SMALL}>
          equal sides
        </text>
        {/* The gap to the front wall. */}
        <path
          d={`M52 10 V${left.y} M48 10 H56 M48 ${left.y} H56`}
          fill="none"
          stroke="var(--color-dim)"
          strokeWidth="1.2"
        />
        <text x={46} y={32} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
          gap
        </text>
      </Pane>
      <Pane
        viewBox="0 0 260 150"
        caption={
          <>
            <Name>From the side.</Name> Tweeters at ear height, on stands or pads, not flat on a
            desk.
          </>
        }
      >
        <path d="M14 136 H246" stroke="var(--color-line)" strokeWidth="2" />
        {/* The stand and the speaker. */}
        <path
          d="M62 102 V136 M46 136 H78"
          stroke="var(--color-dim)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect
          x={40}
          y={44}
          width={44}
          height={58}
          rx="3"
          fill="var(--color-raised)"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
        />
        <circle cx={62} cy={58} r={5} fill="var(--color-amber)" />
        <circle
          cx={62}
          cy={82}
          r={12}
          fill="var(--color-well)"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
        />
        {/* A chair, and you seated on it, facing the speaker. */}
        <path
          d="M188 108 H216 M216 76 V134 M190 108 V134"
          fill="none"
          stroke="var(--color-faint)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx={196} cy={58} r={13} fill="var(--color-ink)" />
        <circle cx={188} cy={58} r={3} fill="var(--color-amber)" />
        <path
          d="M198 72 V102 H168 V134"
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M68 58 H184" stroke="var(--color-amber)" strokeWidth="1.5" strokeDasharray="4 4" />
        <text x={127} y={50} textAnchor="middle" fill="var(--color-ink)" {...SMALL}>
          same height
        </text>
        <g fill="var(--color-dim)" {...SMALL}>
          <text x={62} y={36} textAnchor="middle">
            tweeter
          </text>
          <text x={196} y={36} textAnchor="middle">
            your ear
          </text>
        </g>
        <text x={62} y={148} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
          stand
        </text>
      </Pane>
    </Figure>
  );
}
