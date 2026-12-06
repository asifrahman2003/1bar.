/**
 * @file src/components/notes/GuideDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for the study guides in My notes: reading a meter bar (MasterBar), building
 * a drum kit, and the genres. They are this site's own drawings of the ideas, in its own colours,
 * not pictures of any app.
 */

import { DRUM_PATTERNS, DRUM_ROWS } from '@/content/drumPatterns';
import {
  GENRE_STRUCTURES,
  GROOVE_EXAMPLES,
  SECTION_ROLES,
  TEMPO_AXIS,
  TEMPO_RANGES,
  structureBars,
  type SectionRole,
} from '@/content/genres';
import { Caption, FONT, Figure, Name, Pane, SMALL, Tiny, plot } from './figureKit';

/* ------------------------------------------------------------------ the meter bar */

/** A value in 0…1 that looks random but is the same every render. */
const noise = (i: number, j = 0) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;

const METERS = [
  {
    name: 'Spectrum analyzer',
    asks: 'Which frequencies are loud right now?',
    art: (
      <>
        <path
          d={`${plot(4, 112, 44, 34, (t) => 0.95 * Math.exp(-Math.pow((t - 0.12) / 0.2, 2)) + 0.5 * Math.exp(-Math.pow((t - 0.5) / 0.3, 2)) + 0.12 * noise(Math.round(t * 60)), 80)} L116 44 L4 44 Z`}
          fill="var(--color-amber)"
          fillOpacity="0.85"
        />
        <g fill="var(--color-dim)" {...SMALL} fontSize={7}>
          <text x={6} y={52}>
            10 Hz
          </text>
          <text x={114} y={52} textAnchor="end">
            22 kHz
          </text>
        </g>
      </>
    ),
  },
  {
    name: 'Spectrogram',
    asks: 'How do the frequencies change over time?',
    art: (
      <>
        {Array.from({ length: 28 }, (_, i) =>
          Array.from({ length: 6 }, (_, j) => (
            <rect
              key={`${i}-${j}`}
              x={4 + i * 4}
              y={6 + j * 6.4}
              width={3.6}
              height={6}
              fill={j > 3 ? 'var(--color-amber)' : 'var(--color-orange)'}
              fillOpacity={
                0.15 +
                0.85 *
                  Math.min(1, (j + 1) / 6) *
                  (0.45 + 0.55 * noise(i, j) * (i % 4 === 0 ? 1.4 : 1))
              }
            />
          )),
        )}
        <g fill="var(--color-dim)" {...SMALL} fontSize={7}>
          <text x={6} y={52}>
            time →
          </text>
        </g>
      </>
    ),
  },
  {
    name: 'Oscilloscope',
    asks: 'What does the waveform look like, in time with the beat?',
    art: (
      <>
        <path d="M4 25 H116" stroke="var(--color-line)" />
        <path
          d={plot(
            4,
            112,
            25,
            15,
            (t) => Math.sin(Math.PI * 2 * 2 * t) * 0.8 + 0.25 * (noise(Math.round(t * 110)) - 0.5),
            110,
          )}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  {
    name: 'Stereo imager',
    asks: 'How wide is it, and does it survive mono?',
    art: (
      <>
        <path
          d="M24 46 A36 36 0 0 1 96 46"
          fill="none"
          stroke="var(--color-line)"
          strokeWidth="1.2"
        />
        <path d="M60 46 V10" stroke="var(--color-line)" strokeDasharray="2 3" />
        {Array.from({ length: 70 }, (_, i) => {
          const r = 6 + 28 * noise(i);
          const a = Math.PI / 2 + (noise(i, 3) - 0.5) * 1.5;
          return (
            <circle
              key={i}
              cx={60 + r * Math.cos(a)}
              cy={46 - r * Math.sin(a)}
              r={1}
              fill="var(--color-amber)"
            />
          );
        })}
        <g fill="var(--color-dim)" {...SMALL} fontSize={7}>
          <text x={16} y={50}>
            L
          </text>
          <text x={100} y={50}>
            R
          </text>
        </g>
      </>
    ),
  },
  {
    name: 'Loudness meter',
    asks: 'How loud is it, and do the peaks go over?',
    art: (
      <>
        {[
          { y: 9, w: 62, color: 'var(--color-green)' },
          { y: 22, w: 70, color: 'var(--color-green)' },
          { y: 35, w: 68, color: 'var(--color-green)' },
        ].map((b) => (
          <g key={b.y}>
            <rect x={4} y={b.y} width={76} height={7} rx="1.5" fill="var(--color-inset)" />
            <rect x={4} y={b.y} width={b.w} height={7} rx="1.5" fill={b.color} />
          </g>
        ))}
        <rect x={88} y={9} width={28} height={33} rx="2" fill="var(--color-inset)" />
        <rect x={88} y={9} width={28} height={7} rx="2" fill="var(--color-orange)" />
        <g fill="var(--color-dim)" {...SMALL} fontSize={7}>
          <text x={4} y={52}>
            LUFS
          </text>
          <text x={116} y={52} textAnchor="end">
            peak
          </text>
        </g>
      </>
    ),
  },
] as const;

/** A meter bar's five kinds of meter, left to right, each with the question it answers. */
export function MeterBarDiagram() {
  return (
    <Figure
      title="A meter bar, left to right"
      layout="one"
      label="Five meters in a row, each answering one question. One, the spectrum analyzer: which frequencies are loud right now. Two, the spectrogram: how the frequencies change over time. Three, the oscilloscope: what the waveform looks like, in time with the beat. Four, the stereo imager: how wide the mix is and whether it survives mono. Five, the loudness meter: how loud it is and whether the peaks go over."
    >
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-1.5 p-0">
        {METERS.map((m, i) => (
          <li key={m.name} className="flex min-w-0 flex-col gap-1.5 rounded-[3px] bg-inset p-2.5">
            <span className="font-mono text-[11px] text-dim">
              <span className="font-bold text-amber">{i + 1}</span> · {m.name}
            </span>
            <svg
              viewBox="0 0 120 56"
              aria-hidden="true"
              className="h-auto w-full rounded-[3px] bg-well"
            >
              {m.art}
            </svg>
            <span className="text-[13px] leading-snug text-dim">{m.asks}</span>
          </li>
        ))}
      </ol>
      <Caption>
        <Name>Read it left to right:</Name> tone, tone over time, shape, width, loudness. This is a
        drawing of the idea in this site&apos;s colours, not a picture of the app.
      </Caption>
    </Figure>
  );
}

/** A smooth step from 0 to 1 around `at`. */
const rise = (t: number, at: number) => 1 / (1 + Math.exp(-(t - at) * 30));
/** Loudness of a made-up song over time, 0…1: a quieter first half, then a louder section. */
const songLevel = (t: number) =>
  0.46 + 0.16 * Math.sin(t * 7) + 0.08 * Math.sin(t * 23 + 1) + 0.2 * rise(t, 0.55);
const PEAKS = [52, 88, 61, 96, 47, 83, 58, 92, 66, 100, 55, 86];
const SHORT_TERM = 62;
const LIMIT = 94;

/** The three loudness windows, and the gap between peak and loudness (PSR). */
export function LoudnessWindowsDiagram() {
  const y = (v: number) => 104 - v * 0.84;
  return (
    <Figure
      title="Three loudness windows, and the peaks above them"
      label="Loudness over the length of a song with three windows marked: Momentary looks at the last 400 milliseconds, Short-term at the last 3 seconds, and Integrated at everything since the last reset. Beside it, a row of peaks with a line at the short-term loudness below them: the gap between the highest peak and that line is the PSR. One peak rises above the true peak limit and is drawn in red."
    >
      <Pane
        viewBox="0 0 260 130"
        caption={
          <>
            <Name>Momentary, Short-term, Integrated.</Name> The same measurement over three lengths
            of time. Integrated is the number a streaming service looks at.
          </>
        }
      >
        <rect x={12} y={8} width={236} height={62} rx="2" fill="var(--color-well)" />
        <path
          d={`${plot(12, 236, 70, 58, songLevel, 180)} L248 70 L12 70 Z`}
          fill="var(--color-green)"
          fillOpacity="0.2"
        />
        <path
          d={plot(12, 236, 70, 58, songLevel, 180)}
          fill="none"
          stroke="var(--color-green)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {[
          { x0: 238, y: 82, text: 'Momentary · 400 ms', color: 'var(--color-amber)' },
          { x0: 196, y: 98, text: 'Short-term · 3 s', color: 'var(--color-blue)' },
          { x0: 12, y: 114, text: '', color: 'var(--color-pink)' },
        ].map((w) => (
          <g key={w.y}>
            <path
              d={`M${w.x0} ${w.y} H248 M${w.x0} ${w.y - 4} V${w.y + 4} M248 ${w.y - 4} V${w.y + 4}`}
              fill="none"
              stroke={w.color}
              strokeWidth="1.5"
            />
            {w.text ? (
              <text x={w.x0 - 6} y={w.y + 3.5} textAnchor="end" fill="var(--color-ink)" {...SMALL}>
                {w.text}
              </text>
            ) : null}
          </g>
        ))}
        <text x={130} y={128} textAnchor="middle" fill="var(--color-ink)" {...SMALL}>
          Integrated · since the last reset
        </text>
      </Pane>
      <Pane
        viewBox="0 0 260 130"
        caption={
          <>
            <Name>PSR</Name> is how far the peaks rise above the loudness. A small gap means a
            squashed mix. A peak over your true peak limit turns the readout red.
          </>
        }
      >
        {PEAKS.map((v, i) => (
          <rect
            key={i}
            x={16 + i * 15}
            y={y(v)}
            width={10}
            height={104 - y(v)}
            rx="1"
            fill={v > LIMIT ? 'var(--color-orange)' : 'var(--color-step)'}
          />
        ))}
        <path d="M12 104 H200" stroke="var(--color-line)" strokeWidth="1.5" />
        <path d={`M12 ${y(LIMIT)} H200`} stroke="var(--color-orange)" strokeDasharray="3 3" />
        <path d={`M12 ${y(SHORT_TERM)} H200`} stroke="var(--color-blue)" strokeWidth="2" />
        <path
          d={`M212 ${y(100)} V${y(SHORT_TERM)} M207 ${y(100)} H217 M207 ${y(SHORT_TERM)} H217`}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth="1.5"
        />
        <text
          x={222}
          y={(y(100) + y(SHORT_TERM)) / 2 + 4}
          fill="var(--color-ink)"
          {...FONT}
          fontWeight="700"
        >
          PSR
        </text>
        <text x={12} y={y(LIMIT) - 5} fill="var(--color-orange)" {...SMALL}>
          true peak limit
        </text>
        <path d="M12 118 H26" stroke="var(--color-blue)" strokeWidth="2" />
        <text x={31} y={121.5} fill="var(--color-blue)" {...SMALL}>
          short-term loudness
        </text>
      </Pane>
    </Figure>
  );
}

const IMAGES = [
  {
    value: '+1',
    name: 'Mono',
    text: 'Everything stands on the middle line. It sounds the same on one speaker.',
    spread: 0.06,
    flat: false,
  },
  {
    value: 'around 0',
    name: 'Wide',
    text: 'Left and right have little in common. Fine for pads and reverb, not for bass.',
    spread: 1.5,
    flat: false,
  },
  {
    value: 'below 0',
    name: 'Out of phase',
    text: 'The dots lie flat towards the sides. This part cancels when the mix is played in mono.',
    spread: 0.5,
    flat: true,
  },
] as const;

/** What the stereo picture looks like at correlation +1, around 0 and below 0. */
export function CorrelationDiagram() {
  return (
    <Figure
      title="Correlation · from mono to out of phase"
      layout="three"
      label="Three stereo pictures, each a half circle with left on one side and right on the other. At correlation plus one the dots stand on the middle line: mono. Around zero the dots fan out across the half circle: wide. Below zero the dots lie flat towards the left and right edges: out of phase, which cancels in mono."
    >
      {IMAGES.map((image) => (
        <Pane
          key={image.name}
          viewBox="0 0 200 112"
          caption={
            <>
              <Name>
                {image.value} · {image.name}.
              </Name>{' '}
              {image.text}
            </>
          }
        >
          <path
            d="M30 96 A70 70 0 0 1 170 96 Z"
            fill="var(--color-well)"
            stroke="var(--color-line)"
            strokeWidth="1.5"
          />
          <path d="M100 96 V26" stroke="var(--color-faint)" strokeDasharray="3 4" />
          {Array.from({ length: 90 }, (_, i) => {
            const r = 8 + 56 * noise(i, 1);
            const off = (noise(i, 5) - 0.5) * image.spread;
            // Flat: the dots hug the baseline on both sides, not the middle line.
            const a = image.flat
              ? i % 2
                ? 0.08 + Math.abs(off)
                : Math.PI - 0.08 - Math.abs(off)
              : Math.PI / 2 + off;
            return (
              <circle
                key={i}
                cx={100 + r * Math.cos(a)}
                cy={96 - r * Math.sin(a)}
                r={1.5}
                fill={image.flat ? 'var(--color-orange)' : 'var(--color-amber)'}
              />
            );
          })}
          <g fill="var(--color-dim)" {...SMALL}>
            <text x={18} y={108}>
              L
            </text>
            <text x={176} y={108}>
              R
            </text>
          </g>
        </Pane>
      ))}
    </Figure>
  );
}

/* ------------------------------------------------------------------ a drum rack of your own */

/** Pads from the bottom-left, as on a Drum Rack: C1 first, counted as Live counts octaves. */
const PADS: readonly { note: string; name?: string; color?: string; choke?: boolean }[] = [
  { note: 'C1', name: 'Kick', color: 'var(--color-amber)' },
  { note: 'C♯1', name: 'Snare', color: 'var(--color-pink)' },
  { note: 'D1', name: 'Clap', color: 'var(--color-pink)' },
  { note: 'D♯1', name: 'Closed hat', color: 'var(--color-blue)', choke: true },
  { note: 'E1', name: 'Open hat', color: 'var(--color-green)', choke: true },
  { note: 'F1', name: 'Perc', color: 'var(--color-violet)' },
  { note: 'F♯1' },
  { note: 'G1' },
];
/** Two rows of four, drawn top row first. */
const PAD_ROWS = [PADS.slice(4, 8), PADS.slice(0, 4)];

const PAD_CHAINS = [
  { from: 'A one-shot sample', via: 'Simpler', does: 'tune it, shorten it, filter it' },
  {
    from: 'No sample at all',
    via: 'A Drum Synth',
    does: 'DS Kick, DS Snare, DS HH: made from scratch',
  },
] as const;

/** An empty Drum Rack filled with your own sounds, and what can sit on a pad. */
export function DrumRackDiagram() {
  return (
    <Figure
      title="Your own kit in an empty Drum Rack"
      label="A Drum Rack with eight pads, counted from the bottom left. The first six hold your own sounds: kick on C1, snare, clap, closed hat, open hat and a percussion sound. The closed hat and the open hat are in the same choke group, so playing one cuts off the other. Beside it, what can sit on a pad: a one-shot sample in a Simpler, where you tune, shorten and filter it, or a Drum Synth that makes the sound from scratch."
    >
      <div className="flex min-w-0 flex-col gap-2">
        <div className="grid grid-cols-4 gap-1.5">
          {PAD_ROWS.flat().map((pad) => (
            <div
              key={pad.note}
              className="flex aspect-[5/4] min-w-0 flex-col justify-between rounded-[3px] border p-1.5"
              style={{
                borderColor: pad.color ?? 'var(--color-line)',
                background: pad.name ? 'var(--color-raised)' : 'var(--color-well)',
              }}
            >
              <span
                className="truncate text-[12px] leading-tight font-semibold"
                style={{ color: pad.color }}
              >
                {pad.name ?? ''}
              </span>
              <span className="flex items-end justify-between gap-1">
                <Tiny>{pad.note}</Tiny>
                {pad.choke ? <Tiny className="text-amber">choke 1</Tiny> : null}
              </span>
            </div>
          ))}
        </div>
        <Caption>
          <Name>One sound per pad,</Name> each on its own note. Put both hats in the same choke
          group and the closed hat cuts the open one off, like a real hi-hat.
        </Caption>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {PAD_CHAINS.map((c) => (
            <li key={c.via} className="flex flex-col gap-1.5 rounded-[3px] bg-well p-3">
              <span className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold">
                <span className="rounded-[3px] border border-line px-2 py-1">{c.from}</span>
                <span aria-hidden="true" className="font-mono text-dim">
                  →
                </span>
                <span className="rounded-[3px] bg-amber px-2 py-1 text-bg">{c.via}</span>
                <span aria-hidden="true" className="font-mono text-dim">
                  →
                </span>
                <span className="rounded-[3px] border border-line px-2 py-1">a pad</span>
              </span>
              <span className="text-[13px] text-dim">{c.does}</span>
            </li>
          ))}
        </ul>
        <Caption>
          <Name>What sits on a pad.</Name> Drop a sample on a pad and Live wraps it in a Simpler. Or
          drop a Drum Synth on it and shape the hit with no sample at all.
        </Caption>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ genres */

/** A tempo as a CSS left position along the shared BPM axis (`TEMPO_AXIS`). */
const bpmPct = (bpm: number) =>
  `${((bpm - TEMPO_AXIS.lo) / (TEMPO_AXIS.hi - TEMPO_AXIS.lo)) * 100}%`;

/** The tempo ranges from the owner's notes, on one BPM axis. */
export function GenreTempoDiagram() {
  return (
    <Figure
      title="Tempo by genre · beats per minute"
      layout="one"
      label={`Typical tempo ranges in beats per minute: ${TEMPO_RANGES.map((r) => `${r.name} ${r.lo} to ${r.hi}`).join(', ')}. The ranges overlap: house, techno and trance share the 120s.`}
    >
      <div className="flex flex-col gap-2">
        {TEMPO_RANGES.map((r) => (
          <div key={r.name} className="flex flex-col gap-1">
            <p className="m-0 flex items-baseline justify-between gap-3 text-[13px] font-semibold">
              {r.name}
              <span className="font-mono text-[12px] font-normal text-dim">
                {r.lo}–{r.hi} BPM
              </span>
            </p>
            <div className="relative h-3.5 rounded-[3px] bg-well">
              <span
                className="absolute inset-y-0 rounded-[3px]"
                style={{
                  left: bpmPct(r.lo),
                  width: `calc(${bpmPct(r.hi)} - ${bpmPct(r.lo)})`,
                  background: r.color,
                }}
              />
            </div>
          </div>
        ))}
        <div className="relative h-4">
          {TEMPO_AXIS.ticks.map((t) => (
            <Tiny key={t} className="absolute top-0 -translate-x-1/2" style={{ left: bpmPct(t) }}>
              {t}
            </Tiny>
          ))}
        </div>
      </div>
      <Caption>
        <Name>From my notes.</Name> Tempo narrows the genre down but does not decide it: the drum
        pattern and the sounds do the rest. Drum and bass and dubstep often mix half-time and
        double-time feels, such as 80 against 160.
      </Caption>
    </Figure>
  );
}

/** Every row of the drum machine, top to bottom as on the Drums page. */
const GROOVE_ROWS = DRUM_ROWS;
const GROOVES = GROOVE_EXAMPLES.flatMap((name) => DRUM_PATTERNS.filter((p) => p.name === name));

/** One bar of six styles from the Drums page, side by side. */
export function GenreGroovesDiagram() {
  return (
    <Figure
      title="One bar each · the drum pattern is the fingerprint"
      layout="one"
      label={`One bar of sixteen steps for six styles, with rows for perc, shaker, open hat, closed hat, clap, snare and kick. ${GROOVES.map((g) => `${g.name}, ${g.bpm} BPM: kick on steps ${g.k.map((x) => x + 1).join(', ')}; ${g.s.length ? `snare on steps ${g.s.map((x) => x + 1).join(', ')}` : 'no snare'}; ${g.cl.length ? `clap on steps ${g.cl.map((x) => x + 1).join(', ')}` : 'no clap'}`).join('. ')}.`}
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-x-5 gap-y-4">
        {GROOVES.map((g) => (
          <div key={g.name} className="flex min-w-0 flex-col gap-1.5">
            <p className="m-0 flex items-baseline justify-between gap-2 text-[14px] font-semibold">
              {g.name}
              <span className="font-mono text-[12px] font-normal text-dim">{g.bpm} BPM</span>
            </p>
            <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[2px]">
              {GROOVE_ROWS.map((row) =>
                Array.from({ length: 16 }, (_, i) => (
                  <span
                    key={`${row.id}-${i}`}
                    className="h-3 rounded-[1.5px]"
                    style={{
                      background: g[row.id].includes(i)
                        ? row.color
                        : i % 4 === 0
                          ? 'var(--color-step)'
                          : 'var(--color-raised)',
                    }}
                  />
                )),
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-dim">
        {GROOVE_ROWS.map((row) => (
          <span key={row.id} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[2px]" style={{ background: row.color }} />
            {row.name}
          </span>
        ))}
      </p>
      <Caption>
        <Name>Look at the kick row first.</Name> On every beat it is house, techno or trance. Broken
        up, it is garage, breaks or drum and bass. With one snare on beat 3, it is half-time:
        dubstep and trap. Every pattern here loads on the Drums page.
      </Caption>
    </Figure>
  );
}

const roleColor = (role: SectionRole) => SECTION_ROLES[role].color;

/** The usual shape of a track in six genres, each strip filling the width. */
export function GenreStructuresDiagram() {
  return (
    <Figure
      title="Song shapes by genre"
      layout="one"
      label={`The usual order of sections in six genres, counted in bars. ${GENRE_STRUCTURES.map((g) => `${g.genre}, ${structureBars(g)} bars: ${g.sections.map((x) => `${x.name} ${x.bars}`).join(', ')}`).join('. ')}.`}
    >
      <div className="flex flex-col gap-3.5">
        {GENRE_STRUCTURES.map((g) => {
          const total = structureBars(g);
          return (
            <div key={g.genre} className="flex min-w-0 flex-col gap-1">
              <p className="m-0 flex flex-wrap items-baseline justify-between gap-x-3 text-[14px] font-semibold">
                <span>
                  {g.genre}{' '}
                  {g.source === 'notes' ? (
                    <span className="font-mono text-[11px] font-normal text-amber">my notes</span>
                  ) : null}
                </span>
                <span className="font-mono text-[12px] font-normal text-dim">{total} bars</span>
              </p>
              <div className="flex h-5 gap-[2px]">
                {g.sections.map((x, i) => (
                  <span
                    key={i}
                    className="min-w-0 rounded-[2px]"
                    style={{ width: `${(x.bars / total) * 100}%`, background: roleColor(x.role) }}
                  />
                ))}
              </div>
              <p className="m-0 font-mono text-[11px] leading-relaxed text-dim">
                {g.sections.map((x) => `${x.name} ${x.bars}`).join(' · ')}
              </p>
            </div>
          );
        })}
      </div>
      <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-dim">
        {(Object.keys(SECTION_ROLES) as SectionRole[]).map((role) => (
          <span key={role} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[2px]" style={{ background: roleColor(role) }} />
            {SECTION_ROLES[role].name}
          </span>
        ))}
      </p>
      <Caption>
        <Name>Typical shapes, not rules.</Name> Each strip is stretched to the same width, so
        compare the bar counts. Club tracks are long mostly because of the intro and outro: a DJ
        needs 16 to 32 bars of drums to mix in and out.
      </Caption>
    </Figure>
  );
}
