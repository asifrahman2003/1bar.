/**
 * @file src/components/notes/LiveSynthDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for the "Live's synths" notes. They explain how each instrument is put
 * together; they are not pictures of the devices.
 *
 * The map, the job chart and every signal-flow drawing read `src/content/liveSynths.ts`; the curves
 * come from `src/theory/liveSynths.ts`.
 */

import { Fragment, type ReactNode } from 'react';
import {
  EXCITER_TYPES,
  KIND_BLURB,
  LEARNING_ORDER,
  LIVE_SYNTHS,
  RESONATOR_TYPES,
  SYNTH_JOBS,
  SYNTH_KINDS,
  liveSynth,
  type Edition,
  type SynthKind,
} from '@/content/liveSynths';
import { cyclingEnvelope, fmSample, tableSample } from '@/theory/liveSynths';
import { Caption, Figure, FONT, Name, Pane, plot, SMALL, Tiny } from './figureKit';

const KIND_COLOR: Readonly<Record<SynthKind, string>> = {
  Subtractive: 'var(--color-amber)',
  FM: 'var(--color-pink)',
  Wavetable: 'var(--color-blue)',
  'Macro oscillators': 'var(--color-violet)',
  'Physical modelling': 'var(--color-green)',
};

const EDITION_MARK: Readonly<Record<Edition, string>> = {
  Intro: 'INTRO +',
  Standard: 'STANDARD +',
  Suite: 'SUITE',
};

const EDITION_WORDS: Readonly<Record<Edition, string>> = {
  Intro: 'in Live Intro, Standard and Suite',
  Standard: 'in Live Standard and Suite',
  Suite: 'in Live Suite only',
};

const EditionMark = ({ edition }: { edition: Edition }) => (
  <span
    className="rounded-[3px] border px-1 font-mono text-[9.5px] leading-[14px] font-bold tracking-wide whitespace-nowrap"
    style={
      edition === 'Suite'
        ? { borderColor: 'var(--color-amber)', color: 'var(--color-amber)' }
        : { borderColor: 'var(--color-faint)', color: 'var(--color-dim)' }
    }
  >
    {EDITION_MARK[edition]}
  </span>
);

const Box = ({ children, color }: { children: ReactNode; color?: string }) => (
  <span
    className="rounded-[3px] px-2 py-1 text-[13px] font-semibold whitespace-nowrap"
    style={
      color
        ? { background: color, color: 'var(--color-bg)' }
        : { border: '1px solid var(--color-line)', background: 'var(--color-panel)' }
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

/* ------------------------------------------------------------------ the overview */

const byKind = SYNTH_KINDS.map((kind) => ({
  kind,
  color: KIND_COLOR[kind],
  synths: LIVE_SYNTHS.filter((s) => s.kind === kind),
}));

/** Every Live synth, grouped by the kind of synthesis, with the edition that has it. */
export function LiveSynthMap() {
  return (
    <Figure
      title="Live's synths · by kind of synthesis"
      layout="one"
      label={`Live's eight synthesizers grouped by kind of synthesis. ${byKind
        .map(
          (g) =>
            `${g.kind}: ${KIND_BLURB[g.kind]} ${g.synths
              .map((s) => `${s.name}, ${EDITION_WORDS[s.edition]}, ${s.sources}`)
              .join('; ')}`,
        )
        .join('. ')}.`}
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-2">
        {byKind.map((g) => (
          <div key={g.kind} className="flex min-w-0 flex-col gap-1.5 rounded-[3px] bg-inset p-3">
            <span className="text-[13px] font-semibold" style={{ color: g.color }}>
              {g.kind}
            </span>
            <span className="text-[12px] leading-snug text-dim">{KIND_BLURB[g.kind]}</span>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {g.synths.map((s) => (
                <li key={s.name} className="flex flex-col gap-0.5 rounded-[3px] bg-well p-2">
                  <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span className="text-[14px] font-semibold">{s.name}</span>
                    <EditionMark edition={s.edition} />
                  </span>
                  <span className="text-[12px] leading-snug text-dim">{s.sources}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Caption>
        <Name>Five kinds, eight synths.</Name> The mark is the smallest Live 12 edition that has the
        synth: INTRO + means Intro and up, STANDARD + means Standard and Suite, SUITE means Suite
        only.
      </Caption>
    </Figure>
  );
}

const byJob = SYNTH_JOBS.map((job) => ({
  job,
  synths: LEARNING_ORDER.filter((s) => s.jobs.includes(job)),
}));

/** Which synths to reach for, job by job, and the order to learn them in. */
export function LiveSynthJobs() {
  return (
    <Figure
      title="Which synth for which job"
      layout="one"
      label={`Which Live synth to reach for, by job. ${byJob
        .map(
          (g) =>
            `${g.job}: ${g.synths
              .map((s) => (s.edition === 'Suite' ? `${s.name} (Suite only)` : s.name))
              .join(', ')}`,
        )
        .join('. ')}. The order to learn them in: ${LEARNING_ORDER.map(
        (s, i) => `${i + 1}, ${s.name}`,
      ).join('; ')}.`}
    >
      <div className="flex flex-col gap-1.5 rounded-[3px] bg-well p-3">
        {byJob.map((g) => (
          <div
            key={g.job}
            className="flex flex-col gap-1.5 border-b border-line pb-1.5 last:border-b-0 last:pb-0 min-[560px]:flex-row min-[560px]:items-center"
          >
            <Tiny className="flex-none uppercase min-[560px]:w-[150px]">{g.job}</Tiny>
            <span className="flex flex-wrap items-center gap-1.5">
              {g.synths.map((s) => (
                <span
                  key={s.name}
                  className="flex items-center gap-1.5 rounded-[3px] border border-line bg-panel px-2 py-1 text-[13px] font-semibold whitespace-nowrap"
                >
                  <span
                    className="size-2 rounded-[2px]"
                    style={{ background: KIND_COLOR[s.kind] }}
                  />
                  {s.name}
                  {s.edition === 'Suite' ? <EditionMark edition="Suite" /> : null}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {SYNTH_KINDS.map((k) => (
          <span key={k} className="flex items-center gap-1.5 text-[12px] text-dim">
            <span className="size-2 rounded-[2px]" style={{ background: KIND_COLOR[k] }} />
            {k}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1.5">
        <Tiny className="uppercase">The order I would learn them in</Tiny>
        <ol className="m-0 flex list-none flex-wrap items-center gap-1.5 p-0">
          {LEARNING_ORDER.map((s, i) => (
            <li key={s.name} className="flex items-center gap-1.5">
              {i ? <Arrow /> : null}
              <span className="flex items-center gap-1.5 rounded-[3px] bg-well px-2 py-1 text-[13px] font-semibold whitespace-nowrap">
                <span className="font-mono text-[11px] text-amber">{i + 1}</span>
                {s.name}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Caption>
        <Name>Start on the left of each row.</Name> The synths in a row are in learning order, so
        the first one is the easiest way to that sound.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ signal flow */

/** One synth's sections in the order the sound flows, and what its modulators move. */
export function SynthFlow({ synth }: { synth: string }) {
  const s = liveSynth(synth);
  const color = KIND_COLOR[s.kind];
  return (
    <Figure
      title={`${s.name} · signal flow`}
      layout="one"
      label={`How sound flows through ${s.name}. ${s.flow
        .map((st, i) => `${i ? 'Then' : 'First'} ${st.title}: ${st.parts.join(', ')}`)
        .join('. ')}. What moves the sound: ${s.mods
        .map((m) => `${m.name} moves ${m.moves}`)
        .join('; ')}.`}
    >
      <div className="flex flex-col gap-3 rounded-[3px] bg-well p-3">
        <div className="flex flex-wrap items-stretch gap-1.5">
          {s.flow.map((st, i) => (
            <Fragment key={st.title}>
              {i ? (
                <span className="flex items-center">
                  <Arrow />
                </span>
              ) : null}
              <div
                className="flex min-w-0 flex-col gap-1 rounded-[3px] border border-line bg-panel p-2"
                style={{ borderTop: `3px solid ${color}` }}
              >
                <span className="text-[13px] font-semibold">{st.title}</span>
                {st.parts.map((p) => (
                  <span key={p} className="text-[12px] leading-snug text-dim">
                    {p}
                  </span>
                ))}
              </div>
            </Fragment>
          ))}
        </div>
        <div className="flex flex-col gap-1.5 border-t border-line pt-2.5">
          <Tiny className="uppercase">What moves the sound</Tiny>
          {s.mods.map((m) => (
            <div key={m.name} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-[13px] font-semibold text-violet">{m.name}</span>
              <span className="text-[12px] leading-snug text-dim">→ {m.moves}</span>
            </div>
          ))}
        </div>
      </div>
      <Caption>
        <Name>Read it left to right.</Name> The boxes are the sections of {s.name} in the order the
        sound passes through them. The violet names move things over time.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ routings */

interface Routing {
  name: string;
  /** Each lane is one path, box by box. */
  lanes: readonly (readonly string[])[];
  say: string;
}

const routingLabel = (r: Routing) =>
  `${r.name}: ${r.lanes.map((l) => l.join(' into ')).join(', and ')}. ${r.say}`;

/** Full rows only: four routings as two by two, three as one row, never three and one alone. */
const ROUTING_COLS: Readonly<Record<number, string>> = {
  2: '@[480px]:grid-cols-2',
  3: '@[720px]:grid-cols-3',
  4: '@[480px]:grid-cols-2',
};

function Routings({ routings, color }: { routings: readonly Routing[]; color: string }) {
  return (
    <div className={`grid grid-cols-1 gap-2 ${ROUTING_COLS[routings.length] ?? ''}`}>
      {routings.map((r) => (
        <div key={r.name} className="flex min-w-0 flex-col gap-2 rounded-[3px] bg-well p-3">
          <span className="text-[13px] font-semibold" style={{ color }}>
            {r.name}
          </span>
          {r.lanes.map((lane, i) => (
            <div key={i} className="flex flex-wrap items-center gap-1">
              {lane.map((b, j) => (
                <Fragment key={b}>
                  {j ? <Arrow /> : null}
                  <Box>{b}</Box>
                </Fragment>
              ))}
            </div>
          ))}
          <span className="text-[12px] leading-snug text-dim">{r.say}</span>
        </div>
      ))}
    </div>
  );
}

const ANALOG_ROUTINGS: readonly Routing[] = [
  {
    name: 'Two synths side by side',
    lanes: [
      ['Osc1', 'Fil1', 'Amp1'],
      ['Osc2', 'Fil2', 'Amp2'],
    ],
    say: 'Parallel. Each oscillator has its own filter and amp, so you can layer two sounds.',
  },
  {
    name: 'Both into both',
    lanes: [
      ['Osc1 + 2', 'Fil1', 'Amp1'],
      ['Osc1 + 2', 'Fil2', 'Amp2'],
    ],
    say: 'Parallel. Both oscillators are split evenly between the two filters.',
  },
  {
    name: 'One filter',
    lanes: [['Osc1 + 2', 'Fil1', 'Amp1']],
    say: 'The simplest. Both oscillators go through Fil1 and Amp1; Fil2 and Amp2 are skipped.',
  },
  {
    name: 'Series',
    lanes: [['Osc1 + 2', 'Fil1', 'Fil2', 'Amp2']],
    say: 'Both oscillators go through Fil1, then Fil2: two filters shaping one sound.',
  },
];

/** Analog's four Quick Routing choices: two paths in parallel, one path, or two filters in series. */
export function AnalogRoutingDiagram() {
  return (
    <Figure
      title="Analog · the four Quick Routings"
      layout="one"
      label={`Analog has two oscillators, two filters and two amplifiers, and four quick ways to join them. ${ANALOG_ROUTINGS.map(routingLabel).join(' ')} By hand, the F1/F2 slider on each oscillator sets how much goes to each filter, and the To F2 slider sends the output of Fil1 on into Fil2.`}
    >
      <Routings routings={ANALOG_ROUTINGS} color="var(--color-amber)" />
      <Caption>
        <Name>Two of everything.</Name> The four Quick Routing buttons set these up for you. By
        hand, the F1/F2 slider on each oscillator chooses the filter, and To F2 sends Fil1 on into
        Fil2.
      </Caption>
    </Figure>
  );
}

const WAVETABLE_ROUTINGS: readonly Routing[] = [
  {
    name: 'Serial',
    lanes: [['Osc 1 + 2', 'Filter 1', 'Filter 2']],
    say: 'Everything goes through Filter 1, then Filter 2. The sub goes to both.',
  },
  {
    name: 'Parallel',
    lanes: [
      ['Osc 1 + 2', 'Filter 1'],
      ['Osc 1 + 2', 'Filter 2'],
    ],
    say: 'Both oscillators go to both filters, side by side. The sub goes to both.',
  },
  {
    name: 'Split',
    lanes: [
      ['Osc 1', 'Filter 1'],
      ['Osc 2', 'Filter 2'],
    ],
    say: 'Each oscillator gets its own filter. The sub is shared between the two.',
  },
];

/** Wavetable's three filter routings. */
export function WavetableRoutingDiagram() {
  return (
    <Figure
      title="Wavetable · three filter routings"
      layout="one"
      label={`Wavetable has two filters and three ways to route the oscillators into them. ${WAVETABLE_ROUTINGS.map(routingLabel).join(' ')}`}
    >
      <Routings routings={WAVETABLE_ROUTINGS} color="var(--color-blue)" />
      <Caption>
        <Name>Start with Serial and one filter.</Name> Use Split when the two oscillators are two
        different sounds, for example a filtered bass under an open top layer.
      </Caption>
    </Figure>
  );
}

const COLLISION_ROUTINGS: readonly Routing[] = [
  {
    name: '1 > 2 · in series',
    lanes: [['Mallet + Noise', 'Resonator 1', 'Resonator 2']],
    say: 'The hit rings Resonator 1, and that ringing drives Resonator 2: one object played through another. You still hear Resonator 1 through its own mixer.',
  },
  {
    name: '1 + 2 · in parallel',
    lanes: [
      ['Mallet + Noise', 'Resonator 1'],
      ['Mallet + Noise', 'Resonator 2'],
    ],
    say: 'The same hit rings both resonators side by side: two objects struck at once.',
  },
];

/** Collision's two structures. */
export function CollisionStructureDiagram() {
  return (
    <Figure
      title="Collision · Structure"
      layout="one"
      label={`Collision's Structure setting joins its two resonators in one of two ways. ${COLLISION_ROUTINGS.map(routingLabel).join(' ')}`}
    >
      <Routings routings={COLLISION_ROUTINGS} color="var(--color-green)" />
      <Caption>
        <Name>The mallet and noise only start the sound.</Name> The resonators are what you hear
        ring, so they decide the character.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ Drift */

const adsrPath = 'M12 100 L40 22 L74 56 L170 56 L236 100';

/** Drift's Envelope 2 as a one-shot ADSR, and switched to the Cycling Envelope. */
export function CyclingEnvelopeDiagram() {
  const cycle = (tilt: number, hold: number) =>
    plot(12, 236, 100, 78, (t) => cyclingEnvelope(t * 4, tilt, hold), 400);
  return (
    <Figure
      title="Drift · Envelope 2 or the Cycling Envelope"
      label="Two graphs of level against time. On the left, Envelope 2 as a normal envelope: it rises in the attack, falls in the decay to the sustain level, holds while the key is down, and fades in the release. It happens once per note. On the right, the same slot switched to the Cycling Envelope: it rises and falls over and over, four times here, like an LFO whose shape you set. Tilt moves the peak earlier or later in each cycle, and Hold keeps it at the top for longer."
    >
      <Pane
        viewBox="0 0 260 122"
        caption={
          <>
            <Name>Envelope 2.</Name> Once per note: attack, decay, sustain, release.
          </>
        }
      >
        <line x1={12} y1={100} x2={248} y2={100} stroke="var(--color-line)" />
        <path d={adsrPath} fill="none" stroke="var(--color-amber)" strokeWidth="2" />
        {(
          [
            ['A', 22],
            ['D', 54],
            ['S', 118],
            ['R', 200],
          ] as const
        ).map(([l, x]) => (
          <text key={l} x={x} y={116} fill="var(--color-dim)" {...SMALL}>
            {l}
          </text>
        ))}
        <text x={150} y={16} fill="var(--color-dim)" {...SMALL}>
          one note
        </text>
      </Pane>
      <Pane
        viewBox="0 0 260 122"
        caption={
          <>
            <Name>Cycling Envelope.</Name> Repeats while the note plays. Tilt leans it; Hold keeps
            it at the top.
          </>
        }
      >
        <line x1={12} y1={100} x2={248} y2={100} stroke="var(--color-line)" />
        <path
          d={cycle(0.5, 0)}
          fill="none"
          stroke="var(--color-faint)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <path d={cycle(0.15, 0.3)} fill="none" stroke="var(--color-violet)" strokeWidth="2" />
        <text x={12} y={116} fill="var(--color-dim)" {...SMALL}>
          dashed: even · violet: tilted, with hold
        </text>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ Operator */

interface Algorithm {
  name: string;
  /** Oscillator boxes: letter, column 0…3, row 0 (top) … 3 (bottom). */
  boxes: readonly (readonly [letter: string, col: number, row: number, carrier: boolean])[];
  /** Arrows from one box to another, by letter. */
  links: readonly (readonly [from: string, to: string])[];
  say: string;
  caption: string;
}

const ALGORITHMS: readonly Algorithm[] = [
  {
    name: 'A stack',
    boxes: [
      ['D', 1.5, 0, false],
      ['C', 1.5, 1, false],
      ['B', 1.5, 2, false],
      ['A', 1.5, 3, true],
    ],
    links: [
      ['D', 'C'],
      ['C', 'B'],
      ['B', 'A'],
    ],
    say: 'D bends C, C bends B, B bends A, and only A is heard',
    caption: 'One carrier, three modulators. The most extreme FM: metallic, harsh, noisy.',
  },
  {
    name: 'Two pairs',
    boxes: [
      ['B', 0.75, 2, false],
      ['A', 0.75, 3, true],
      ['D', 2.25, 2, false],
      ['C', 2.25, 3, true],
    ],
    links: [
      ['B', 'A'],
      ['D', 'C'],
    ],
    say: 'B bends A and D bends C, and A and C are both heard',
    caption: 'Two small FM sounds layered: a body and a bell on top, as in an electric piano.',
  },
  {
    name: 'Side by side',
    boxes: [
      ['A', 0, 3, true],
      ['B', 1, 3, true],
      ['C', 2, 3, true],
      ['D', 3, 3, true],
    ],
    links: [],
    say: 'nothing bends anything, and all four are heard',
    caption: 'No FM at all. Four oscillators mixed: organs, or a plain subtractive synth.',
  },
];

const ALG = { x0: 34, dx: 52, y0: 8, dy: 30, w: 34, h: 20 } as const;
const algX = (col: number) => ALG.x0 + col * ALG.dx;
const algY = (row: number) => ALG.y0 + row * ALG.dy;

/** Three of Operator's eleven algorithms: who bends whom, and who is heard. */
export function OperatorAlgorithmsDiagram() {
  return (
    <Figure
      title="Operator · three of the eleven algorithms"
      layout="three"
      label={`Three of Operator's eleven algorithms, drawn as boxes for oscillators A to D with the signal flowing from top to bottom. An oscillator on the bottom row is a carrier: you hear it. An oscillator above another is a modulator: you do not hear it, it bends the one below. ${ALGORITHMS.map((a) => `${a.name}: ${a.say}. ${a.caption}`).join(' ')}`}
      note={
        <>
          <Name>Amber is heard; violet bends.</Name> Signals flow from top to bottom. A
          modulator&apos;s Level is how much it bends the tone below it; a carrier&apos;s Level is
          its volume.
        </>
      }
    >
      {ALGORITHMS.map((a) => {
        const at = new Map(a.boxes.map(([l, c, r]) => [l, { x: algX(c), y: algY(r) }]));
        return (
          <Pane
            key={a.name}
            viewBox="0 0 260 142"
            max="max-w-[300px]"
            caption={
              <>
                <Name>{a.name}.</Name> {a.caption}
              </>
            }
          >
            {a.links.map(([from, to]) => {
              const f = at.get(from)!;
              const t = at.get(to)!;
              return (
                <line
                  key={from + to}
                  x1={f.x + ALG.w / 2}
                  y1={f.y + ALG.h}
                  x2={t.x + ALG.w / 2}
                  y2={t.y}
                  stroke="var(--color-violet)"
                  strokeWidth="2"
                />
              );
            })}
            {a.boxes.map(([l, c, r, carrier]) => (
              <g key={l}>
                <rect
                  x={algX(c)}
                  y={algY(r)}
                  width={ALG.w}
                  height={ALG.h}
                  rx="3"
                  fill={carrier ? 'var(--color-amber)' : 'var(--color-well)'}
                  stroke={carrier ? 'var(--color-amber)' : 'var(--color-violet)'}
                  strokeWidth="1.5"
                />
                <text
                  x={algX(c) + ALG.w / 2}
                  y={algY(r) + 14.5}
                  textAnchor="middle"
                  fill={carrier ? 'var(--color-bg)' : 'var(--color-violet)'}
                  fontWeight="700"
                  {...FONT}
                >
                  {l}
                </text>
                {carrier ? (
                  <line
                    x1={algX(c) + ALG.w / 2}
                    y1={algY(r) + ALG.h}
                    x2={algX(c) + ALG.w / 2}
                    y2={128}
                    stroke="var(--color-amber)"
                    strokeWidth="2"
                  />
                ) : null}
              </g>
            ))}
            <line x1={20} y1={128} x2={240} y2={128} stroke="var(--color-amber)" strokeWidth="2" />
            <text x={240} y={140} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
              out
            </text>
          </Pane>
        );
      })}
    </Figure>
  );
}

const FM_STEPS = [
  { index: 0, name: 'Modulator off', say: 'A plain sine: one harmonic, a pure tone.' },
  { index: 1.2, name: 'A little', say: 'The sine changes shape: a few harmonics, a richer tone.' },
  { index: 4, name: 'A lot', say: 'Folded and wrinkled: many harmonics, bright and metallic.' },
] as const;

/** What FM does to a sine as the modulator's level rises. */
export function FmDepthDiagram() {
  return (
    <Figure
      title="FM · what the modulator's Level does"
      layout="three"
      label={`Three drawings of two cycles of one sine wave, the carrier, being bent by a second sine at twice its frequency, the modulator. ${FM_STEPS.map((s) => `${s.name}: ${s.say}`).join(' ')} Nothing is filtered: the new harmonics come from the bending alone.`}
      note={
        <>
          <Name>Level on a modulator is a brightness knob.</Name> Put an envelope on it and the
          brightness changes through the note, the way a filter envelope does in a subtractive
          synth.
        </>
      }
    >
      {FM_STEPS.map((s) => (
        <Pane
          key={s.name}
          viewBox="0 0 260 110"
          caption={
            <>
              <Name>{s.name}.</Name> {s.say}
            </>
          }
        >
          <line x1={8} y1={55} x2={252} y2={55} stroke="var(--color-line)" />
          {s.index ? (
            <path
              d={plot(8, 244, 55, 40, (t) => Math.sin(Math.PI * 4 * t), 96)}
              fill="none"
              stroke="var(--color-faint)"
              strokeDasharray="3 3"
            />
          ) : null}
          <path
            d={plot(8, 244, 55, 40, (t) => fmSample(t * 2, 2, s.index), 480)}
            fill="none"
            stroke="var(--color-pink)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </Pane>
      ))}
    </Figure>
  );
}

/* ------------------------------------------------------------------ Wavetable */

const FRAMES = 9;
const AT = 5; // the frame the position is on, counting from 0

/** A wavetable as a stack of single-cycle waves, with the position picking one. */
export function WavetableStackDiagram() {
  const frame = (i: number) => {
    const x0 = 14 + i * 8;
    const y0 = 118 - i * 10;
    return plot(x0, 140, y0, 15, (t) => tableSample(i / (FRAMES - 1), t), 90);
  };
  return (
    <Figure
      title="A wavetable · a stack of wave shapes"
      label={`On the left, a wavetable drawn as a stack of ${FRAMES} single-cycle waves, one behind the other, changing step by step from a sine at the front, through a triangle and a saw, to a square at the back. One wave, number ${AT + 1}, is lit: that is where the wavetable position is, and it is the wave you hear. On the right, three positions on their own: at 0 percent a sine, at 50 percent between a triangle and a saw, at 100 percent a square. Moving the position while a note plays slides the tone from one to the next. This table is one I made from four basic shapes to show the idea; Live's tables are more varied.`}
    >
      <Pane
        viewBox="0 0 260 136"
        caption={
          <>
            <Name>The position picks one wave.</Name> Move it with an envelope or an LFO and the
            tone travels through the stack.
          </>
        }
      >
        {Array.from({ length: FRAMES }, (_, k) => FRAMES - 1 - k).map((i) => (
          <path
            key={i}
            d={frame(i)}
            fill="none"
            stroke={i === AT ? 'var(--color-amber)' : 'var(--color-blue)'}
            strokeWidth={i === AT ? 2.2 : 1.2}
            opacity={i === AT ? 1 : 0.55}
            strokeLinejoin="round"
          />
        ))}
        <text x={14} y={133} fill="var(--color-dim)" {...SMALL}>
          front: sine
        </text>
        <text x={224} y={22} textAnchor="end" fill="var(--color-dim)" {...SMALL}>
          back: square
        </text>
        <text x={200} y={72} fill="var(--color-amber)" {...SMALL}>
          position
        </text>
      </Pane>
      <Pane
        viewBox="0 0 260 136"
        caption={
          <>
            <Name>Three positions.</Name> Same note, three tones: dull, buzzy, hollow.
          </>
        }
      >
        {[0, 0.5, 1].map((p, i) => (
          <g key={p}>
            <text x={8} y={26 + i * 44} fill="var(--color-dim)" {...SMALL}>
              {p * 100}%
            </text>
            <line
              x1={44}
              y1={22 + i * 44}
              x2={252}
              y2={22 + i * 44}
              stroke="var(--color-line)"
              strokeWidth="0.75"
            />
            <path
              d={plot(44, 208, 22 + i * 44, 16, (t) => tableSample(p, t * 2), 180)}
              fill="none"
              stroke="var(--color-blue)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ Meld */

const MELD_ENGINES = [
  { name: 'A', color: 'var(--color-violet)', example: 'for example Basic Shapes' },
  { name: 'B', color: 'var(--color-blue)', example: 'for example Swarm Saw' },
] as const;

/** Meld's two engines side by side, and where they join. */
export function MeldEnginesDiagram() {
  return (
    <Figure
      title="Meld · two engines, then one output"
      layout="one"
      label="Meld is two complete synths, engine A and engine B, side by side. Each engine has its own oscillator with two macro knobs, its own filter with two macro knobs, and its own level, Pan and Tone in the Mix section. Each also has its own Amp envelope, Modulation envelope, LFO 1 and LFO 2, and its own page of the Modulation Matrix. After the Mix section the two engines are added together and pass through Drive, then the Limit switch, then the global Volume. The balance between the two is the two levels in the Mix section."
    >
      <div className="flex flex-col gap-2 rounded-[3px] bg-well p-3">
        {MELD_ENGINES.map((e) => (
          <div key={e.name} className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Box color={e.color}>Engine {e.name}</Box>
              <Box>Oscillator · 2 macros</Box>
              <Arrow />
              <Box>Filter · 2 macros</Box>
              <Arrow />
              <Box>Mix: level, Pan, Tone</Box>
            </div>
            <span className="text-[12px] leading-snug text-dim">
              Oscillator {e.name}: {e.example}. Its own Amp and Modulation envelopes, LFO 1, LFO 2
              and Matrix page.
            </span>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
          <Box>A + B</Box>
          <Arrow />
          <Box>Drive</Box>
          <Arrow />
          <Box>Limit</Box>
          <Arrow />
          <Box color="var(--color-amber)">Volume</Box>
        </div>
      </div>
      <Caption>
        <Name>Two synths, one device.</Name> Build one sound in A and a different one in B, then
        balance them with the two levels in the Mix section.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ Collision and Tension */

function TypeCards({
  items,
  color,
}: {
  items: readonly { name: string; text: string; extra?: string }[];
  color: string;
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(170px,100%),1fr))] gap-2">
      {items.map((it) => (
        <div
          key={it.name}
          className="flex min-w-0 flex-col gap-1 rounded-[3px] bg-well p-2.5"
          style={{ borderTop: `3px solid ${color}` }}
        >
          <span className="text-[14px] font-semibold">{it.name}</span>
          <span className="text-[12px] leading-snug text-dim">{it.text}</span>
          {it.extra ? <Tiny>{it.extra}</Tiny> : null}
        </div>
      ))}
    </div>
  );
}

/** Collision's seven resonator types. */
export function ResonatorTypesDiagram() {
  return (
    <Figure
      title="Collision · the seven resonator types"
      layout="one"
      label={`Collision's seven resonator types and the object each one behaves like. ${RESONATOR_TYPES.map((r) => `${r.name}: ${r.like}`).join(' ')}`}
    >
      <TypeCards
        items={RESONATOR_TYPES.map((r) => ({ name: r.name, text: r.like }))}
        color="var(--color-green)"
      />
      <Caption>
        <Name>The type is the object you hit.</Name> Choose it first, then set how long it rings
        with Decay and what it is made of with Material.
      </Caption>
    </Figure>
  );
}

/** Tension's four exciter types. */
export function ExciterTypesDiagram() {
  return (
    <Figure
      title="Tension · four ways to move the string"
      layout="one"
      label={`Tension's four exciter types. ${EXCITER_TYPES.map((e) => `${e.name}: ${e.does} Its own controls are ${e.controls}.`).join(' ')} All four also have Velocity, Position and Damping.`}
    >
      <TypeCards
        items={EXCITER_TYPES.map((e) => ({ name: e.name, text: e.does, extra: e.controls }))}
        color="var(--color-green)"
      />
      <Caption>
        <Name>Bowed notes last; struck and plucked notes die away.</Name> All four types also have
        Velocity, Position and Damping.
      </Caption>
    </Figure>
  );
}
