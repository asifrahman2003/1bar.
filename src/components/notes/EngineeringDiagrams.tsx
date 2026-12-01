import {
  compress,
  echoes,
  eqGain,
  gainReduction,
  noteSeconds,
  polar,
  saturate,
  type EqShape,
  type PolarPattern,
  type Saturation,
} from '@/theory/engineering';
import {
  Caption,
  Figure,
  Name,
  Pane,
  SMALL,
  Tiny,
  TAU,
  logHz,
  plot,
  sampleBars,
} from './figureKit';

/*
 * Drawings for the Audio engineering notes. Every curve comes from `src/theory/engineering.ts`,
 * so the pictures show what the maths says: a 4:1 compressor really turns 12 dB over into 3.
 */

/* ------------------------------------------------------------------ signal flow */

const Chip = ({ children, color }: { children: string; color?: string }) => (
  <span
    className="rounded-[3px] px-2.5 py-1.5 text-[13px] font-semibold whitespace-nowrap"
    style={
      color
        ? { background: color, color: 'var(--color-bg)' }
        : { border: '1px solid var(--color-line)', background: 'var(--color-well)' }
    }
  >
    {children}
  </span>
);
const Arrow = () => (
  <span aria-hidden="true" className="font-mono text-[13px] text-dim">
    →
  </span>
);

/** One track's path: inserts in series, then the fader, with a send split off to a return. */
export function SignalFlowDiagram() {
  return (
    <Figure
      title="Signal flow · inserts, sends, returns"
      layout="one"
      label="The path of sound through one track. It comes in, passes through the insert devices one after another, here EQ Eight and then Compressor, then the volume fader and the pan, and goes to the Main track. A send knob copies some of the signal off to a return track, which holds a Reverb set fully wet. The return also feeds the Main track. Several tracks can send to the same return, and tracks can be grouped so they share one fader before Main."
    >
      <div className="flex flex-col gap-2.5 rounded-[3px] bg-well p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Tiny className="w-[58px]">TRACK</Tiny>
          <Chip>Input</Chip>
          <Arrow />
          <Chip color="var(--color-green)">EQ Eight</Chip>
          <Arrow />
          <Chip color="var(--color-blue)">Compressor</Chip>
          <Arrow />
          <Chip>Fader and pan</Chip>
          <Arrow />
          <Chip color="var(--color-amber)">Main</Chip>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
          <Tiny className="w-[58px]">SEND A</Tiny>
          <Chip>Send knob</Chip>
          <Arrow />
          <Chip color="var(--color-violet)">Return A: Reverb, 100% wet</Chip>
          <Arrow />
          <Chip color="var(--color-amber)">Main</Chip>
        </div>
      </div>
      <Caption>
        <Name>Inserts change the whole sound, in order.</Name> A send copies part of it to a shared
        effect on a return track, so one reverb can serve every track. Set effects on a return to
        100% wet: the dry sound already reaches Main from the track.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ EQ */

const EQ_BOX = { x0: 6, x1: 194, mid: 34, top: 6, bottom: 62 } as const;
const eqX = (f: number) => EQ_BOX.x0 + logHz(f) * (EQ_BOX.x1 - EQ_BOX.x0);
/** dB to y: ±12 dB fills the box; deeper cuts are clipped by the box. */
const eqY = (db: number) => EQ_BOX.mid - (db / 12) * (EQ_BOX.mid - EQ_BOX.top);

const EQ_SHAPES: readonly {
  name: string;
  use: string;
  shape: EqShape;
  freq: number;
  gain?: number;
  q?: number;
  color: string;
}[] = [
  {
    name: 'High-pass',
    use: 'Clear rumble from all but bass and kick.',
    shape: 'highpass',
    freq: 100,
    color: 'var(--color-blue)',
  },
  {
    name: 'Low shelf',
    use: 'Add or remove weight under a point.',
    shape: 'lowshelf',
    freq: 150,
    gain: 6,
    color: 'var(--color-orange)',
  },
  {
    name: 'Bell',
    use: 'Lift or dip one area. Wide sounds natural.',
    shape: 'bell',
    freq: 1000,
    gain: 6,
    q: 0.7,
    color: 'var(--color-green)',
  },
  {
    name: 'Narrow cut',
    use: 'Find a ringing frequency and take it out.',
    shape: 'bell',
    freq: 400,
    gain: -10,
    q: 6,
    color: 'var(--color-pink)',
  },
  {
    name: 'High shelf',
    use: 'Air and brightness above a point.',
    shape: 'highshelf',
    freq: 8000,
    gain: 5,
    color: 'var(--color-violet)',
  },
  {
    name: 'Low-pass',
    use: 'Darken a sound or push it back.',
    shape: 'lowpass',
    freq: 5000,
    color: 'var(--color-amber)',
  },
];

function EqCurve({ s }: { s: (typeof EQ_SHAPES)[number] }) {
  const id = `eq-${s.name.replace(/\W/g, '')}`;
  const curve = plot(
    EQ_BOX.x0,
    EQ_BOX.x1 - EQ_BOX.x0,
    EQ_BOX.mid,
    1,
    (t) => EQ_BOX.mid - eqY(eqGain(s.shape, 20 * Math.pow(1000, t), s.freq, s.gain ?? 0, s.q ?? 1)),
    140,
  );
  return (
    <svg viewBox="0 0 200 68" aria-hidden="true" className="h-auto w-full">
      <clipPath id={id}>
        <rect
          x={EQ_BOX.x0}
          y={EQ_BOX.top - 4}
          width={EQ_BOX.x1 - EQ_BOX.x0}
          height={EQ_BOX.bottom - EQ_BOX.top + 4}
        />
      </clipPath>
      <rect
        x={EQ_BOX.x0}
        y={EQ_BOX.top - 4}
        width={EQ_BOX.x1 - EQ_BOX.x0}
        height={EQ_BOX.bottom - EQ_BOX.top + 4}
        rx="2"
        fill="var(--color-well)"
      />
      {[100, 1000, 10000].map((f) => (
        <path
          key={f}
          d={`M${eqX(f)} ${EQ_BOX.top - 4} V${EQ_BOX.bottom}`}
          stroke="var(--color-line)"
        />
      ))}
      <path
        d={`M${EQ_BOX.x0} ${EQ_BOX.mid} H${EQ_BOX.x1}`}
        stroke="var(--color-faint)"
        strokeDasharray="3 3"
      />
      <g clipPath={`url(#${id})`}>
        <path d={curve} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** The six EQ shapes you will use, and the frequency bands with what each sounds like. */
export function EqShapesDiagram() {
  return (
    <Figure
      title="EQ · six shapes"
      layout="three"
      label="Six EQ shapes on a frequency axis from 20 hertz to 20 kilohertz. A high-pass cuts everything below about 100 hertz. A low shelf lifts everything below about 150 hertz. A wide bell lifts the area around 1 kilohertz. A narrow cut takes out a thin slice around 400 hertz. A high shelf lifts everything above about 8 kilohertz. A low-pass cuts everything above about 5 kilohertz."
      note="The grid lines are at 100 Hz, 1 kHz and 10 kHz. The dashed line is 0 dB: no change."
    >
      {EQ_SHAPES.map((s) => (
        <div key={s.name} className="flex min-w-0 flex-col gap-1.5">
          <EqCurve s={s} />
          <Caption>
            <Name>{s.name}.</Name> {s.use}
          </Caption>
        </div>
      ))}
    </Figure>
  );
}

const BANDS = [
  { name: 'Sub', lo: 20, hi: 60, sounds: 'felt more than heard', color: 'var(--color-violet)' },
  {
    name: 'Bass',
    lo: 60,
    hi: 250,
    sounds: 'weight, the kick and bass notes',
    color: 'var(--color-blue)',
  },
  {
    name: 'Low mids',
    lo: 250,
    hi: 500,
    sounds: 'warmth, or mud when it builds up',
    color: 'var(--color-green)',
  },
  {
    name: 'Mids',
    lo: 500,
    hi: 2000,
    sounds: 'body of most instruments and voices',
    color: 'var(--color-lime)',
  },
  {
    name: 'Upper mids',
    lo: 2000,
    hi: 5000,
    sounds: 'presence and bite; harsh if pushed',
    color: 'var(--color-yellow)',
  },
  {
    name: 'Highs',
    lo: 5000,
    hi: 10000,
    sounds: 'clarity, and S sounds in vocals',
    color: 'var(--color-amber)',
  },
  { name: 'Air', lo: 10000, hi: 20000, sounds: 'sparkle and space', color: 'var(--color-pink)' },
] as const;
const pctHz = (hz: number) => `${logHz(hz) * 100}%`;
const hz = (n: number) => (n >= 1000 ? `${n / 1000}k` : `${n}`);

/** The seven bands engineers name, on one log axis, with what each sounds like. */
export function FrequencyBandsDiagram() {
  return (
    <Figure
      title="The frequency bands, and what they sound like"
      layout="one"
      label={`The frequency range split into seven bands, as engineers name them: ${BANDS.map((b) => `${b.name}, ${hz(b.lo)} to ${hz(b.hi)} hertz: ${b.sounds}`).join('; ')}.`}
    >
      <div className="relative flex h-7 overflow-hidden rounded-[3px]">
        {BANDS.map((b) => (
          <span
            key={b.name}
            className="absolute inset-y-0 border-r border-bg"
            style={{
              left: pctHz(b.lo),
              width: `calc(${pctHz(b.hi)} - ${pctHz(b.lo)})`,
              background: b.color,
            }}
          />
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-x-5 gap-y-1.5 p-0">
        {BANDS.map((b) => (
          <li key={b.name} className="flex gap-2 text-[14px]">
            <span
              aria-hidden="true"
              className="mt-1.5 size-2.5 flex-none rounded-[2px]"
              style={{ background: b.color }}
            />
            <span>
              <Name>{b.name}</Name>{' '}
              <span className="font-mono text-[12px] text-dim">
                {hz(b.lo)}–{hz(b.hi)} Hz
              </span>
              <span className="block text-dim">{b.sounds}</span>
            </span>
          </li>
        ))}
      </ul>
      <Caption>
        The edges are a rough guide, not hard lines. Use them to put a name to what you hear, then
        find it with a narrow boost on EQ Eight swept across the range.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ compression */

const THRESHOLD = -20;
const RATIOS = [
  { ratio: 1, name: '1:1', color: 'var(--color-faint)' },
  { ratio: 2, name: '2:1', color: 'var(--color-green)' },
  { ratio: 4, name: '4:1', color: 'var(--color-amber)' },
  { ratio: Infinity, name: '∞:1', color: 'var(--color-pink)' },
] as const;
/** -48…0 dB to a 150-unit square starting at (34, 8). */
const dbX = (db: number) => 34 + ((db + 48) / 48) * 150;
const dbY = (db: number) => 158 - ((db + 48) / 48) * 150;

/** A transfer curve and a hit going through the compressor: threshold, ratio, attack, release. */
export function CompressorDiagram() {
  // A drum hit: quiet, a loud attack that decays, then quiet again; 1 ms steps over 0.6 s.
  const dt = 0.001;
  const levels = Array.from({ length: 600 }, (_, i) => {
    const t = i * dt;
    if (t < 0.1 || t > 0.4) return -40;
    return -4 - 20 * ((t - 0.1) / 0.3);
  });
  const gr = gainReduction(levels, dt, THRESHOLD, 4, 0.02, 0.12);
  const tx = (i: number) => 12 + (i / 599) * 236;
  const levelY = (db: number) => 14 + (-db / 48) * 60;
  const levelPath = levels
    .map((l, i) => `${i ? 'L' : 'M'}${tx(i).toFixed(1)} ${levelY(l).toFixed(1)}`)
    .join(' ');
  const grPath = gr
    .map((g, i) => `${i ? 'L' : 'M'}${tx(i).toFixed(1)} ${(96 - g * 3).toFixed(1)}`)
    .join(' ');
  return (
    <Figure
      title="Compression · threshold, ratio, attack, release"
      label="Two pictures of a compressor. First, its transfer curve: input level across, output level up. Below the threshold at minus 20 dB the output equals the input. Above it, a 2 to 1 ratio lets out half of each dB over, 4 to 1 a quarter, and infinity to 1, a limiter, nothing at all. Second, a drum hit going through it: the hit's level jumps above the threshold, and the gain reduction follows a moment later because of the attack time, then lets go slowly after the hit, at the release time."
    >
      <Pane
        viewBox="0 0 218 180"
        caption={
          <>
            <Name>Threshold and ratio.</Name> Under the threshold nothing changes. Over it, 4:1
            turns every 4 dB over into 1. A limiter is ∞:1: nothing gets past.
          </>
        }
      >
        <rect x={34} y={8} width={150} height={150} fill="var(--color-well)" />
        {[-36, -24, -12].map((d) => (
          <path key={d} d={`M${dbX(d)} 8 V158 M34 ${dbY(d)} H184`} stroke="var(--color-line)" />
        ))}
        <path d={`M${dbX(THRESHOLD)} 8 V158`} stroke="var(--color-orange)" strokeDasharray="3 3" />
        {RATIOS.map((r) => (
          <path
            key={r.name}
            d={plot(
              dbX(-48),
              150,
              dbY(-48),
              150 / 48,
              (t) => compress(-48 + t * 48, THRESHOLD, r.ratio) + 48,
              96,
            )}
            fill="none"
            stroke={r.color}
            strokeWidth={r.ratio === 1 ? 1.5 : 2.5}
            strokeDasharray={r.ratio === 1 ? '4 3' : undefined}
          />
        ))}
        {RATIOS.slice(1).map((r) => (
          <text
            key={r.name}
            x={186}
            y={dbY(compress(0, THRESHOLD, r.ratio)) + 4}
            fill={r.color}
            {...SMALL}
            fontWeight="700"
          >
            {r.name}
          </text>
        ))}
        <g fill="var(--color-dim)" {...SMALL}>
          <text x={dbX(THRESHOLD) - 3} y={174} textAnchor="middle" fill="var(--color-orange)">
            threshold
          </text>
          <text x={184} y={174} textAnchor="end">
            in →
          </text>
          <text x={28} y={14} textAnchor="end">
            out
          </text>
        </g>
      </Pane>
      <Pane
        viewBox="0 0 260 142"
        caption={
          <>
            <Name>Attack and release.</Name> A slower attack lets the start of the hit through
            before it clamps down: more punch. The release is how fast it lets go afterwards.
          </>
        }
      >
        <text x={12} y={9} fill="var(--color-dim)" {...SMALL}>
          level in
        </text>
        <path
          d={`M12 ${levelY(THRESHOLD)} H248`}
          stroke="var(--color-orange)"
          strokeDasharray="3 3"
        />
        <path
          d={levelPath}
          fill="none"
          stroke="var(--color-blue)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <text x={12} y={90} fill="var(--color-dim)" {...SMALL}>
          gain reduction
        </text>
        <path d="M12 96 H248" stroke="var(--color-line)" />
        <path
          d={grPath}
          fill="none"
          stroke="var(--color-pink)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <g fill="var(--color-ink)" {...SMALL}>
          <text x={tx(115)} y={138} textAnchor="middle">
            attack
          </text>
          <text x={tx(470)} y={138} textAnchor="middle">
            release
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ reverb and delay */

/** A value in 0…1 that looks random but is the same every render. */
const noise = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

/** A reverb's shape over time, and a tempo-synced delay's echoes. */
export function ReverbDelayDiagram() {
  const t = (s: number) => 12 + (s / 1.6) * 236;
  const reflections = [0.07, 0.085, 0.1, 0.12, 0.13, 0.155, 0.18];
  const tail = Array.from({ length: 140 }, (_, i) => 0.2 + i * 0.01);
  const repeats = echoes(0.55, 7);
  return (
    <Figure
      title="Reverb and delay · sound over time"
      label="Two timelines. Reverb: the dry sound arrives first; after a short gap, the pre-delay, come the early reflections, a few separate echoes off nearby walls; then the tail, thousands of reflections blended together, fading away over the decay time. Delay: the dry hit, then repeats at a regular interval, a dotted eighth note at the song's tempo, each one quieter by the feedback amount."
    >
      <Pane
        viewBox="0 0 260 120"
        caption={
          <>
            <Name>Reverb.</Name> Pre-delay is the gap before the room answers; a longer one keeps a
            vocal clear. Decay is how long the tail lasts.
          </>
        }
      >
        <path d="M12 92 H248" stroke="var(--color-line)" />
        <path d={`M${t(0)} 92 V14`} stroke="var(--color-ink)" strokeWidth="3" />
        {reflections.map((r, i) => (
          <path
            key={r}
            d={`M${t(r)} 92 V${92 - (62 - i * 6)}`}
            stroke="var(--color-amber)"
            strokeWidth="2"
          />
        ))}
        {tail.map((s, i) => (
          <path
            key={s}
            d={`M${t(s)} 92 V${(92 - 40 * Math.exp(-(s - 0.2) / 0.38) * (0.5 + 0.5 * noise(i))).toFixed(1)}`}
            stroke="var(--color-violet)"
            strokeWidth="1.2"
          />
        ))}
        <path
          d={`M${t(0)} 100 H${t(0.07)} M${t(0)} 97 V103 M${t(0.07)} 97 V103`}
          stroke="var(--color-dim)"
          strokeWidth="1.2"
        />
        <g {...SMALL}>
          <text x={t(0) + 4} y={20} fill="var(--color-ink)">
            dry
          </text>
          <text x={t(0)} y={114} fill="var(--color-dim)">
            pre-delay
          </text>
          <text x={t(0.2) + 2} y={40} fill="var(--color-amber)">
            early reflections
          </text>
          <text x={t(0.55)} y={64} fill="var(--color-violet)">
            tail · decay
          </text>
        </g>
      </Pane>
      <Pane
        viewBox="0 0 260 120"
        caption={
          <>
            <Name>Delay.</Name> Repeats in time with the song, here every dotted 1/8. Feedback sets
            how many repeats you hear before they fade.
          </>
        }
      >
        <path d="M12 92 H248" stroke="var(--color-line)" />
        {repeats.map((level, i) => (
          <g key={i}>
            <rect
              x={14 + i * 33}
              y={92 - level * 72}
              width={10}
              height={level * 72}
              rx="1.5"
              fill={i === 0 ? 'var(--color-ink)' : 'var(--color-blue)'}
            />
          </g>
        ))}
        <path d="M24 102 H47 M24 99 V105 M47 99 V105" stroke="var(--color-dim)" strokeWidth="1.2" />
        <g {...SMALL}>
          <text x={14} y={16} fill="var(--color-ink)">
            dry
          </text>
          <text x={52} y={106} fill="var(--color-dim)">
            1/8 dotted
          </text>
          <text x={246} y={50} textAnchor="end" fill="var(--color-blue)">
            each repeat × feedback
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ saturation */

const SATURATIONS: readonly { kind: Saturation; name: string; text: string; color: string }[] = [
  {
    kind: 'clean',
    name: 'Clean',
    text: 'Out equals in. No new harmonics.',
    color: 'var(--color-faint)',
  },
  {
    kind: 'soft',
    name: 'Soft saturation',
    text: 'Peaks round off gently: warmth and a little extra loudness.',
    color: 'var(--color-amber)',
  },
  {
    kind: 'hard',
    name: 'Hard clipping',
    text: 'Peaks are cut flat: bite and buzz, harsh if pushed.',
    color: 'var(--color-pink)',
  },
];

/** Transfer curves for clean, soft and hard, and what each does to a sine wave. */
export function SaturationDiagram() {
  return (
    <Figure
      title="Saturation · rounding the peaks"
      layout="three"
      label="Three transfer curves with the sine wave each one produces. Clean: a straight line, and the sine comes out unchanged. Soft saturation: the line bends near the ends, and the sine's peaks come out rounded and fuller, which adds harmonics. Hard clipping: the line goes flat at the ends, and the sine's peaks come out cut off square, which adds many bright harmonics."
    >
      {SATURATIONS.map((s) => (
        <Pane
          key={s.kind}
          viewBox="0 0 200 92"
          caption={
            <>
              <Name>{s.name}.</Name> {s.text}
            </>
          }
        >
          <rect x={4} y={4} width={76} height={76} fill="var(--color-well)" rx="2" />
          <path d="M4 42 H80 M42 4 V80" stroke="var(--color-line)" />
          <path
            d={plot(4, 76, 42, 36, (t) => saturate(s.kind, t * 2 - 1), 80)}
            fill="none"
            stroke={s.color}
            strokeWidth="2.5"
          />
          <path d="M92 42 H196" stroke="var(--color-line)" />
          <path
            d={plot(92, 104, 42, 34, (t) => saturate(s.kind, Math.sin(TAU * 2 * t)), 160)}
            fill="none"
            stroke={s.color}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <g fill="var(--color-dim)" {...SMALL}>
            <text x={42} y={91} textAnchor="middle">
              in → out
            </text>
            <text x={144} y={91} textAnchor="middle">
              a sine through it
            </text>
          </g>
        </Pane>
      ))}
    </Figure>
  );
}

/* ------------------------------------------------------------------ masking */

const bump = (f: number, centre: number, width: number) =>
  Math.exp(-((Math.log2(f / centre) / width) ** 2));
const kickSpectrum = (f: number) => bump(f, 55, 0.55) + 0.3 * bump(f, 3500, 0.8);
const bassSpectrum = (f: number, carved: boolean) =>
  0.85 * bump(f, 90, 0.9) * (carved ? 1 - 0.75 * bump(f, 55, 0.35) : 1) + 0.15 * bump(f, 700, 1);

function MaskingPane({ carved }: { carved: boolean }) {
  const x0 = 10;
  const w = 240;
  const base = 92;
  const h = 70;
  const at = (t: number) => 20 * Math.pow(1000, t);
  const kick = plot(x0, w, base, h, (t) => kickSpectrum(at(t)), 160);
  const bass = plot(x0, w, base, h, (t) => bassSpectrum(at(t), carved), 160);
  const overlap = plot(
    x0,
    w,
    base,
    h,
    (t) => Math.min(kickSpectrum(at(t)), bassSpectrum(at(t), carved)),
    160,
  );
  return (
    <>
      <rect x={x0} y={14} width={w} height={base - 14} rx="2" fill="var(--color-well)" />
      <path
        d={`${overlap} L${x0 + w} ${base} L${x0} ${base} Z`}
        fill="var(--color-pink)"
        fillOpacity="0.45"
      />
      <path d={bass} fill="none" stroke="var(--color-orange)" strokeWidth="2.5" />
      <path
        d={kick}
        fill="none"
        stroke="var(--color-amber)"
        strokeWidth="2.5"
        strokeDasharray="5 3"
      />
      <g fill="var(--color-dim)" {...SMALL}>
        <text x={x0} y={106}>
          20 Hz
        </text>
        <text x={x0 + logHz(1000) * w} y={106} textAnchor="middle">
          1k
        </text>
        <text x={x0 + w} y={106} textAnchor="end">
          20k
        </text>
        <text x={x0 + 4} y={10} fill="var(--color-amber)">
          kick (dashed)
        </text>
        <text x={x0 + 90} y={10} fill="var(--color-orange)">
          bass
        </text>
        <text x={x0 + 140} y={10} fill="var(--color-pink)">
          overlap
        </text>
      </g>
    </>
  );
}

/** A kick and a bass fighting for the same lows, then the bass carved around the kick. */
export function MaskingDiagram() {
  return (
    <Figure
      title="Masking · two sounds, one space"
      label="Two frequency pictures of a kick and a bass. In the first, both have most of their energy in the same low area, around 50 to 100 hertz, and the overlap is large: they mask each other and the low end sounds muddy. In the second, the bass has a dip carved out where the kick is strongest, around 55 hertz, and the overlap is much smaller, so both can be heard."
    >
      <Pane
        viewBox="0 0 260 110"
        caption={
          <>
            <Name>Fighting.</Name> Both live in the same lows. The louder one hides the other, and
            together they turn to mud.
          </>
        }
      >
        <MaskingPane carved={false} />
      </Pane>
      <Pane
        viewBox="0 0 260 110"
        caption={
          <>
            <Name>Carved.</Name> A dip in the bass where the kick hits hardest. Each gets its own
            space, and both come through.
          </>
        }
      >
        <MaskingPane carved />
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ microphones */

const PATTERNS: readonly { pattern: PolarPattern; name: string; text: string }[] = [
  { pattern: 'omni', name: 'Omni', text: 'Hears every direction. Natural, but picks up the room.' },
  {
    pattern: 'cardioid',
    name: 'Cardioid',
    text: 'Hears the front, rejects the back. The usual vocal choice.',
  },
  {
    pattern: 'supercardioid',
    name: 'Supercardioid',
    text: 'Tighter at the sides, with a small lobe behind.',
  },
  { pattern: 'figure-8', name: 'Figure-8', text: 'Hears front and back equally, not the sides.' },
];

function PolarPlot({ pattern }: { pattern: PolarPattern }) {
  const cx = 60;
  const cy = 58;
  const r = 44;
  const d = Array.from({ length: 181 }, (_, i) => {
    const a = (i / 180) * TAU;
    const g = polar(pattern, a);
    // 0 rad is the front of the mic, drawn pointing up.
    return `${i ? 'L' : 'M'}${(cx + r * g * Math.sin(a)).toFixed(1)} ${(cy - r * g * Math.cos(a)).toFixed(1)}`;
  }).join(' ');
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="h-auto w-full max-w-[160px] self-center"
    >
      {[1, 0.5].map((k) => (
        <circle key={k} cx={cx} cy={cy} r={r * k} fill="none" stroke="var(--color-line)" />
      ))}
      <path
        d={`M${cx} ${cy - r - 4} V${cy + r + 4} M${cx - r - 4} ${cy} H${cx + r + 4}`}
        stroke="var(--color-line)"
      />
      <path
        d={`${d} Z`}
        fill="var(--color-green)"
        fillOpacity="0.2"
        stroke="var(--color-green)"
        strokeWidth="2"
      />
      <path
        d={`M${cx - 4} 4 L${cx} -1 L${cx + 4} 4`}
        transform="translate(0 6)"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="1.5"
      />
      <text x={cx} y={118} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
        front is up
      </text>
    </svg>
  );
}

/** Four polar patterns: where a microphone hears from. */
export function PolarPatternsDiagram() {
  return (
    <Figure
      title="Polar patterns · where a mic hears from"
      label="Four microphone polar patterns, seen from above with the front of the mic pointing up. Omni is a full circle: it hears every direction equally. Cardioid is heart-shaped: full at the front, half at the sides, nothing behind. Supercardioid is narrower at the sides with a small lobe behind. Figure-8 is two equal lobes, front and back, with nothing at the sides."
    >
      <div className="grid grid-cols-2 gap-3 @[640px]:grid-cols-4">
        {PATTERNS.map((p) => (
          <div key={p.pattern} className="flex min-w-0 flex-col gap-1.5">
            <PolarPlot pattern={p.pattern} />
            <Caption>
              <Name>{p.name}.</Name> {p.text}
            </Caption>
          </div>
        ))}
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ high-pass starting points */

const HIGH_PASS = [
  { part: 'Kick', from: 20, to: 35, color: 'var(--color-amber)' },
  { part: 'Bass', from: 25, to: 40, color: 'var(--color-orange)' },
  { part: 'Vocal', from: 80, to: 120, color: 'var(--color-lime)' },
  { part: 'Guitar, keys', from: 80, to: 150, color: 'var(--color-yellow)' },
  { part: 'Pads, chords', from: 120, to: 250, color: 'var(--color-violet)' },
  { part: 'Hats, shakers', from: 300, to: 600, color: 'var(--color-blue)' },
  { part: 'Reverb return', from: 150, to: 300, color: 'var(--color-green)' },
] as const;

/** Where a high-pass usually starts on each kind of part, on a log frequency axis. */
export function HighPassGuideDiagram() {
  const pct = (f: number) => `${(logHz(f) * 100).toFixed(1)}%`;
  return (
    <Figure
      title="High-pass filter · where to start"
      layout="one"
      label={`Starting points for a high-pass filter, on a frequency axis from 20 hertz to 20 kilohertz. Everything below the cut is removed. ${HIGH_PASS.map((h) => `${h.part}: ${h.from} to ${h.to} hertz`).join('; ')}. Kick and bass keep almost all their lows; hats and shakers can lose everything under a few hundred hertz.`}
    >
      <div className="flex flex-col gap-1.5 rounded-[3px] bg-well p-3">
        {HIGH_PASS.map((h) => (
          <div key={h.part} className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-2">
            <span className="truncate text-[13px]">{h.part}</span>
            <span className="relative h-4 rounded-[2px] bg-raised">
              <span
                className="absolute inset-y-0 left-0 rounded-l-[2px]"
                style={{ width: pct(h.from), background: h.color, opacity: 0.3 }}
              />
              <span
                className="absolute inset-y-0"
                style={{
                  left: pct(h.from),
                  width: `calc(${pct(h.to)} - ${pct(h.from)})`,
                  background: h.color,
                }}
              />
            </span>
          </div>
        ))}
        <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
          <span />
          <span className="relative h-4 font-mono text-[11px] text-dim">
            {[
              [20, '20'],
              [100, '100'],
              [1000, '1k'],
              [10000, '10k Hz'],
            ].map(([f, l]) => (
              <span
                key={l}
                className="absolute top-0"
                style={{
                  left: pct(f as number),
                  transform:
                    f === 20 ? undefined : f === 10000 ? 'translateX(-70%)' : 'translateX(-50%)',
                }}
              >
                {l}
              </span>
            ))}
          </span>
        </div>
      </div>
      <Caption>
        <Name>The bright block is where to set the cut; the faint part is what goes.</Name> Sweep
        the filter up until the part starts to thin out, then back off a little. Listen in the mix,
        not solo.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ attack and release compared */

const AR_DT = 0.0005;
/** A hit's level in dB: silence, then a sharp attack that decays. */
const hitLevel = (t: number, starts: readonly number[]) => {
  const since = starts.filter((s) => t >= s).map((s) => t - s);
  if (!since.length) return -60;
  const age = Math.min(...since);
  return age > 0.1 ? -60 : -2 - 140 * age;
};

function ArPane({
  starts,
  length,
  settings,
}: {
  starts: readonly number[];
  length: number;
  settings: readonly { attack: number; release: number; color: string }[];
}) {
  const n = Math.round(length / AR_DT);
  const levels = Array.from({ length: n }, (_, i) => hitLevel(i * AR_DT, starts));
  const x = (i: number) => 8 + (i / (n - 1)) * 244;
  /** −40…0 dB to y. */
  const y = (db: number) => 10 + (Math.min(40, Math.max(0, -db)) / 40) * 70;
  const line = (vals: readonly number[]) =>
    vals
      .map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(Math.max(v, -40)).toFixed(1)}`)
      .join(' ');
  return (
    <>
      <rect x={8} y={10} width={244} height={70} fill="var(--color-well)" />
      <path d={`M8 ${y(-20)} H252`} stroke="var(--color-orange)" strokeDasharray="3 3" />
      <path d={line(levels)} fill="none" stroke="var(--color-faint)" strokeWidth="1.5" />
      {settings.map((s) => {
        const gr = gainReduction(levels, AR_DT, -20, 4, s.attack, s.release);
        return (
          <path
            key={s.color}
            d={line(levels.map((l, i) => l + gr[i]!))}
            fill="none"
            stroke={s.color}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        );
      })}
    </>
  );
}

/** Fast and slow attack on one hit; fast and slow release on two hits close together. */
export function AttackReleaseDiagram() {
  return (
    <Figure
      title="Attack and release · timing the squeeze"
      label="Two pictures of drum hits going through a 4 to 1 compressor with a threshold of minus 20 dB. The grey line is the hit going in. Attack: with a fast attack of 1 millisecond, the top of the hit is clamped at once and the punch is gone; with a slow attack of 25 milliseconds, the first moment of the hit gets through before the level comes down, so it keeps its punch. Release: two hits close together. With a fast release of 30 milliseconds, the compressor lets go before the second hit, and both hits come out the same. With a slow release of 400 milliseconds, it is still holding the level down when the second hit arrives, so the second hit comes out quieter."
    >
      <Pane
        viewBox="0 0 260 96"
        caption={
          <>
            <Name>Attack.</Name> <span style={{ color: 'var(--color-pink)' }}>Fast (1 ms)</span>{' '}
            flattens the hit. <span style={{ color: 'var(--color-green)' }}>Slow (25 ms)</span> lets
            the start through: punch.
          </>
        }
      >
        <ArPane
          starts={[0.02]}
          length={0.14}
          settings={[
            { attack: 0.001, release: 0.05, color: 'var(--color-pink)' },
            { attack: 0.025, release: 0.05, color: 'var(--color-green)' },
          ]}
        />
        <text x={250} y={92} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
          one hit, 140 ms
        </text>
      </Pane>
      <Pane
        viewBox="0 0 260 96"
        caption={
          <>
            <Name>Release.</Name> <span style={{ color: 'var(--color-green)' }}>Fast (30 ms)</span>{' '}
            lets go between hits. <span style={{ color: 'var(--color-pink)' }}>Slow (400 ms)</span>{' '}
            is still squeezing when the next hit lands.
          </>
        }
      >
        <ArPane
          starts={[0.02, 0.16]}
          length={0.3}
          settings={[
            { attack: 0.004, release: 0.03, color: 'var(--color-green)' },
            { attack: 0.004, release: 0.4, color: 'var(--color-pink)' },
          ]}
        />
        <text x={250} y={92} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
          two hits, 300 ms
        </text>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ parallel compression */

const LOOP_HITS = [0, 0.25, 0.5, 0.625, 0.75];

/** The dry loop, a hard-squashed copy, and the two blended. */
export function ParallelCompressionDiagram() {
  const n = 120;
  const dry = sampleBars(n, LOOP_HITS, 0.05);
  // A heavy compressor brings the tails up towards the hits.
  const squashed = dry.map((v) => Math.pow(v, 0.35) * 0.62);
  const blend = dry.map((v, i) => Math.min(1, v * 0.85 + squashed[i]! * 0.45));
  const rows = [
    { name: 'dry', vals: dry, color: 'var(--color-blue)' },
    { name: 'squashed', vals: squashed, color: 'var(--color-pink)' },
    { name: 'blend', vals: blend, color: 'var(--color-green)' },
  ] as const;
  return (
    <Figure
      title="Parallel compression · punch and body"
      layout="one"
      label="Three versions of a drum loop drawn as waveforms. Dry: sharp hits with quiet tails between them. Squashed: the same loop through a very hard compressor, so the tails are almost as loud as the hits and the punch is gone. Blend: the dry loop with the squashed copy mixed in underneath. The hits keep their peaks and the tails and room come up, so it sounds fuller without losing punch."
    >
      <Pane
        viewBox="0 0 260 120"
        max="max-w-[520px]"
        caption={
          <>
            <Name>Keep the dry hits, add a squashed copy under them.</Name> Send the drums to a
            return with Compressor or Glue Compressor set hard (ratio 8:1 or more, lots of
            reduction) and blend it in. Or turn down Dry/Wet on the compressor itself.
          </>
        }
      >
        {rows.map((r, k) => {
          const cy = 20 + k * 38;
          return (
            <g key={r.name}>
              {r.vals.map((v, i) => (
                <rect
                  key={i}
                  x={60 + (i / n) * 192}
                  y={cy - v * 15}
                  width={1.2}
                  height={Math.max(0.6, v * 30)}
                  fill={r.color}
                />
              ))}
              <text x={4} y={cy + 3} fill={r.color} {...SMALL}>
                {r.name}
              </text>
            </g>
          );
        })}
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ pre-delay */

function PredelayPane({ predelay }: { predelay: number }) {
  const span = 0.4;
  const x = (s: number) => 8 + (s / span) * 244;
  const word = sampleBars(40, [0], 0.25);
  const tail = Array.from({ length: 90 }, (_, i) => {
    const s = predelay + (i / 90) * (span - predelay);
    const level =
      0.55 * Math.exp(-(s - predelay) / 0.18) * (0.6 + 0.4 * Math.abs(Math.sin(i * 7.3)));
    return { s, level };
  });
  return (
    <>
      <path d="M8 34 H252" stroke="var(--color-line)" />
      {tail.map((t, i) => (
        <rect
          key={i}
          x={x(t.s)}
          y={34 - t.level * 24}
          width={1.2}
          height={t.level * 48}
          fill="var(--color-violet)"
          fillOpacity="0.7"
        />
      ))}
      {word.map((v, i) => (
        <rect
          key={i}
          x={x((i / 40) * 0.12)}
          y={34 - v * 26}
          width={2}
          height={v * 52}
          fill="var(--color-lime)"
        />
      ))}
      {predelay > 0 ? (
        <path
          d={`M${x(0)} 68 H${x(predelay)} M${x(0)} 65 V71 M${x(predelay)} 65 V71`}
          stroke="var(--color-amber)"
          strokeWidth="1.2"
        />
      ) : null}
      <text x={x(predelay) + 4} y={72} fill="var(--color-amber)" {...SMALL}>
        {predelay > 0 ? `pre-delay ${Math.round(predelay * 1000)} ms` : 'reverb starts at once'}
      </text>
    </>
  );
}

/** A word with reverb starting at once, and with a tempo-synced pre-delay. */
export function PredelayDiagram() {
  const synced = noteSeconds(120, '1/64');
  const longer = noteSeconds(120, '1/32');
  return (
    <Figure
      title="Pre-delay · a gap before the room"
      label={`A sung word, green, and its reverb, violet. With no pre-delay, the reverb starts with the word and covers its start, so the consonant blurs. With ${Math.round(longer * 1000)} milliseconds of pre-delay, a 1/32 note at 120 BPM, the start of the word comes through clean and the reverb blooms after it.`}
    >
      <Pane
        viewBox="0 0 260 78"
        caption={
          <>
            <Name>No pre-delay.</Name> The reverb lands on top of the word and blurs the consonants.
          </>
        }
      >
        <PredelayPane predelay={0} />
      </Pane>
      <Pane
        viewBox="0 0 260 78"
        caption={
          <>
            <Name>With pre-delay.</Name> The word comes through clean, then the room answers. At 120
            BPM a 1/64 is {Math.round(synced * 1000)} ms and a 1/32 is {Math.round(longer * 1000)}{' '}
            ms.
          </>
        }
      >
        <PredelayPane predelay={longer} />
      </Pane>
    </Figure>
  );
}
