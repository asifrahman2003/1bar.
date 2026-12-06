/**
 * @file src/components/notes/SynthDiagrams.tsx
 * @author Asifur Rahman
 * @description Small static diagrams for the synth notes: the signal path (oscillator, filter,
 * envelope and the LFO) and the ADSR envelope panel. Exports `SignalPath`, `Envelope` and
 * `EnvelopeStage`.
 */

import type { ReactNode } from 'react';

const STAGES = [
  { n: '1 · Makes sound', name: 'Oscillator', color: 'var(--color-amber)' },
  { n: '2 · Shapes tone', name: 'Filter', color: 'var(--color-green)' },
  { n: '3 · Shapes time', name: 'Envelope', color: 'var(--color-blue)' },
] as const;

/** Oscillator → filter → envelope, with the LFO that can move any knob. */
export function SignalPath() {
  return (
    <section
      aria-label="Signal path"
      className="flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">Signal path</p>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-1">
        {STAGES.map((s) => (
          <li
            key={s.name}
            className="flex flex-col gap-1 rounded-[3px] p-3.5 text-bg"
            style={{ background: s.color }}
          >
            <span className="font-mono text-[12px] font-bold uppercase">{s.n}</span>
            <span className="font-display text-[20px] font-medium">{s.name}</span>
          </li>
        ))}
        <li className="flex flex-col gap-1 rounded-[3px] border border-dashed border-violet p-3.5">
          <span className="font-mono text-[12px] font-bold uppercase text-violet">
            Moves any knob
          </span>
          <span className="font-display text-[20px] font-medium">LFO</span>
        </li>
      </ol>
    </section>
  );
}

/** The ADSR panel. Children are `EnvelopeStage`s, written in the MDX so the text stays searchable. */
export function Envelope({ children }: { children: ReactNode }) {
  return (
    <section
      aria-label="Envelope"
      className="flex flex-wrap items-center gap-8 rounded-[4px] border border-line bg-panel p-5"
    >
      <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-2.5">
        <p className="label">Envelope · ADSR</p>
        <svg
          role="img"
          aria-label="ADSR envelope: volume rises during attack, falls during decay, holds at the sustain level, then fades during release"
          viewBox="0 0 400 190"
          className="h-auto w-full"
        >
          {/* A drawn shape, not computed: y 160 is silence and y 20 full level; the stages end at
              x 90 (A), 160 (D), 290 (S, the key is held) and 390 (R). */}
          <path
            d="M10 160 L90 20 L160 80 L290 80 L390 160"
            fill="none"
            stroke="var(--color-amber)"
            strokeWidth="4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path d="M10 160 H390" stroke="var(--color-line)" strokeWidth="2" />
          <path
            d="M90 20 V160 M160 80 V160 M290 80 V160"
            stroke="var(--color-faint)"
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
          <g fill="var(--color-ink)" fontFamily="var(--font-mono)" fontSize="15" fontWeight="700">
            <text x="50" y="182" textAnchor="middle">
              A
            </text>
            <text x="125" y="182" textAnchor="middle">
              D
            </text>
            <text x="225" y="182" textAnchor="middle">
              S
            </text>
            <text x="340" y="182" textAnchor="middle">
              R
            </text>
          </g>
          <text
            x="225"
            y="68"
            textAnchor="middle"
            fill="var(--color-dim)"
            fontFamily="var(--font-mono)"
            fontSize="12"
          >
            key held
          </text>
        </svg>
      </div>
      <dl className="m-0 flex min-w-0 flex-[1_1_320px] flex-col gap-3">{children}</dl>
    </section>
  );
}

/** One stage in the ADSR panel: its name as a `<dt>`, what it does as a `<dd>`. */
export function EnvelopeStage({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{name}</dt>
      <dd className="m-0 text-[15px] text-dim">{children}</dd>
    </div>
  );
}
