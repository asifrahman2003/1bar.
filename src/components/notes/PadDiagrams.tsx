/**
 * @file src/components/notes/PadDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for "Pads and atmosphere": a pad's envelope beside a pluck's and a lead's,
 * a chord voiced close and spread, and where a pad sits in the mix. The envelopes, the voicing and
 * the filter curve are computed in `src/theory/`.
 */

import { eqGain } from '@/theory/engineering';
import { ROOT_NAMES, midiLabel, pc } from '@/theory/notes';
import { noteLevel, spreadVoicing, type NoteShape } from '@/theory/studyGuides';
import { heldNotes } from '@/theory/voicing';
import { Caption, Figure, Name, Pane, SMALL, Tiny, logHz, plot } from './figureKit';

/* ------------------------------------------------------------------ envelopes */

/** Seconds the drawing covers, and how long the key is held. */
const ENV_SECONDS = 4;
const ENV_HELD = 2;
const PLUCK: NoteShape = { attack: 0.005, decay: 0.25, sustain: 0, release: 0.05 };
const LEAD: NoteShape = { attack: 0.01, decay: 0.3, sustain: 0.8, release: 0.25 };
const PAD: NoteShape = { attack: 0.8, decay: 0.6, sustain: 0.75, release: 1.6 };

function EnvelopePane({ shape, color }: { shape: NoteShape; color: string }) {
  const x0 = 8;
  const w = 244;
  const base = 58;
  const h = 46;
  const curve = plot(x0, w, base, h, (t) => noteLevel(t * ENV_SECONDS, ENV_HELD, shape), 400);
  const heldW = (ENV_HELD / ENV_SECONDS) * w;
  return (
    <>
      <rect x={x0} y={6} width={w} height={base - 6} fill="var(--color-well)" />
      <path d={`${curve} L${x0 + w} ${base} L${x0} ${base} Z`} fill={color} fillOpacity="0.2" />
      <path d={curve} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x={x0} y={base + 5} width={heldW} height={5} rx="1" fill="var(--color-amber)" />
      <g {...SMALL}>
        <text x={x0 + heldW + 4} y={base + 11} fill="var(--color-amber)">
          key held
        </text>
        {Array.from({ length: ENV_SECONDS + 1 }, (_, s) => (
          <text
            key={s}
            x={x0 + (s / ENV_SECONDS) * w}
            y={base + 26}
            textAnchor={s === 0 ? 'start' : s === ENV_SECONDS ? 'end' : 'middle'}
            fill="var(--color-dim)"
          >
            {s === 0 ? '0' : `${s} s`}
          </text>
        ))}
      </g>
    </>
  );
}

/**
 * The level of a pluck, a lead and a pad over four seconds, with the key held for the first two.
 */
export function PadEnvelopeDiagram() {
  return (
    <Figure
      title="Pluck, lead and pad · the same key, held for 2 seconds"
      layout="three"
      label={`Three volume envelopes over ${ENV_SECONDS} seconds, with the key held for the first ${ENV_HELD}. The pluck jumps to full level at once and falls to silence in a quarter of a second: it is over long before the key comes up. The lead also starts at once, settles at ${LEAD.sustain * 100} percent for as long as the key is held, and stops a quarter of a second after the key comes up: it lasts exactly as long as you play it. The pad takes ${PAD.attack} seconds to swell to full level, settles at ${PAD.sustain * 100} percent for as long as the key is held, and then takes ${PAD.release} seconds to fade after the key comes up.`}
    >
      <Pane
        viewBox="0 0 260 88"
        caption={
          <>
            <Name>Pluck.</Name> Instant attack, short decay, no sustain. You hear where it starts.
          </>
        }
      >
        <EnvelopePane shape={PLUCK} color="var(--color-pink)" />
      </Pane>
      <Pane
        viewBox="0 0 260 88"
        caption={
          <>
            <Name>Lead.</Name> Instant attack, high sustain, short release. It starts and stops with
            your finger, so a melody stays clear.
          </>
        }
      >
        <EnvelopePane shape={LEAD} color="var(--color-green)" />
      </Pane>
      <Pane
        viewBox="0 0 260 88"
        caption={
          <>
            <Name>Pad.</Name> Slow attack, high sustain, long release. It fades in, holds, and
            overlaps the next chord as it fades out.
          </>
        }
      >
        <EnvelopePane shape={PAD} color="var(--color-blue)" />
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ voicing */

/** A minor 7 in close position from A2, in Live's octave numbering (C3 is MIDI 60). */
const CLOSE = [57, 60, 64, 67] as const;
const SPREAD = spreadVoicing(CLOSE);
/** F major 7 reached from the spread chord: two notes stay, one moves a step, the bass moves. */
const NEXT = [41, 64, 69, 72] as const;
const HELD = heldNotes(SPREAD, NEXT);

const LOW = 40;
const HIGH = 74;
const ROW = 4;
const ROLL_TOP = 16;
const ROLL_H = (HIGH - LOW + 1) * ROW;
const rowY = (midi: number) => ROLL_TOP + (HIGH - midi) * ROW;
const noteName = (midi: number) => midiLabel(midi, ROOT_NAMES[pc(midi)] ?? '');
const BLACK = new Set([1, 3, 6, 8, 10]);
const spoken = (notes: readonly number[]) => notes.map(noteName).join(', ');

/** The piano-roll background: one row per key, black keys darker, a line at every C. */
function Roll({ x, w }: { x: number; w: number }) {
  return (
    <>
      <rect x={x} y={ROLL_TOP} width={w} height={ROLL_H} fill="var(--color-well)" />
      {Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).map((m) =>
        BLACK.has(pc(m)) ? (
          <rect key={m} x={x} y={rowY(m)} width={w} height={ROW} fill="var(--color-inset)" />
        ) : pc(m) === 0 ? (
          <path
            key={m}
            d={`M${x} ${rowY(m) + ROW} H${x + w}`}
            stroke="var(--color-line)"
            strokeWidth="0.6"
          />
        ) : null,
      )}
    </>
  );
}

function ChordPane({ notes, bassRoot }: { notes: readonly number[]; bassRoot: boolean }) {
  const x = 8;
  const w = 150;
  const low = Math.min(...notes);
  return (
    <>
      <Roll x={x} w={w} />
      {notes.map((m) => {
        const bass = bassRoot && m === low;
        const color = bass ? 'var(--color-orange)' : 'var(--color-blue)';
        return (
          <g key={m}>
            <rect x={x + 10} y={rowY(m)} width={w - 20} height={ROW} rx="0.8" fill={color} />
            <text x={x + w + 6} y={rowY(m) + ROW / 2 + 3.5} fill={color} {...SMALL}>
              {noteName(m)}
              {m === low ? ' · root' : ''}
            </text>
          </g>
        );
      })}
    </>
  );
}

/** A minor 7 close and spread on a piano roll, then the move to F major 7 with notes held. */
export function PadVoicingDiagram() {
  const moved = NEXT.filter((m) => !HELD.includes(m));
  const x = 34;
  const w = 192;
  const mid = x + w / 2;
  return (
    <Figure
      title="Voicing a pad · close, spread, then hold what you can"
      layout="three"
      label={`Three piano rolls, with octaves numbered as in Live. First, A minor 7 in close position: ${spoken(CLOSE)}, all within one octave. Second, the same chord spread out: the root drops an octave to ${noteName(SPREAD[0] ?? 0)}, where a bass would play it, and the C moves up an octave to the top, giving ${spoken(SPREAD)}. Third, the spread chord moving to F major 7 over two bars: ${spoken(HELD)} are held across both bars, and only ${spoken(moved)} are new.`}
    >
      <Pane
        viewBox="0 0 260 162"
        caption={
          <>
            <Name>Close.</Name> All four notes inside one octave. Thick and a little muddy when it
            is held for bars.
          </>
        }
      >
        <text x={8} y={10} fill="var(--color-dim)" {...SMALL}>
          Am7 · close
        </text>
        <ChordPane notes={CLOSE} bassRoot={false} />
      </Pane>
      <Pane
        viewBox="0 0 260 162"
        caption={
          <>
            <Name>Spread.</Name> Root down an octave, or left to the bass. The third goes to the
            top. Same notes, more air between them.
          </>
        }
      >
        <text x={8} y={10} fill="var(--color-dim)" {...SMALL}>
          Am7 · spread
        </text>
        <ChordPane notes={SPREAD} bassRoot />
      </Pane>
      <Pane
        viewBox="0 0 260 162"
        caption={
          <>
            <Name>Hold the common notes.</Name> Into Fmaj7, two notes stay where they are (amber).
            One moves up a step and the bass moves.
          </>
        }
      >
        <g fill="var(--color-dim)" {...SMALL}>
          <text x={x + 2} y={10}>
            Am7
          </text>
          <text x={mid + 2} y={10}>
            Fmaj7
          </text>
        </g>
        <Roll x={x} w={w} />
        <path d={`M${mid} ${ROLL_TOP} V${ROLL_TOP + ROLL_H}`} stroke="var(--color-line)" />
        {HELD.map((m) => (
          <rect
            key={m}
            x={x + 4}
            y={rowY(m)}
            width={w - 8}
            height={ROW}
            rx="0.8"
            fill="var(--color-amber)"
          />
        ))}
        {SPREAD.filter((m) => !HELD.includes(m)).map((m) => (
          <g key={m}>
            <rect
              x={x + 4}
              y={rowY(m)}
              width={w / 2 - 6}
              height={ROW}
              rx="0.8"
              fill="var(--color-blue)"
            />
            <text
              x={x - 4}
              y={rowY(m) + ROW / 2 + 3.5}
              textAnchor="end"
              fill="var(--color-blue)"
              {...SMALL}
            >
              {noteName(m)}
            </text>
          </g>
        ))}
        {moved.map((m) => (
          <g key={m}>
            <rect
              x={mid + 2}
              y={rowY(m)}
              width={w / 2 - 6}
              height={ROW}
              rx="0.8"
              fill="var(--color-blue)"
            />
            <text x={x + w + 4} y={rowY(m) + ROW / 2 + 3.5} fill="var(--color-blue)" {...SMALL}>
              {noteName(m)}
            </text>
          </g>
        ))}
        {HELD.map((m) => (
          <text
            key={m}
            x={x - 4}
            y={rowY(m) + ROW / 2 + 3.5}
            textAnchor="end"
            fill="var(--color-amber)"
            {...SMALL}
          >
            {noteName(m)}
          </text>
        ))}
      </Pane>
    </Figure>
  );
}

/* ------------------------------------------------------------------ the pad in the mix */

const PAD_HP = 250;
const VOICE_HZ = 2000;
const FX0 = 8;
const FW = 244;
const FBASE = 70;
const fx = (hz: number) => FX0 + logHz(hz) * FW;
const hzAt = (t: number) => 20 * Math.pow(1000, t);
/** A sound drawn as a hump: 0…1 around its centre frequency. */
const hump = (hz: number, centre: number, q: number) => eqGain('bell', hz, centre, 1, q);
/** The pad's level in dB after a high-pass, a gentle low-pass and a dip for the voice. */
const padDb = (hz: number, shaped: boolean) =>
  shaped
    ? eqGain('highpass', hz, PAD_HP) +
      eqGain('lowpass', hz, 9000) +
      eqGain('bell', hz, VOICE_HZ, -5, 0.9)
    : eqGain('highpass', hz, 50) + eqGain('lowpass', hz, 14000);
/** dB to a height 0…1: 0 dB is 0.62 of the pane, -24 dB is the floor. */
const padHeight = (db: number) => Math.max(0, 0.62 * (1 + db / 24));

const FRONT = [
  { name: 'kick', hz: 60, q: 1.1, level: 0.95, color: 'var(--color-amber)' },
  { name: 'bass', hz: 110, q: 0.9, level: 0.8, color: 'var(--color-orange)' },
  { name: 'voice', hz: VOICE_HZ, q: 0.7, level: 0.9, color: 'var(--color-pink)' },
] as const;

const STEREO = [
  { name: 'Pad', cols: '1 / span 2', color: 'var(--color-blue)' },
  { name: 'Kick, bass, voice', cols: '3 / span 2', color: 'var(--color-amber)' },
  { name: 'Pad', cols: '5 / span 2', color: 'var(--color-blue)' },
] as const;

/** A pad high-passed and dipped around the kick, bass and voice, and kept to the sides. */
export function PadSpaceDiagram() {
  const shaped = plot(FX0, FW, FBASE, 60, (t) => padHeight(padDb(hzAt(t), true)), 300);
  const raw = plot(FX0, FW, FBASE, 60, (t) => padHeight(padDb(hzAt(t), false)), 300);
  return (
    <Figure
      title="A pad in the mix · around the others, not on top"
      label={`Two pictures. First, frequency from 20 hertz to 20 kilohertz: the kick sits around 60 hertz, the bass around 110 and the voice around 2 kilohertz. A dashed line shows the pad as it comes out of the synth, covering all of them. The filled shape is the pad after a high-pass at ${PAD_HP} hertz, which clears the kick and bass, a 5 dB dip around 2 kilohertz for the voice, and a low-pass that softens the top. Second, the stereo field from left to right: the kick, bass and voice are in the centre and the pad is out at the two sides.`}
    >
      <Pane
        viewBox="0 0 260 94"
        caption={
          <>
            <Name>Frequency.</Name> High-pass the pad until the low end clears, then dip it a little
            where the voice or lead sits. The dashed line is the pad before EQ.
          </>
        }
      >
        <rect x={FX0} y={6} width={FW} height={FBASE - 6} fill="var(--color-well)" />
        <path
          d={`${shaped} L${FX0 + FW} ${FBASE} L${FX0} ${FBASE} Z`}
          fill="var(--color-blue)"
          fillOpacity="0.28"
        />
        <path d={raw} fill="none" stroke="var(--color-blue)" strokeDasharray="3 3" opacity="0.7" />
        <path d={shaped} fill="none" stroke="var(--color-blue)" strokeWidth="2" />
        {FRONT.map((s) => (
          <path
            key={s.name}
            d={plot(FX0, FW, FBASE, 60 * s.level, (t) => hump(hzAt(t), s.hz, s.q), 300)}
            fill="none"
            stroke={s.color}
            strokeWidth="2"
          />
        ))}
        <g {...SMALL}>
          {FRONT.map((s) => (
            <text
              key={s.name}
              x={fx(s.hz) + (s.name === 'bass' ? -2 : 0)}
              y={FBASE - 60 * s.level - 3}
              textAnchor={s.name === 'bass' ? 'start' : 'middle'}
              fill={s.color}
            >
              {s.name}
            </text>
          ))}
          <text x={fx(500)} y={FBASE - 42} textAnchor="middle" fill="var(--color-blue)">
            pad
          </text>
          {[
            [20, '20 Hz'],
            [100, '100'],
            [1000, '1k'],
            [10000, '10k'],
          ].map(([hz, text]) => (
            <text
              key={text}
              x={fx(Number(hz))}
              y={FBASE + 12}
              textAnchor={hz === 20 ? 'start' : 'middle'}
              fill="var(--color-dim)"
            >
              {text}
            </text>
          ))}
        </g>
      </Pane>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-col gap-1.5 rounded-[3px] bg-well p-3">
          <div className="grid grid-cols-6 gap-1">
            {STEREO.map((s, i) => (
              <span
                key={i}
                className="flex items-center justify-center rounded-[2px] px-1 py-3 text-center text-[12px] leading-tight font-semibold text-bg"
                style={{ gridColumn: s.cols, background: s.color }}
              >
                {s.name}
              </span>
            ))}
          </div>
          <div className="flex justify-between">
            <Tiny>LEFT</Tiny>
            <Tiny>CENTRE</Tiny>
            <Tiny>RIGHT</Tiny>
          </div>
        </div>
        <Caption>
          <Name>Stereo.</Name> Keep the centre for kick, bass and voice. A wide pad sits at the
          sides. Check it in mono: a pad that is too wide can vanish.
        </Caption>
      </div>
    </Figure>
  );
}
