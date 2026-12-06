/**
 * @file src/components/notes/MicPhaseDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for "Phase, mics and stereo": a delay as phase, comb filtering, the 3-to-1
 * rule, the proximity effect and mid/side. The numbers come from `src/theory/engineering.ts`.
 */

import { bleedDb, combGain, phaseDegrees, proximityBoost, toMidSide } from '@/theory/engineering';
import { Figure, Name, Pane, SMALL, TAU, logHz, plot } from './figureKit';

/* ------------------------------------------------------------------ phase */

const DELAY = 0.001;
const PHASE_CASES = [
  { f: 100, text: 'Barely out of step. The sum is full.', color: 'var(--color-green)' },
  { f: 500, text: 'Half a cycle out: the two cancel.', color: 'var(--color-pink)' },
  { f: 1000, text: 'A whole cycle late, so back in step.', color: 'var(--color-green)' },
] as const;

/** One 1 ms delay seen at three frequencies: a different phase shift at each. */
export function PhaseShiftDiagram() {
  return (
    <Figure
      title="Phase · one delay, many shifts"
      layout="three"
      label={`A sound and a copy of it 1 millisecond late, seen at three frequencies. ${PHASE_CASES.map((c) => `At ${c.f} hertz the copy is ${phaseDegrees(c.f, DELAY).toFixed(0)} degrees out of step: ${c.text}`).join(' ')} So a small delay never moves everything the same way: it cancels some frequencies and boosts others.`}
    >
      {PHASE_CASES.map((c) => {
        const deg = phaseDegrees(c.f, DELAY);
        const phi = (deg / 360) * TAU;
        const sum = Math.abs(2 * Math.cos(phi / 2));
        return (
          <Pane
            key={c.f}
            viewBox="0 0 200 106"
            caption={
              <>
                <Name>
                  {c.f} Hz, {deg.toFixed(0)}°.
                </Name>{' '}
                {c.text}
              </>
            }
          >
            <path d="M8 28 H192 M8 80 H192" stroke="var(--color-line)" />
            <path
              d={plot(8, 184, 28, 12, (t) => Math.sin(TAU * 2 * t), 96)}
              fill="none"
              stroke="var(--color-blue)"
              strokeWidth="2"
            />
            <path
              d={plot(8, 184, 28, 12, (t) => Math.sin(TAU * 2 * t - phi), 96)}
              fill="none"
              stroke="var(--color-amber)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <path
              d={plot(8, 184, 80, 12 * sum, (t) => Math.sin(TAU * 2 * t - phi / 2), 96)}
              fill="none"
              stroke={c.color}
              strokeWidth="2.5"
            />
            <g {...SMALL} fill="var(--color-dim)">
              <text x={8} y={8}>
                sound + copy 1 ms late
              </text>
              <text x={8} y={52}>
                together
              </text>
            </g>
          </Pane>
        );
      })}
    </Figure>
  );
}

/* ------------------------------------------------------------------ comb filtering */

const CX = (f: number) => 26 + logHz(f) * 226;
/** +8…−24 dB to y. */
const CY = (db: number) => 12 + ((8 - Math.max(db, -24)) / 32) * 84;
const combPath = (mix: number) =>
  Array.from({ length: 900 }, (_, i) => {
    const f = 20 * Math.pow(1000, i / 899);
    return `${i ? 'L' : 'M'}${CX(f).toFixed(1)} ${CY(combGain(f, DELAY, mix)).toFixed(1)}`;
  }).join(' ');

/** The frequency response of a sound plus a 1 ms late copy: equal level, and 3:1 quieter. */
export function CombFilterDiagram() {
  const third = bleedDb(3);
  return (
    <Figure
      title="Comb filtering · notches in a row"
      layout="one"
      label={`The frequency response of a sound mixed with a copy of itself 1 millisecond late. With the copy as loud as the original, deep notches fall at 500 hertz, 1.5 kilohertz, 2.5 kilohertz and so on, with 6 dB peaks between: the teeth of a comb. With the copy ${Math.abs(third).toFixed(1)} dB quieter, as with mics placed by the 3-to-1 rule, the same pattern is only a few dB deep.`}
    >
      <Pane
        viewBox="0 0 260 118"
        max="max-w-[560px]"
        caption={
          <>
            <Name>Two copies of a sound, slightly apart in time, make a comb.</Name> Notches every 1
            kHz for a 1 ms gap. It sounds hollow and phasey. A quieter copy makes the teeth shallow,
            which is why mic distance matters.
          </>
        }
      >
        <rect x={26} y={12} width={226} height={84} fill="var(--color-well)" />
        <path d={`M26 ${CY(0)} H252`} stroke="var(--color-line)" strokeDasharray="2 3" />
        {[100, 1000, 10000].map((f) => (
          <path key={f} d={`M${CX(f)} 12 V96`} stroke="var(--color-line)" />
        ))}
        <path d={combPath(1)} fill="none" stroke="var(--color-pink)" strokeWidth="1.4" />
        <path d={combPath(1 / 3)} fill="none" stroke="var(--color-green)" strokeWidth="2" />
        <g {...SMALL}>
          <text x={22} y={CY(0) + 3} textAnchor="end" fill="var(--color-dim)">
            0
          </text>
          <text x={22} y={CY(-24) + 3} textAnchor="end" fill="var(--color-dim)">
            −24
          </text>
          <text x={CX(100)} y={108} textAnchor="middle" fill="var(--color-dim)">
            100 Hz
          </text>
          <text x={CX(1000)} y={108} textAnchor="middle" fill="var(--color-dim)">
            1 kHz
          </text>
          <text x={CX(10000)} y={108} textAnchor="middle" fill="var(--color-dim)">
            10 kHz
          </text>
          <text x={30} y={9} fill="var(--color-pink)">
            copy as loud
          </text>
          <text x={110} y={9} fill="var(--color-green)">
            copy {third.toFixed(1)} dB (3:1)
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ 3 to 1 rule */

/** A mic hanging from a stand, capsule pointing down at its singer. Its tip is at (x, y). */
const HangingMic = ({ x, y, label }: { x: number; y: number; label: string }) => (
  <g>
    <path d={`M${x} ${y - 14} V${y - 30}`} stroke="var(--color-faint)" strokeWidth="2" />
    <rect x={x - 5} y={y - 15} width={10} height={15} rx="5" fill="var(--color-ink)" />
    <text x={x} y={y - 35} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
      {label}
    </text>
  </g>
);

/** Two singers, two mics: the second mic at least three times as far from the first singer. */
export function ThreeToOneDiagram() {
  // One unit is singer 1 to mic 1. Mic 2 sits over singer 2, three units from singer 1.
  const unit = 34;
  const s1 = { x: 72, y: 96 };
  const s2 = { x: s1.x + Math.sqrt((3 * unit) ** 2 - unit ** 2), y: 96 };
  const m1 = { x: s1.x, y: s1.y - unit };
  const m2 = { x: s2.x, y: s2.y - unit };
  return (
    <Figure
      title="The 3-to-1 rule · two mics, little bleed"
      layout="one"
      label={`Two singers, each with a mic hanging just above them. Singer one is 1 unit from their own mic and 3 units from the other mic. By the inverse-square law, three times the distance is about ${Math.abs(bleedDb(3)).toFixed(1)} dB quieter, so singer one leaks into the second mic only faintly, and the comb filtering when the two mics are mixed stays mild.`}
    >
      <Pane
        viewBox="0 0 260 124"
        max="max-w-[480px]"
        caption={
          <>
            <Name>Put the other mic at least 3 times as far away.</Name> If a singer is 10 cm from
            their own mic, keep other mics 30 cm or more from them. Their spill then arrives about{' '}
            {Math.abs(bleedDb(3)).toFixed(0)} dB quieter, and the comb is shallow.
          </>
        }
      >
        <path
          d={`M${s1.x} ${s1.y - 10} V${m1.y + 2}`}
          stroke="var(--color-green)"
          strokeWidth="2.5"
        />
        <path
          d={`M${s2.x} ${s2.y - 10} V${m2.y + 2}`}
          stroke="var(--color-blue)"
          strokeWidth="2.5"
        />
        <path
          d={`M${s1.x} ${s1.y} L${m2.x} ${m2.y}`}
          stroke="var(--color-pink)"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          strokeOpacity="0.9"
        />
        <circle cx={s1.x} cy={s1.y} r="9" fill="var(--color-amber)" />
        <circle cx={s2.x} cy={s2.y} r="9" fill="var(--color-blue)" />
        <HangingMic x={m1.x} y={m1.y} label="mic 1" />
        <HangingMic x={m2.x} y={m2.y} label="mic 2" />
        <g {...SMALL}>
          <text x={s1.x - 8} y={(s1.y + m1.y) / 2 + 3} textAnchor="end" fill="var(--color-green)">
            1×
          </text>
          <text x={(s1.x + s2.x) / 2 + 2} y={s1.y + 6} textAnchor="middle" fill="var(--color-pink)">
            3×: {bleedDb(3).toFixed(1)} dB
          </text>
          <text x={s1.x} y={s1.y + 22} textAnchor="middle" fill="var(--color-amber)">
            singer 1
          </text>
          <text x={s2.x} y={s2.y + 22} textAnchor="middle" fill="var(--color-blue)">
            singer 2
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ proximity effect */

const DISTANCES = [
  { m: 0.05, name: '5 cm', color: 'var(--color-pink)' },
  { m: 0.15, name: '15 cm', color: 'var(--color-amber)' },
  { m: 0.5, name: '50 cm', color: 'var(--color-green)' },
] as const;
const PX = (f: number) => 26 + logHz(f) * 226;
/** 0…+30 dB to y. */
const PY = (db: number) => 92 - (Math.min(db, 30) / 30) * 78;

/** The bass boost of a cardioid mic at three distances. */
export function ProximityDiagram() {
  return (
    <Figure
      title="Proximity effect · closer means bassier"
      layout="one"
      label={`The bass boost of a cardioid mic at three distances from the source, across frequency. ${DISTANCES.map((d) => `At ${d.name}, about ${proximityBoost('cardioid', 100, d.m).toFixed(0)} dB extra at 100 hertz`).join('; ')}. The boost fades out higher up and is gone by about 1 kilohertz. Omni mics have no proximity effect.`}
    >
      <Pane
        viewBox="0 0 260 112"
        max="max-w-[560px]"
        caption={
          <>
            <Name>Move a directional mic closer and the bass swells.</Name> Use it for a warm, close
            vocal, or back off and high-pass if it booms. An omni mic does not do this.
          </>
        }
      >
        <rect x={26} y={10} width={226} height={82} fill="var(--color-well)" />
        {[100, 1000, 10000].map((f) => (
          <path key={f} d={`M${PX(f)} 10 V92`} stroke="var(--color-line)" />
        ))}
        {DISTANCES.map((d) => (
          <path
            key={d.name}
            d={plot(
              26,
              226,
              0,
              1,
              (t) => -PY(proximityBoost('cardioid', 20 * Math.pow(1000, t), d.m)),
              160,
            )}
            fill="none"
            stroke={d.color}
            strokeWidth="2.5"
          />
        ))}
        <g {...SMALL}>
          {DISTANCES.map((d, i) => (
            <text key={d.name} x={246} y={24 + i * 13} textAnchor="end" fill={d.color}>
              {d.name} away
            </text>
          ))}
          <text x={22} y={PY(0) + 3} textAnchor="end" fill="var(--color-dim)">
            0
          </text>
          <text x={22} y={PY(30) + 3} textAnchor="end" fill="var(--color-dim)">
            +30
          </text>
          <text x={PX(100)} y={104} textAnchor="middle" fill="var(--color-dim)">
            100 Hz
          </text>
          <text x={PX(1000)} y={104} textAnchor="middle" fill="var(--color-dim)">
            1 kHz
          </text>
          <text x={PX(10000)} y={104} textAnchor="middle" fill="var(--color-dim)">
            10 kHz
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ mid/side */

const shared = (t: number) => Math.sin(TAU * 2 * t);
const differs = (t: number) => 0.4 * Math.sin(TAU * 9 * t);
const left = (t: number) => shared(t) + differs(t);
const right = (t: number) => shared(t) - differs(t);

/** Left and right turned into mid (what they share) and side (what differs). */
export function MidSideDiagram() {
  const rows = [
    { name: 'L', f: left, color: 'var(--color-blue)' },
    { name: 'R', f: right, color: 'var(--color-blue)' },
    {
      name: 'mid',
      f: (t: number) => toMidSide(left(t), right(t)).mid,
      color: 'var(--color-amber)',
    },
    {
      name: 'side',
      f: (t: number) => toMidSide(left(t), right(t)).side,
      color: 'var(--color-violet)',
    },
  ] as const;
  return (
    <Figure
      title="Mid/side · centre and edges"
      layout="one"
      label="A stereo sound as left and right channels, which look almost the same. Mid is left plus right, halved: what both share, the centre of the image, here the slow wave. Side is left minus right, halved: only what differs, the width, here the fast ripple. Left is mid plus side, and right is mid minus side, so nothing is lost."
    >
      <Pane
        viewBox="0 0 260 132"
        max="max-w-[520px]"
        caption={
          <>
            <Name>Mid is what both sides share; side is what differs.</Name> Mid = (L + R) ÷ 2, side
            = (L − R) ÷ 2, and they turn back into L and R exactly. Process them apart: EQ Eight in
            M/S mode can cut lows from the side only, or brighten the side for width without
            touching the vocal in the centre.
          </>
        }
      >
        {rows.map((r, i) => {
          const y = 18 + i * 30 + (i >= 2 ? 6 : 0);
          return (
            <g key={r.name}>
              <path d={`M40 ${y} H252`} stroke="var(--color-line)" />
              <path
                d={plot(40, 212, y, 9, r.f, 200)}
                fill="none"
                stroke={r.color}
                strokeWidth="2"
              />
              <text x={4} y={y + 3} fill={r.color} {...SMALL}>
                {r.name}
              </text>
            </g>
          );
        })}
        <path d="M4 66 H252" stroke="var(--color-faint)" strokeDasharray="2 3" />
      </Pane>
    </Figure>
  );
}
