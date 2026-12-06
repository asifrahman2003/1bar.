/**
 * @file src/components/notes/SessionDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for "Recording sessions": comping takes, room tone, reamping and ringing
 * out a room.
 *
 * Box-and-label drawings are HTML so their text stays at the site's sizes.
 */

import { eqGain } from '@/theory/engineering';
import { Caption, Figure, Name, Pane, SMALL, Tiny, logHz, plot, sampleBars } from './figureKit';

/* ------------------------------------------------------------------ comping */

const PHRASES = ['line 1', 'line 2', 'line 3', 'line 4'] as const;
const TAKES = 3;
/** Which take wins each phrase. */
const PICKS = [2, 1, 3, 2] as const;

/** Three take lanes with the best phrase of each highlighted, and the comp they make. */
export function CompingDiagram() {
  return (
    <Figure
      title="Comping · the best of every take"
      layout="one"
      label={`Three takes of the same four vocal lines, as take lanes under one track. The best version of each line is highlighted: line 1 from take ${PICKS[0]}, line 2 from take ${PICKS[1]}, line 3 from take ${PICKS[2]}, line 4 from take ${PICKS[3]}. The main track plays the comp: those four pieces joined into one performance.`}
    >
      <div className="flex flex-col gap-1 rounded-[3px] bg-well p-3">
        <div className="grid grid-cols-[52px_repeat(4,minmax(0,1fr))] gap-1">
          <Tiny className="self-center">COMP</Tiny>
          {PICKS.map((t, i) => (
            <span
              key={i}
              className="rounded-[2px] bg-amber px-1.5 py-1.5 text-center font-mono text-[11px] text-bg"
            >
              take {t}
            </span>
          ))}
        </div>
        <div className="my-1 border-t border-line" />
        {Array.from({ length: TAKES }, (_, k) => k + 1).map((take) => (
          <div key={take} className="grid grid-cols-[52px_repeat(4,minmax(0,1fr))] gap-1">
            <Tiny className="self-center">TAKE {take}</Tiny>
            {PHRASES.map((p, i) => {
              const picked = PICKS[i] === take;
              return (
                <span
                  key={p}
                  className="truncate rounded-[2px] px-1.5 py-1.5 text-center font-mono text-[11px]"
                  style={
                    picked
                      ? {
                          background: 'var(--color-amber)',
                          color: 'var(--color-bg)',
                          opacity: 0.85,
                        }
                      : { background: 'var(--color-raised)', color: 'var(--color-dim)' }
                  }
                >
                  {p}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <Caption>
        <Name>Record several full takes, then pick the best of each line.</Name> In Live 12, loop
        the section in the Arrangement and record: each pass becomes a take lane. Select the best
        part of each lane and it plays on the main track.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ room tone */

const VOICE = [0.04, 0.3, 0.62];
const GAPS = [
  [0.22, 0.3],
  [0.54, 0.62],
  [0.86, 0.95],
] as const;
const inGap = (t: number) => GAPS.some(([a, b]) => t >= a && t < b);

function RoomTonePane({ filled }: { filled: boolean }) {
  const n = 110;
  const bars = sampleBars(n, VOICE, 0.06);
  const x0 = 8;
  const w = 244;
  const cy = 34;
  return (
    <>
      <path d={`M${x0} ${cy} H${x0 + w}`} stroke="var(--color-line)" />
      {bars.map((b, i) => {
        const t = i / n;
        const gap = inGap(t);
        // Room tone: a low, steady noise; a cut gap with nothing in it is a dead flat line.
        const h = gap ? (filled ? 2.2 + (i % 3) * 0.6 : 0) : Math.max(b * 26, 2.2 + (i % 3) * 0.6);
        if (h === 0) return null;
        return (
          <rect
            key={i}
            x={x0 + t * w}
            y={cy - h}
            width={1.4}
            height={h * 2}
            fill={gap ? 'var(--color-green)' : 'var(--color-blue)'}
          />
        );
      })}
      {GAPS.map(([a, b]) => (
        <rect
          key={a}
          x={x0 + a * w}
          y={6}
          width={(b - a) * w}
          height={56}
          fill={filled ? 'var(--color-green)' : 'var(--color-pink)'}
          fillOpacity="0.1"
        />
      ))}
      <text
        x={x0 + GAPS[0][0] * w + 2}
        y={72}
        fill={filled ? 'var(--color-green)' : 'var(--color-pink)'}
        {...SMALL}
      >
        {filled ? 'room tone' : 'dead silence'}
      </text>
    </>
  );
}

/** A vocal edited with cuts: gaps of dead silence, then the same gaps filled with room tone. */
export function RoomToneDiagram() {
  return (
    <Figure
      title="Room tone · the sound of silence"
      label="A vocal recording with three edits. Every recording has a low, steady background: the room, the mic and the preamp. In the first, the cut gaps are left empty, so the background drops to dead digital silence and jumps back each time the voice returns: the edits are easy to hear. In the second, the gaps are filled with room tone, a recording of the same room with nobody making a sound, so the background never stops and the edits disappear."
    >
      <Pane
        viewBox="0 0 260 78"
        caption={
          <>
            <Name>Empty gaps.</Name> The background cuts in and out, and every edit is audible, most
            of all on headphones.
          </>
        }
      >
        <RoomTonePane filled={false} />
      </Pane>
      <Pane
        viewBox="0 0 260 78"
        caption={
          <>
            <Name>Filled with room tone.</Name> Record 30 seconds of the room in silence, same mic
            and settings, and lay it under the gaps.
          </>
        }
      >
        <RoomTonePane filled />
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ reamping */

const Box = ({ children, color }: { children: string; color?: string }) => (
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
const To = () => (
  <span aria-hidden="true" className="font-mono text-[13px] text-dim">
    →
  </span>
);

/** Record a clean DI now; send it back out through an amp later. */
export function ReampingDiagram() {
  return (
    <Figure
      title="Reamping · choose the sound later"
      layout="one"
      label="Two steps. First, record: the guitar or synth goes through a DI box into the audio interface and is recorded clean on a track in Live. Later, reamp: Live plays that clean track out of a spare interface output, through a reamp box, into a real amp or pedal. A mic on the amp goes back into the interface and is recorded on a new track. You can repeat it with different amps and settings without the player."
    >
      <div className="flex flex-col gap-2.5 rounded-[3px] bg-well p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Tiny className="w-[64px]">1 · RECORD</Tiny>
          <Box>Guitar</Box>
          <To />
          <Box>DI box</Box>
          <To />
          <Box>Interface in</Box>
          <To />
          <Box color="var(--color-blue)">Clean track</Box>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
          <Tiny className="w-[64px]">2 · REAMP</Tiny>
          <Box color="var(--color-blue)">Clean track</Box>
          <To />
          <Box>Interface out</Box>
          <To />
          <Box>Reamp box</Box>
          <To />
          <Box color="var(--color-orange)">Amp or pedal</Box>
          <To />
          <Box>Mic</Box>
          <To />
          <Box color="var(--color-green)">New track</Box>
        </div>
      </div>
      <Caption>
        <Name>Record clean, decide the tone later.</Name> In Live, External Audio Effect sends a
        track out and brings it back in one device; or route the clean track to a spare output and
        record the return on a new audio track. A reamp box sets the level and impedance an amp
        expects. It works on synths, drums and vocals too.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ ringing out */

const RINGS = [
  { f: 250, order: 1 },
  { f: 2500, order: 2 },
  { f: 630, order: 3 },
] as const;
const RX = (f: number) => 8 + logHz(f) * 244;
const RY = (db: number) => 30 - (db / 12) * 24;
const ringCurve = (f: number) => RINGS.reduce((sum, r) => sum + eqGain('bell', f, r.f, -6, 8), 0);

/** The EQ after ringing out: narrow cuts at each frequency that fed back, in the order found. */
export function RingingOutDiagram() {
  return (
    <Figure
      title="Ringing out · find the feedback first"
      layout="one"
      label={`An EQ curve on a live vocal mic after ringing out the room. Turning the mic up until it starts to howl found three frequencies, in order: ${RINGS.map((r) => `${r.f} hertz`).join(', ')}. Each has a narrow 6 dB cut. The rest of the curve is flat, so the voice keeps its tone, and the mic can go louder before it feeds back.`}
    >
      <Pane
        viewBox="0 0 260 90"
        max="max-w-[560px]"
        caption={
          <>
            <Name>
              Raise the mic until it just starts to ring, find that frequency, cut it narrow, and
              repeat.
            </Name>{' '}
            Two to four cuts of 3 to 6 dB is usually enough. More than that and the voice starts to
            sound thin.
          </>
        }
      >
        <rect x={8} y={6} width={244} height={48} fill="var(--color-well)" />
        <path d={`M8 ${RY(0)} H252`} stroke="var(--color-line)" strokeDasharray="2 3" />
        <path
          d={plot(8, 244, 0, 1, (t) => -RY(ringCurve(20 * Math.pow(1000, t))), 400)}
          fill="none"
          stroke="var(--color-green)"
          strokeWidth="2.5"
        />
        <g {...SMALL}>
          {RINGS.map((r) => (
            <g key={r.f}>
              <circle cx={RX(r.f)} cy={66} r="6" fill="var(--color-amber)" />
              <text x={RX(r.f)} y={69.5} textAnchor="middle" fill="var(--color-bg)">
                {r.order}
              </text>
              <text x={RX(r.f)} y={86} textAnchor="middle" fill="var(--color-dim)">
                {r.f >= 1000 ? `${r.f / 1000}k` : r.f}
              </text>
            </g>
          ))}
          <text x={252} y={86} textAnchor="end" fill="var(--color-dim)">
            Hz
          </text>
        </g>
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ studio terms by stage */

const TERM_STAGES = [
  {
    stage: 'Recording',
    color: 'var(--color-lime)',
    terms: [
      'Gain staging',
      'Headroom',
      'Proximity effect',
      '3-to-1 rule',
      'Room tone',
      'Ringing out a room',
    ],
  },
  {
    stage: 'Editing',
    color: 'var(--color-blue)',
    terms: ['Comping', 'Phase', 'Comb filtering', 'Reamping'],
  },
  {
    stage: 'Mixing',
    color: 'var(--color-amber)',
    terms: [
      'High-pass filter',
      'Masking',
      'Attack and release',
      'Parallel compression',
      'Sidechaining',
      'Pre-delay',
      'Mid/side',
      'Riding the fader',
      'Fletcher-Munson curves',
    ],
  },
  {
    stage: 'Finishing',
    color: 'var(--color-violet)',
    terms: ['True peak', 'Dither'],
  },
] as const;

/** The studio terms sorted by the stage of a track where they come up. */
export function StudioTermsMap() {
  return (
    <Figure
      title="Studio terms · where they come up"
      layout="one"
      label={`The ${TERM_STAGES.reduce((n, s) => n + s.terms.length, 0)} studio terms sorted by the stage of making a track where they matter. ${TERM_STAGES.map((s) => `${s.stage}: ${s.terms.join(', ')}`).join('. ')}.`}
    >
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(180px,100%),1fr))] gap-2">
        {TERM_STAGES.map((s, i) => (
          <div key={s.stage} className="flex min-w-0 flex-col gap-1.5 rounded-[3px] bg-inset p-3">
            <span className="flex items-baseline gap-2">
              <span className="font-mono text-[11px] text-dim">{i + 1}</span>
              <span className="text-[13px] font-semibold" style={{ color: s.color }}>
                {s.stage}
              </span>
            </span>
            <ul className="m-0 flex list-none flex-wrap gap-1 p-0">
              {s.terms.map((t) => (
                <li
                  key={t}
                  className="rounded-[3px] bg-well px-2 py-1 text-[12px]"
                  style={{ borderLeft: `2px solid ${s.color}` }}
                >
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Caption>
        <Name>Most of these happen in the mix,</Name> but the cheapest fixes come first: a good
        level and mic position at recording saves hours of EQ and compression later.
      </Caption>
    </Figure>
  );
}
