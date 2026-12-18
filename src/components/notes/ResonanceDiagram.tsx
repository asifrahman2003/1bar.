/**
 * @file src/components/notes/ResonanceDiagram.tsx
 * @author Asifur Rahman
 * @description A low-pass filter drawn from the real filter maths at three resonance settings and
 * two slopes, for the "Synth words" note. Exports ResonanceDiagram.
 */

import { biquadMagnitude, logPosition } from '@/theory/synth';
import { Figure, Name, Pane, SMALL } from './figureKit';

/* ------------------------------------------------------------------ resonance and slope */

const BOX = { x0: 8, x1: 252, top: 10, zero: 40, bottom: 100 } as const;
const CUT = 1000;
/** dB to y: 0 dB at `zero`, +18 dB at the top, −36 dB at the bottom. */
const dbY = (db: number) => BOX.zero - (db / 18) * (BOX.zero - BOX.top);

function response(q: number, stages: 1 | 2): string {
  const out: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const f = 20 * Math.pow(1000, i / 120);
    const mag = Math.pow(biquadMagnitude('lowpass', CUT, q, f), stages);
    const y = dbY(20 * Math.log10(Math.max(mag, 1e-6)));
    // The curve leaves the graph at the bottom; stop drawing there.
    if (y > BOX.bottom) break;
    const x = BOX.x0 + logPosition(f) * (BOX.x1 - BOX.x0);
    out.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${Math.max(BOX.top, y).toFixed(1)}`);
  }
  return out.join(' ');
}

const cutX = BOX.x0 + logPosition(CUT) * (BOX.x1 - BOX.x0);

function Axes() {
  return (
    <>
      <line x1={BOX.x0} y1={BOX.zero} x2={BOX.x1} y2={BOX.zero} stroke="var(--color-line)" />
      <line
        x1={cutX}
        y1={BOX.top}
        x2={cutX}
        y2={BOX.bottom}
        stroke="var(--color-line)"
        strokeDasharray="3 3"
      />
      <text x={BOX.x0} y={114} fill="var(--color-dim)" {...SMALL}>
        low
      </text>
      <text x={cutX} y={114} textAnchor="middle" fill="var(--color-dim)" {...SMALL}>
        cutoff
      </text>
      <text x={BOX.x1} y={114} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
        high
      </text>
    </>
  );
}

const RES = [
  { q: 0.707, name: 'none', color: 'var(--color-dim)', width: 1.5 },
  { q: 2.5, name: 'some', color: 'var(--color-blue)', width: 1.8 },
  { q: 7, name: 'a lot', color: 'var(--color-amber)', width: 2.2 },
] as const;

/** A low-pass filter at three resonance settings, and at two slopes. */
export function ResonanceDiagram() {
  return (
    <Figure
      title="Filter · cutoff, resonance and slope"
      label="Two graphs of a low-pass filter: level against frequency, low on the left and high on the right, with a dashed line at the cutoff. Everything below the cutoff passes; everything above it is turned down. On the left, the same filter at three resonance settings. With none, the curve bends smoothly down at the cutoff. With some, a small bump appears at the cutoff. With a lot, there is a tall, narrow peak at the cutoff, about 17 decibels high: the filter rings at that frequency, which sounds nasal or whistling. On the right, two slopes with no resonance. The 12 decibel per octave filter falls away gently, so some brightness stays. The 24 decibel per octave filter falls twice as steeply, so the sound above the cutoff is gone sooner."
    >
      <Pane
        viewBox="0 0 260 118"
        caption={
          <>
            <Name>Resonance (Res, Reso, Q).</Name> A peak right at the cutoff. Grey none, blue some,
            amber a lot.
          </>
        }
      >
        <Axes />
        {RES.map((r) => (
          <path
            key={r.name}
            d={response(r.q, 1)}
            fill="none"
            stroke={r.color}
            strokeWidth={r.width}
            strokeLinejoin="round"
          />
        ))}
      </Pane>
      <Pane
        viewBox="0 0 260 118"
        caption={
          <>
            <Name>Slope.</Name> Blue is 12 dB per octave: gentle. Amber is 24 dB per octave: steep.
          </>
        }
      >
        <Axes />
        <path d={response(0.707, 1)} fill="none" stroke="var(--color-blue)" strokeWidth="1.8" />
        <path d={response(0.707, 2)} fill="none" stroke="var(--color-amber)" strokeWidth="2.2" />
      </Pane>
    </Figure>
  );
}
