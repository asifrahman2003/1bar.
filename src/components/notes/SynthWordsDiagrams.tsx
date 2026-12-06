/**
 * @file src/components/notes/SynthWordsDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for the closer looks in "Synth words": a melody and chords as two piano
 * rolls (mono and poly), one note as 1, 3 and 7 unison copies, and the table of starting points for
 * each part. The clips and the table are data in `content/synthWords.ts`; the waves and the counts
 * are computed in `theory/synthWords.ts`.
 */

import {
  MONO_LINE,
  PART_GUIDE,
  POLY_CHORDS,
  UNISON_DEMO,
  filterStartText,
  resonanceText,
  unisonText,
  type PartGuide,
} from '@/content/synthWords';
import { ROOT_NAMES, midiLabel, midiToFreq, pc } from '@/theory/notes';
import {
  beatsPerSecond,
  detunedSine,
  mostNotesAtOnce,
  soundingAt,
  unisonDetunes,
  unisonPans,
  voicesWithTails,
  type HeldNote,
} from '@/theory/synthWords';
import { BAR_RULER, Caption, Figure, Name, Pane, SMALL, Tiny, plot } from './figureKit';

/* ------------------------------------------------------------------ mono and poly */

/** The keys both rolls show: E3 to F4 in Live's numbering (MIDI 60 is C3). */
const LOW = 64;
const HIGH = 77;
const ROW = 9;
const TOP = 16;
const X0 = 30;
const W = 222;
const STEPS = 16;
const STEP_W = W / STEPS;
const ROLL_H = (HIGH - LOW + 1) * ROW;
const rowY = (midi: number) => TOP + (HIGH - midi) * ROW;
const noteName = (midi: number) => midiLabel(midi, ROOT_NAMES[pc(midi)] ?? '');
const BLACK = new Set([1, 3, 6, 8, 10]);
const BEATS = [0, 4, 8, 12] as const;

/** The notes of a clip in the order they are played, as "A3, then C4 and E4 together". */
function spokenClip(notes: readonly HeldNote[]): string {
  const starts = [...new Set(notes.map((n) => n.start))].sort((a, b) => a - b);
  return starts
    .map((s) =>
      notes
        .filter((n) => n.start === s)
        .map((n) => noteName(n.midi))
        .join(', '),
    )
    .join('; then ');
}

function RollPane({ notes, color }: { notes: readonly HeldNote[]; color: string }) {
  const used = [...new Set(notes.map((n) => n.midi))];
  return (
    <>
      <rect x={X0} y={TOP} width={W} height={ROLL_H} fill="var(--color-well)" />
      {Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).map((m) =>
        BLACK.has(pc(m)) ? (
          <rect key={m} x={X0} y={rowY(m)} width={W} height={ROW} fill="var(--color-inset)" />
        ) : null,
      )}
      <path
        d={BEATS.slice(1)
          .map((b) => `M${(X0 + b * STEP_W).toFixed(1)} ${TOP} V${TOP + ROLL_H}`)
          .join(' ')}
        stroke="var(--color-line)"
      />
      {notes.map((n) => (
        <rect
          key={`${n.midi}-${n.start}`}
          x={X0 + n.start * STEP_W + 0.8}
          y={rowY(n.midi) + 0.8}
          width={n.length * STEP_W - 1.6}
          height={ROW - 1.6}
          rx="1.2"
          fill={color}
        />
      ))}
      <g {...SMALL}>
        {BEATS.map((b, i) => (
          <text key={b} x={X0 + b * STEP_W + 2} y={11} fill="var(--color-dim)">
            {BAR_RULER[i]}
          </text>
        ))}
        {used.map((m) => (
          <text key={m} x={X0 - 5} y={rowY(m) + ROW - 1.4} textAnchor="end" fill={color}>
            {noteName(m)}
          </text>
        ))}
        {/* How many notes sound on each beat: the voices the clip is asking for. */}
        {BEATS.map((b) => (
          <text
            key={b}
            x={X0 + (b + 2) * STEP_W}
            y={TOP + ROLL_H + 13}
            textAnchor="middle"
            fontWeight="700"
            fill={color}
          >
            {soundingAt(notes, b)}
          </text>
        ))}
      </g>
    </>
  );
}

/** One bar of melody and the same bar as chords: one note at a time, and three. */
export function MonoPolyDiagram() {
  const line = mostNotesAtOnce(MONO_LINE);
  const chords = mostNotesAtOnce(POLY_CHORDS);
  return (
    <Figure
      title="Mono and poly · how many notes at once"
      label={`Two piano rolls of one bar each, with octaves numbered as in Live. First, a melody: ${spokenClip(MONO_LINE)}. Each note ends where the next begins, so there is never more than ${line} note at a time: a mono synth can play it. Second, chords: ${spokenClip(POLY_CHORDS)}, each chord held for half the bar. ${chords} notes sound together, so the synth needs to be poly, with at least ${chords} voices. With a long release the first chord is still fading when the second starts, and it needs ${voicesWithTails(chords)}.`}
    >
      <Pane
        viewBox={`0 0 260 ${TOP + ROLL_H + 18}`}
        caption={
          <>
            <Name>Mono.</Name> A melody, one note at a time. The number under each beat is how many
            notes sound there: always {line}.
          </>
        }
      >
        <RollPane notes={MONO_LINE} color="var(--color-amber)" />
      </Pane>
      <Pane
        viewBox={`0 0 260 ${TOP + ROLL_H + 18}`}
        caption={
          <>
            <Name>Poly.</Name> Chords: {chords} notes at once, so at least {chords} voices. With a
            long release the two chords overlap: allow {voicesWithTails(chords)}.
          </>
        }
      >
        <RollPane notes={POLY_CHORDS} color="var(--color-blue)" />
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ unison */

/** Low copies to high copies, left to right: the same colour in the waves and in the strip. */
const COPY_COLORS = [
  'var(--color-violet)',
  'var(--color-blue)',
  'var(--color-green)',
  'var(--color-amber)',
  'var(--color-yellow)',
  'var(--color-orange)',
  'var(--color-pink)',
] as const;
const copyColor = (i: number, voices: number): string =>
  COPY_COLORS[voices === 1 ? 3 : Math.round((i / (voices - 1)) * (COPY_COLORS.length - 1))] ??
  'var(--color-amber)';

const UNISON_TEXT: Record<number, { name: string; text: string }> = {
  1: { name: '1 voice.', text: 'One wave, in the centre. Clean and narrow.' },
  3: {
    name: '3 voices.',
    text: 'One copy on the note, one a little below, one a little above. Thicker, and wider.',
  },
  7: {
    name: '7 voices.',
    text: 'Seven copies fanned out in pitch and from left to right. Huge, and less focused.',
  },
};

const cents = (c: number): string => `${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.abs(Math.round(c))}`;

function UnisonPane({ voices }: { voices: number }) {
  const detunes = unisonDetunes(voices, UNISON_DEMO.drawnSpread);
  const pans = unisonPans(voices);
  const words = UNISON_TEXT[voices];
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <svg viewBox="0 0 260 84" aria-hidden="true" className="h-auto w-full max-w-[360px]">
        <rect x={8} y={4} width={244} height={76} fill="var(--color-well)" />
        <path d="M8 42 H252" stroke="var(--color-line)" />
        {detunes.map((c, i) => (
          <path
            key={i}
            d={plot(8, 244, 42, 30, (t) => detunedSine(t, UNISON_DEMO.cycles, c), 200)}
            fill="none"
            stroke={copyColor(i, voices)}
            strokeWidth={voices === 1 ? 2.2 : 1.6}
            strokeOpacity={voices === 1 ? 1 : 0.9}
            strokeLinejoin="round"
          />
        ))}
      </svg>
      <div className="flex max-w-[360px] flex-col gap-1">
        <div className="relative h-5 rounded-[3px] bg-well">
          <span className="absolute inset-y-1 left-1/2 w-px bg-line" />
          {pans.map((p, i) => (
            <span
              key={i}
              className="absolute top-1/2 size-[10px] -translate-1/2 rounded-full"
              style={{
                left: `calc(10px + (100% - 20px) * ${((p + 1) / 2).toFixed(4)})`,
                background: copyColor(i, voices),
              }}
            />
          ))}
        </div>
        <div className="flex justify-between">
          <Tiny>LEFT</Tiny>
          <Tiny>CENTRE</Tiny>
          <Tiny>RIGHT</Tiny>
        </div>
      </div>
      <Caption>
        <Name>{words?.name}</Name> {words?.text}
      </Caption>
    </div>
  );
}

/** One note as 1, 3 and 7 unison copies: their waves drifting apart, and where they sit. */
export function UnisonDiagram() {
  const { voices, cycles, drawnSpread, realCents } = UNISON_DEMO;
  // A3 in Live: MIDI 69, 440 Hz.
  const beats = beatsPerSecond(midiToFreq(69), realCents);
  return (
    <Figure
      title="Unison · one note, 1, 3 and 7 copies"
      layout="three"
      label={`Three drawings of one note played with ${voices.join(', ')} unison voices. Each shows the copies as waves over ${cycles} cycles of the note, and under them where each copy sits between the left and right speakers. ${voices
        .map((n) => {
          const d = unisonDetunes(n, drawnSpread);
          return n === 1
            ? 'With 1 voice there is a single wave, in the centre.'
            : `With ${n} voices the copies are tuned ${d.map(cents).join(', ')} cents from the note. They start together and drift apart, the low copies falling behind and the high ones getting ahead, and they are spread evenly from left to right.`;
        })
        .join(
          ' ',
        )} It is still one note each time. The detune is drawn far wider than you would set it, so the drift shows within ${cycles} cycles. At a real ${realCents} cents, two copies of A3 drift apart and line up again about ${beats.toFixed(1)} times a second.`}
      note={
        <>
          The detune is drawn far wider than you would set it, so you can see the copies drift. At a
          real {realCents} cents, two copies of A3 drift apart and line up again about{' '}
          {beats.toFixed(1)} times a second. That slow pulse is the movement you hear.
        </>
      }
    >
      {voices.map((n) => (
        <UnisonPane key={n} voices={n} />
      ))}
    </Figure>
  );
}

/* ------------------------------------------------------------------ starting points */

const HEAD = 'px-3 py-2.5 font-normal';
const COLUMNS = ['PART', 'FILTER', 'NOTES', 'UNISON VOICES', 'RESONANCE'] as const;

/** A value with the reason under it. */
const Cell = ({ value, why }: { value: string; why: string }) => (
  <>
    <span className="block text-[14px] font-semibold text-ink">{value}</span>
    <span className="block text-[13px] leading-snug text-dim">{why}</span>
  </>
);

const cells = (p: PartGuide): readonly { label: string; value: string; why: string }[] => [
  { label: 'Filter', value: filterStartText(p.filter), why: p.filter.note },
  { label: 'Notes', value: p.voices.mode, why: p.voices.why },
  { label: 'Unison voices', value: unisonText(p.unison), why: p.unison.why },
  { label: 'Resonance', value: resonanceText(p.resonance), why: p.resonance.why },
];

/** Where to start on each part. A table when there is room, cards when there is not. */
export function PartGuideTable() {
  return (
    <section
      aria-label="Starting points for seven parts"
      className="@container flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">Starting points · seven parts, four settings</p>
      <div className="hidden overflow-hidden rounded-[3px] bg-inset @[700px]:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">
            Where to start on each part: filter, mono or poly, unison voices and resonance
          </caption>
          <colgroup>
            <col className="w-[15%]" />
            <col className="w-[23%]" />
            <col className="w-[24%]" />
            <col className="w-[19%]" />
            <col className="w-[19%]" />
          </colgroup>
          <thead>
            <tr className="font-mono text-[11px] tracking-[0.1em] text-dim">
              {COLUMNS.map((c) => (
                <th key={c} scope="col" className={HEAD}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PART_GUIDE.map((p) => (
              <tr key={p.part} className="border-t border-line align-top">
                <th scope="row" className="px-3 py-3 text-[15px] font-semibold">
                  {p.part}
                </th>
                {cells(p).map((c) => (
                  <td key={c.label} className="px-3 py-3">
                    <Cell value={c.value} why={c.why} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul
        role="list"
        aria-label="Where to start on each part"
        className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-2 p-0 @[700px]:hidden"
      >
        {PART_GUIDE.map((p) => (
          <li key={p.part} className="flex min-w-0 flex-col gap-2.5 rounded-[3px] bg-inset p-3">
            <h3 className="font-sans text-[16px] font-semibold tracking-normal">{p.part}</h3>
            <dl className="m-0 flex flex-col gap-2">
              {cells(p).map((c) => (
                <div key={c.label} className="flex flex-col gap-0.5">
                  <dt className="font-mono text-[11px] tracking-[0.1em] text-dim uppercase">
                    {c.label}
                  </dt>
                  <dd className="m-0">
                    <Cell value={c.value} why={c.why} />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <p className="m-0 text-[14px] text-dim">
        Places to start in house and techno, not rules. Set it, then change it by ear with the whole
        track playing. Unison counts copies of each note: 1 is off.
      </p>
    </section>
  );
}
