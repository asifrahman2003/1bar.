/**
 * @file src/components/notes/DeviceMapDiagrams.tsx
 * @author Asifur Rahman
 * @description A map of one Live synth: its sections as numbered boxes in roughly the places they
 * sit in the device, with the real control names, and a legend that says what each section does,
 * why you would touch it and when.
 *
 * It is a schematic in the site's own style, not a copy of the device. On a narrow screen the boxes
 * stack in reading order. Data: `content/deviceMaps.ts`.
 */

import type { CSSProperties } from 'react';
import { deviceMap } from '@/content/deviceMaps';
import { biquadMagnitude, logPosition } from '@/theory/synth';
import { Caption, Figure, Name, Pane, SMALL, Tiny } from './figureKit';

const Num = ({ n }: { n: number }) => (
  <span className="flex size-[18px] flex-none items-center justify-center rounded-[3px] bg-amber font-mono text-[11px] leading-none font-bold text-bg">
    {n}
  </span>
);

export function DeviceMap({ synth }: { synth: string }) {
  const m = deviceMap(synth);
  const grid = {
    '--map-cols': m.cols,
    '--map-areas': m.areas.map((row) => `"${row}"`).join(' '),
  } as CSSProperties;
  return (
    <Figure
      title={`${m.synth} · device map`}
      layout="one"
      label={`A map of ${m.synth}: its ${m.sections.length} sections as numbered boxes, laid out roughly as they sit in the device in Live. ${m.sections
        .map(
          (s, i) =>
            `${i + 1}, ${s.title}${s.where ? ` (${s.where})` : ''}. Controls${s.rows ? ` on each of rows ${s.rows.join(', ')}` : ''}: ${s.controls.join('; ')}. ${s.what} ${s.why} When: ${s.when}`,
        )
        .join(' ')} ${m.note}`}
    >
      <div
        className="grid grid-cols-1 gap-1.5 rounded-[3px] bg-well p-2 @[440px]:grid-cols-2 @[720px]:[grid-template-columns:var(--map-cols)] @[720px]:[grid-template-areas:var(--map-areas)]"
        style={grid}
      >
        {m.sections.map((s, i) => (
          <div
            key={s.area}
            className="flex min-w-0 flex-col gap-1 rounded-[3px] border border-line bg-panel p-2 @[720px]:[grid-area:var(--map-area)]"
            style={{ '--map-area': s.area } as CSSProperties}
          >
            <span className="flex items-center gap-1.5">
              <Num n={i + 1} />
              <span className="min-w-0 text-[13px] leading-tight font-semibold">{s.title}</span>
            </span>
            {s.where ? <Tiny className="leading-snug">{s.where}</Tiny> : null}
            {/*
              The controls share the box's height, so a section that is tall in the device is
              drawn as tall rows, not as a short list above an empty space.
            */}
            <div className="flex flex-1 flex-col gap-1">
              {s.rows
                ? s.rows.map((row) => (
                    <div
                      key={row}
                      className="flex flex-1 items-center gap-2 rounded-[2px] bg-inset px-1.5 py-1"
                    >
                      <span className="w-3 flex-none font-mono text-[12px] font-bold text-amber">
                        {row}
                      </span>
                      <span className="flex min-w-0 flex-wrap gap-1">
                        {s.controls.map((c) => (
                          <span
                            key={c}
                            className="rounded-[2px] bg-raised px-1.5 py-0.5 text-[11px] leading-snug text-dim"
                          >
                            {c}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))
                : s.controls.map((c) => (
                    <span
                      key={c}
                      className="flex flex-1 items-center rounded-[2px] bg-inset px-1.5 py-1 text-[12px] leading-snug [overflow-wrap:anywhere] text-dim"
                    >
                      {c}
                    </span>
                  ))}
            </div>
          </div>
        ))}
      </div>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {m.sections.map((s, i) => (
          <li key={s.area} className="flex gap-2.5">
            <span className="pt-0.5">
              <Num n={i + 1} />
            </span>
            <span className="min-w-0 text-[14px] leading-snug text-dim">
              <Name>{s.title}.</Name> {s.what} {s.why}{' '}
              <span className="font-mono text-[11px] tracking-[0.06em] text-amber uppercase">
                When
              </span>{' '}
              {s.when}
            </span>
          </li>
        ))}
      </ol>
      <Caption>
        <Name>Find the number in Live.</Name> {m.note}
      </Caption>
    </Figure>
  );
}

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
