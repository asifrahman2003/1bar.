/**
 * @file src/components/notes/LevelDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for "Gain staging, headroom and loudness": the level through a chain,
 * headroom on the dBFS scale, a fader ride, equal-loudness curves, true peak and dither. The curves
 * come from `src/theory/engineering.ts`.
 */

import { EQUAL_LOUDNESS, intersampleOver, quantize } from '@/theory/engineering';
import { Figure, Name, Pane, SMALL, TAU, logHz, plot } from './figureKit';

/** The same 0…1 "random" value every render, so the drawings do not change between loads. */
const hash = (i: number) => Math.abs(Math.sin(i * 12.9898 + 4.1414) * 43758.5453) % 1;

/* ------------------------------------------------------------------ gain staging */

const STAGES = ['input', 'EQ', 'comp', 'fader', 'Main'] as const;
const BAD = [-3, 4, 2, -14, -1];
const GOOD = [-12, -11, -12, -10, -6];
const stageX = (i: number) => 66 + i * 45;
/** −30…+6 dBFS to y. */
const lvY = (db: number) => 12 + ((6 - db) / 36) * 84;
const path = (levels: readonly number[]) =>
  levels.map((db, i) => `${i ? 'L' : 'M'}${stageX(i)} ${lvY(db).toFixed(1)}`).join(' ');

/** Peak level at each stage of a track, badly staged and well staged. */
export function GainStagingDiagram() {
  const left = 54;
  const right = 252;
  return (
    <Figure
      title="Gain staging · level at every step"
      layout="one"
      label={`The peak level of one track at five stages: input, EQ, compressor, fader and the Main track, on a scale from minus 30 to plus 6 dBFS with a target zone from minus 18 to minus 6. Badly staged: ${BAD.join(', ')} dBFS. It starts near the top, an EQ boost pushes it over 0, and the fader has to be pulled right down to fix it. Well staged: ${GOOD.join(', ')} dBFS. It stays in the target zone the whole way and arrives at the Main around minus 6.`}
    >
      <Pane
        viewBox="0 0 260 134"
        max="max-w-[520px]"
        caption={
          <>
            <Name>Keep the level about the same at every step.</Name> The pink track goes over 0
            after the EQ, so its fader ends up pulled right down. The green one stays in the zone,
            each device comes out about as loud as it went in, and the fader stays near 0 dB.
          </>
        }
      >
        <rect
          x={left}
          y={lvY(-6)}
          width={right - left}
          height={lvY(-18) - lvY(-6)}
          fill="var(--color-green)"
          fillOpacity="0.12"
        />
        <path d={`M${left} ${lvY(0)} H${right}`} stroke="var(--color-pink)" strokeDasharray="3 3" />
        {STAGES.map((st, i) => (
          <path key={st} d={`M${stageX(i)} 10 V96`} stroke="var(--color-line)" />
        ))}
        <path
          d={path(BAD)}
          fill="none"
          stroke="var(--color-pink)"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
        <path d={path(GOOD)} fill="none" stroke="var(--color-green)" strokeWidth="2.5" />
        {GOOD.map((db, i) => (
          <circle key={i} cx={stageX(i)} cy={lvY(db)} r="2.5" fill="var(--color-green)" />
        ))}
        <g {...SMALL}>
          <text x={left - 4} y={lvY(0) + 3} textAnchor="end" fill="var(--color-pink)">
            0 dBFS
          </text>
          <text x={left - 4} y={lvY(-6) + 3} textAnchor="end" fill="var(--color-dim)">
            −6
          </text>
          <text x={left - 4} y={lvY(-18) + 3} textAnchor="end" fill="var(--color-dim)">
            −18
          </text>
          <text
            x={(stageX(1) + stageX(2)) / 2}
            y={lvY(4) - 6}
            textAnchor="middle"
            fill="var(--color-pink)"
          >
            too hot
          </text>
          {STAGES.map((st, i) => (
            <text key={st} x={stageX(i)} y={108} textAnchor="middle" fill="var(--color-dim)">
              {st}
            </text>
          ))}
          <path d={`M${left} 125 h14`} stroke="var(--color-green)" strokeWidth="2.5" />
          <text x={left + 18} y={128} fill="var(--color-green)">
            staged
          </text>
          <path
            d={`M${left + 62} 125 h14`}
            stroke="var(--color-pink)"
            strokeWidth="2"
            strokeDasharray="5 3"
          />
          <text x={left + 80} y={128} fill="var(--color-pink)">
            not staged
          </text>
          <rect
            x={left + 148}
            y={120}
            width={12}
            height={8}
            fill="var(--color-green)"
            fillOpacity="0.25"
          />
          <text x={left + 164} y={128} fill="var(--color-dim)">
            target
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ headroom */

const HR_ROWS = [
  { name: 'quiet', rms: -48, peak: -36, color: 'var(--color-blue)' },
  { name: 'good', rms: -22, peak: -10, color: 'var(--color-green)' },
  { name: 'hot', rms: -8, peak: 0, color: 'var(--color-pink)' },
] as const;
/** −60…0 dBFS to x. */
const hrX = (db: number) => 44 + ((db + 60) / 60) * 204;

/** Three recordings on the dBFS scale: their average, their peak and the headroom above. */
export function HeadroomScaleDiagram() {
  return (
    <Figure
      title="Headroom · the space above your peaks"
      layout="one"
      label="Three recordings on a dBFS scale from minus 60 to 0, with hiss and noise at the bottom. Too quiet: average around minus 48, peaks at minus 36. It has 36 dB of headroom, but its body sits close to the noise, so turning it up later brings the hiss up too. Good: average around minus 22, peaks at minus 10, leaving 10 dB of headroom. Too hot: peaks reach 0 dBFS with no headroom, so any louder moment clips."
    >
      <Pane
        viewBox="0 0 260 130"
        max="max-w-[520px]"
        caption={
          <>
            <Name>Headroom is the gap between your loudest peak and 0 dBFS.</Name> Leave about 6 to
            12 dB while recording and mixing. Too little and a loud moment clips; far too little
            level and the sound sits down in the hiss.
          </>
        }
      >
        <rect
          x={hrX(-60)}
          y={8}
          width={hrX(-50) - hrX(-60)}
          height={104}
          fill="var(--color-faint)"
          fillOpacity="0.25"
        />
        <path d={`M${hrX(0)} 6 V114`} stroke="var(--color-pink)" strokeWidth="1.5" />
        {HR_ROWS.map((r, i) => {
          const y = 22 + i * 36;
          const label = r.peak < 0 ? `${-r.peak} dB` : 'none: clips';
          return (
            <g key={r.name}>
              <rect
                x={hrX(-60)}
                y={y}
                width={hrX(r.rms) - hrX(-60)}
                height={12}
                rx="1.5"
                fill={r.color}
                fillOpacity="0.8"
              />
              <rect
                x={hrX(r.rms)}
                y={y + 3}
                width={hrX(r.peak) - hrX(r.rms)}
                height={6}
                fill={r.color}
                fillOpacity="0.4"
              />
              <path d={`M${hrX(r.peak)} ${y - 2} V${y + 14}`} stroke={r.color} strokeWidth="2" />
              {r.peak < 0 ? (
                <path
                  d={`M${hrX(r.peak) + 3} ${y + 6} H${hrX(0) - 3} M${hrX(r.peak) + 3} ${y + 3} V${y + 9} M${hrX(0) - 3} ${y + 3} V${y + 9}`}
                  stroke="var(--color-amber)"
                  strokeWidth="1.2"
                />
              ) : null}
              <text x={4} y={y + 10} fill="var(--color-ink)" {...SMALL}>
                {r.name}
              </text>
              <text
                x={hrX(0) - 4}
                y={y - 4}
                textAnchor="end"
                fill={r.peak < 0 ? 'var(--color-amber)' : 'var(--color-pink)'}
                {...SMALL}
              >
                {label}
              </text>
            </g>
          );
        })}
        <g {...SMALL} fill="var(--color-dim)">
          <text x={hrX(-55)} y={126} textAnchor="middle">
            hiss
          </text>
          <text x={hrX(-30)} y={126} textAnchor="middle">
            −30
          </text>
          <text x={hrX(0)} y={126} textAnchor="end">
            0 dBFS
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ riding the fader */

const WORDS = [0.5, 0.92, 0.34, 0.72, 0.44, 0.96, 0.4, 0.62];
const TARGET = 0.62;
/** A ride that moves 70% of the way to even: what a person does, not a compressor's 100%. */
const RIDE = WORDS.map((w) => 20 * Math.log10(TARGET / w) * 0.7);

/** Uneven words, the volume automation drawn against them, and the evened-out result. */
export function FaderRideDiagram() {
  const slot = 26;
  const x = (i: number) => 46 + i * slot;
  const rideY = (db: number) => 66 - db * 2.2;
  const ride = RIDE.map(
    (db, i) =>
      `${i ? 'L' : 'M'}${x(i) - 4} ${rideY(db).toFixed(1)} L${x(i) + 20} ${rideY(db).toFixed(1)}`,
  ).join(' ');
  return (
    <Figure
      title="Riding the fader · even by hand"
      layout="one"
      label="Eight sung words. Before: their levels jump around, some twice as loud as others. Middle: a volume automation line that goes down on the loud words and up on the quiet ones. After: the words are much more even, but not flattened completely, so the performance still breathes."
    >
      <Pane
        viewBox="0 0 260 128"
        max="max-w-[520px]"
        caption={
          <>
            <Name>Turn the loud words down and the quiet ones up</Name>, with volume automation,
            before any compressor. The compressor then works less hard and sounds more natural.
          </>
        }
      >
        <path d="M40 40 H254 M40 122 H254" stroke="var(--color-line)" />
        <path d={`M40 ${rideY(0)} H254`} stroke="var(--color-line)" strokeDasharray="2 3" />
        {WORDS.map((w, i) => {
          const after = w * Math.pow(10, RIDE[i]! / 20);
          return (
            <g key={i}>
              <rect
                x={x(i)}
                y={40 - w * 30}
                width={16}
                height={w * 30}
                rx="1.5"
                fill="var(--color-blue)"
                fillOpacity="0.55"
              />
              <rect
                x={x(i)}
                y={122 - after * 30}
                width={16}
                height={after * 30}
                rx="1.5"
                fill="var(--color-green)"
              />
            </g>
          );
        })}
        <path
          d={ride}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <g {...SMALL}>
          <text x={4} y={30} fill="var(--color-blue)">
            before
          </text>
          <text x={4} y={rideY(0) + 3} fill="var(--color-amber)">
            ride
          </text>
          <text x={4} y={112} fill="var(--color-green)">
            after
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ Fletcher-Munson */

const ELX = (f: number) => 34 + logHz(f) * 216;
/** 10…125 dB SPL to y. */
const ELY = (db: number) => 100 - ((db - 10) / 115) * 92;
const contour = (phon: 40 | 80) =>
  EQUAL_LOUDNESS[phon]
    .map(([f, db], i) => `${i ? 'L' : 'M'}${ELX(f).toFixed(1)} ${ELY(db).toFixed(1)}`)
    .join(' ');

/** Two equal-loudness contours: how loud each frequency must be to sound equally loud. */
export function EqualLoudnessDiagram() {
  return (
    <Figure
      title="Fletcher-Munson · how loud things sound"
      layout="one"
      label="Two equal-loudness curves, from ISO 226, the modern version of the Fletcher-Munson curves. Across is frequency from 20 hertz to 20 kilohertz; up is sound level. Each curve joins the levels that sound equally loud. Both dip lowest around 3 to 4 kilohertz, where hearing is most sensitive, and rise steeply in the bass. The quiet curve, 40 phon, rises much more in the bass than the loud curve, 80 phon: at low volume you hear far less bass and treble."
    >
      <Pane
        viewBox="0 0 260 120"
        max="max-w-[520px]"
        caption={
          <>
            <Name>Turn it down and the bass and the highest treble fade first.</Name> Turn it up and
            everything sounds fuller. Mix at a moderate level, check quiet and loud, and compare
            tracks at the same loudness, or the louder one always wins.
          </>
        }
      >
        <rect x={34} y={8} width={216} height={92} fill="var(--color-well)" />
        {[100, 1000, 10000].map((f) => (
          <path key={f} d={`M${ELX(f)} 8 V100`} stroke="var(--color-line)" />
        ))}
        <path d={contour(80)} fill="none" stroke="var(--color-amber)" strokeWidth="2.5" />
        <path d={contour(40)} fill="none" stroke="var(--color-blue)" strokeWidth="2.5" />
        <g {...SMALL}>
          <text x={ELX(1000)} y={ELY(80) - 7} textAnchor="middle" fill="var(--color-amber)">
            loud (80 phon)
          </text>
          <text x={ELX(1000)} y={ELY(40) + 13} textAnchor="middle" fill="var(--color-blue)">
            quiet (40 phon)
          </text>
          <text x={ELX(3150)} y={64} textAnchor="middle" fill="var(--color-dim)">
            most sensitive
          </text>
          <text x={30} y={14} textAnchor="end" fill="var(--color-dim)">
            dB
          </text>
          <text x={ELX(100)} y={112} textAnchor="middle" fill="var(--color-dim)">
            100 Hz
          </text>
          <text x={ELX(1000)} y={112} textAnchor="middle" fill="var(--color-dim)">
            1 kHz
          </text>
          <text x={ELX(10000)} y={112} textAnchor="middle" fill="var(--color-dim)">
            10 kHz
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ true peak */

/** A sine sampled four times a cycle, half a step off its peaks: the wave goes over 0 dBFS. */
export function TruePeakDiagram() {
  const over = intersampleOver(4, Math.PI / 4);
  const cy = 56;
  const amp = 40;
  const ceiling = amp * Math.sin(Math.PI / 4);
  const x0 = 14;
  const w = 236;
  const cycles = 2;
  const samples = Array.from({ length: cycles * 4 + 1 }, (_, k) => {
    const t = k / (cycles * 4);
    return { x: x0 + t * w, y: cy - amp * Math.sin(Math.PI / 4 + TAU * cycles * t) };
  });
  const wave = plot(x0, w, cy, amp, (t) => Math.sin(Math.PI / 4 + TAU * cycles * t), 160);
  return (
    <Figure
      title="True peak · between the samples"
      layout="one"
      label={`A sine wave stored as samples, four per cycle, none of them on the wave's peaks. The samples reach exactly 0 dBFS, so a sample peak meter reads 0. The smooth wave a converter rebuilds between them goes about ${over.toFixed(1)} dB higher, over 0 dBFS: a true peak that can clip.`}
    >
      <Pane
        viewBox="0 0 260 112"
        max="max-w-[520px]"
        caption={
          <>
            <Name>The samples say 0 dBFS; the real wave goes {over.toFixed(0)} dB over.</Name> A
            converter or an MP3 encoder rebuilds the wave between the samples, and it can clip. That
            is why a master&apos;s limiter ceiling sits at −1 dBTP, with true peak on.
          </>
        }
      >
        <rect
          x={x0}
          y={cy - amp - 4}
          width={w}
          height={amp - ceiling + 4}
          fill="var(--color-pink)"
          fillOpacity="0.12"
        />
        <rect
          x={x0}
          y={cy + ceiling}
          width={w}
          height={amp - ceiling + 4}
          fill="var(--color-pink)"
          fillOpacity="0.12"
        />
        <path
          d={`M${x0} ${cy - ceiling} H${x0 + w} M${x0} ${cy + ceiling} H${x0 + w}`}
          stroke="var(--color-pink)"
          strokeDasharray="3 3"
        />
        <path d={`M${x0} ${cy} H${x0 + w}`} stroke="var(--color-line)" />
        <path d={wave} fill="none" stroke="var(--color-blue)" strokeWidth="2" />
        {samples.map((s, k) => (
          <g key={k}>
            <path d={`M${s.x} ${cy} V${s.y}`} stroke="var(--color-ink)" strokeWidth="1.2" />
            <circle cx={s.x} cy={s.y} r="3" fill="var(--color-ink)" />
          </g>
        ))}
        <g {...SMALL}>
          <text x={x0 + w} y={cy - ceiling - 3} textAnchor="end" fill="var(--color-pink)">
            0 dBFS
          </text>
          <text x={x0 + w * 0.125} y={cy - amp - 6} textAnchor="middle" fill="var(--color-blue)">
            +{over.toFixed(1)} dB
          </text>
          <text x={x0} y={cy + amp + 14} fill="var(--color-ink)">
            ● samples
          </text>
          <text x={x0 + 70} y={cy + amp + 14} fill="var(--color-blue)">
            the rebuilt wave
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ dither */

const DITHER_BITS = 3;
const STEP = 2 / 2 ** DITHER_BITS;

function DitherPane({ dithered }: { dithered: boolean }) {
  const n = 120;
  const x0 = 10;
  const w = 240;
  const cy = 42;
  const scale = 30 / (STEP * 1.6);
  const value = (i: number) => 0.32 * Math.sin((TAU * 2 * i) / n);
  const out = Array.from({ length: n }, (_, i) => {
    // Triangular (TPDF) dither: two random values added, one step wide each.
    const noise = dithered ? (hash(i) + hash(i + 977) - 1) * STEP : 0;
    return quantize(value(i) + noise, DITHER_BITS);
  });
  const steps = out
    .map((v, i) => {
      const xa = x0 + (i / n) * w;
      const xb = x0 + ((i + 1) / n) * w;
      const y = (cy - v * scale).toFixed(1);
      return `${i ? 'L' : 'M'}${xa.toFixed(1)} ${y} L${xb.toFixed(1)} ${y}`;
    })
    .join(' ');
  const ideal = plot(x0, w, cy, 0.32 * scale, (t) => Math.sin(TAU * 2 * t), 120);
  return (
    <>
      {[-2, -1, 0, 1, 2].map((k) => (
        <path key={k} d={`M${x0} ${cy - k * STEP * scale} H${x0 + w}`} stroke="var(--color-line)" />
      ))}
      <path
        d={ideal}
        fill="none"
        stroke="var(--color-faint)"
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />
      <path
        d={steps}
        fill="none"
        stroke={dithered ? 'var(--color-green)' : 'var(--color-pink)'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </>
  );
}

/** A very quiet sine cut to a few bits: truncated into a staircase, or dithered into noise. */
export function DitherDiagram() {
  return (
    <Figure
      title="Dither · lowering the bit depth"
      label="A very quiet sine wave, dashed, stored with only a few levels available, shown as grid lines. Without dither, each point is rounded to the nearest level and the wave becomes a coarse staircase, which you hear as gritty distortion that follows the music. With dither, a little random noise is added before rounding: the result jumps between levels, but on average it follows the original wave, and you hear a faint, steady hiss instead of distortion."
    >
      <Pane
        viewBox="0 0 260 84"
        caption={
          <>
            <Name>Rounded, no dither.</Name> Quiet parts turn into a staircase: grainy distortion on
            fades and reverb tails.
          </>
        }
      >
        <DitherPane dithered={false} />
      </Pane>
      <Pane
        viewBox="0 0 260 84"
        caption={
          <>
            <Name>Dithered.</Name> A whisper of noise first. The steps blur and, on average, follow
            the wave: smooth tails with a faint hiss.
          </>
        }
      >
        <DitherPane dithered />
      </Pane>
    </Figure>
  );
}
