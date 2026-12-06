/**
 * @file src/components/notes/DrumRecipes.tsx
 * @author Asifur Rahman
 * @description "What each drum is made of": the seven drum voices this site plays, drawn from the
 * same recipe the audio code uses (`DRUM_RECIPES`), each with a button to hear it.
 *
 * All seven share one time axis, so you can see that a closed hat is the same idea as an open one,
 * only shorter.
 */

'use client';

import { getAudioContext, masterBus } from '@/audio/context';
import { DRUM_RECIPES, clap, closedHat, kick, openHat, perc, shaker, snare } from '@/audio/voices';
import { HEAR_BUTTON } from '@/components/synths/WaveCards';

/** The width of every drawing, in seconds. */
const SPAN = 0.4;
// Each drawing's viewBox is 200 wide: the time axis runs 184 units with an 8-unit margin each side.
const X0 = 8;
const W = 184;
const tx = (seconds: number) => X0 + (seconds / SPAN) * W;
/** The voices fade from full level to a thousandth of it over their length. */
const fade = (seconds: number, length: number) => Math.pow(0.001, seconds / length);
/** A value in 0…1 that looks random but is the same every render. */
const rough = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

type Play = (ac: AudioContext, at: number, velocity: number, to: AudioNode) => void;

/** A sine whose pitch falls: the kick and the perc. Drawn smooth, with its pitch as a dashed line. */
type Sweep = { from: number; to: number; sweep: number; length: number };
/** The level of a hit at `seconds`, 0…1, when it is not a plain fade. */
type Shape = (seconds: number) => number;

const CLAP = DRUM_RECIPES.clap;
const SHAKER = DRUM_RECIPES.shaker;
/** The clap's bursts: each jumps to full level and drops, then the last one rings out. */
const clapShape: Shape = (seconds) => {
  const last = (CLAP.bursts - 1) * CLAP.gap;
  if (seconds < last) return Math.pow(0.15, (seconds % CLAP.gap) / CLAP.gap);
  return fade(seconds - last, CLAP.length - last);
};
/** The shaker swells in before it fades. */
const shakerShape: Shape = (seconds) =>
  seconds < SHAKER.attack
    ? seconds / SHAKER.attack
    : fade(seconds - SHAKER.attack, SHAKER.length - SHAKER.attack);

const DRUMS: readonly {
  name: string;
  color: string;
  length: number;
  made: string;
  text: string;
  play: Play;
  tone?: Sweep;
  shape?: Shape;
}[] = [
  {
    name: 'Kick',
    color: 'var(--color-amber)',
    length: DRUM_RECIPES.kick.length,
    made: `Sine · ${DRUM_RECIPES.kick.from} → ${DRUM_RECIPES.kick.to} Hz`,
    text: 'A sine wave whose pitch drops fast. The drop is the click, the low end of it is the thump.',
    play: kick,
    tone: DRUM_RECIPES.kick,
  },
  {
    name: 'Snare',
    color: 'var(--color-pink)',
    length: DRUM_RECIPES.snare.length,
    made: `Noise · band-pass at ${DRUM_RECIPES.snare.freq} Hz`,
    text: 'A burst of noise with the lows and the very top filtered away. A fuller snare adds a short tone under it.',
    play: snare,
  },
  {
    name: 'Clap',
    color: 'var(--color-violet)',
    length: CLAP.length,
    made: `Noise · ${CLAP.bursts} bursts ${Math.round(CLAP.gap * 1000)} ms apart`,
    text: 'Several noise bursts a few milliseconds apart, like many hands landing, then a short tail.',
    play: clap,
    shape: clapShape,
  },
  {
    name: 'Closed hat',
    color: 'var(--color-blue)',
    length: DRUM_RECIPES.closedHat.length,
    made: `Noise · high-pass at ${DRUM_RECIPES.closedHat.freq} Hz`,
    text: 'Only the bright top of the noise, cut off almost at once.',
    play: closedHat,
  },
  {
    name: 'Open hat',
    color: 'var(--color-green)',
    length: DRUM_RECIPES.openHat.length,
    made: `Noise · high-pass at ${DRUM_RECIPES.openHat.freq} Hz`,
    text: 'The same bright noise, left to ring about six times longer.',
    play: openHat,
  },
  {
    name: 'Shaker',
    color: 'var(--color-lime)',
    length: SHAKER.length,
    made: `Noise · band-pass at ${SHAKER.freq} Hz`,
    text: 'Bright noise that swells in over a few milliseconds, so it brushes where a hat ticks.',
    play: shaker,
    shape: shakerShape,
  },
  {
    name: 'Perc',
    color: 'var(--color-yellow)',
    length: DRUM_RECIPES.perc.length,
    made: `Sine · ${DRUM_RECIPES.perc.from} → ${DRUM_RECIPES.perc.to} Hz`,
    text: 'The kick recipe, higher and shorter: a tone with a fast pitch drop, like a conga.',
    play: perc,
    tone: DRUM_RECIPES.perc,
  },
];

function hear(play: Play) {
  // Audio may only start from a gesture: this runs in a click handler.
  const ac = getAudioContext();
  if (!ac) return;
  play(ac, ac.currentTime + 0.01, 1, masterBus(ac));
}

/** The level of one hit over time, as mirrored bars inside its fade. */
function Burst({
  length,
  color,
  tone,
  shape,
}: {
  length: number;
  color: string;
  tone: boolean;
  shape?: Shape;
}) {
  const bars = Math.max(3, Math.round((length / SPAN) * 60));
  return (
    <>
      {Array.from({ length: bars }, (_, i) => {
        const seconds = (i / bars) * length;
        // A tone swings smoothly; noise is ragged.
        const level =
          (shape ? shape(seconds) : fade(seconds, length)) * (tone ? 1 : 0.55 + 0.45 * rough(i));
        const h = Math.max(0.8, level * 22);
        return (
          <path
            key={i}
            d={`M${(tx(seconds) + 1.4).toFixed(1)} ${(34 - h).toFixed(1)} V${(34 + h).toFixed(1)}`}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
    </>
  );
}

export function DrumRecipes() {
  // A tone's pitch, falling exponentially during the sweep and then holding.
  const pitchPath = (k: Sweep) =>
    Array.from({ length: 41 }, (_, i) => {
      const seconds = (i / 40) * k.length;
      const hz = k.from * Math.pow(k.to / k.from, Math.min(1, seconds / k.sweep));
      return `${i ? 'L' : 'M'}${tx(seconds).toFixed(1)} ${(10 + (1 - (hz - k.to) / (k.from - k.to)) * 40).toFixed(1)}`;
    }).join(' ');
  return (
    <section
      aria-label="What each drum is made of"
      className="flex flex-col gap-3.5 rounded-[4px] border border-line bg-panel p-5"
    >
      <p className="label">What each drum is made of</p>
      <ul
        role="list"
        className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-2 p-0"
      >
        {DRUMS.map((d) => (
          <li key={d.name} className="flex min-w-0 flex-col gap-2 rounded-[3px] bg-inset p-3">
            <span className="font-mono text-[11px] text-dim">{d.made}</span>
            <span className="font-display text-[20px] leading-none">{d.name}</span>
            <svg
              role="img"
              aria-label={`${d.name}: ${d.made.replace(' · ', ', ').replace('→', 'falling to').toLowerCase()}, fading out over ${d.length} seconds. ${d.text}`}
              viewBox="0 0 200 78"
              className="h-auto w-full rounded-[3px] bg-well"
            >
              <path d={`M${X0} 34 H${X0 + W}`} stroke="var(--color-line)" />
              <Burst length={d.length} color={d.color} tone={!!d.tone} shape={d.shape} />
              {d.tone ? (
                <path
                  d={pitchPath(d.tone)}
                  fill="none"
                  stroke="var(--color-violet)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              ) : null}
              {/* How long it lasts, on the axis all seven share. */}
              <path
                d={`M${X0} 60 H${tx(d.length)} M${X0} 56 V64 M${tx(d.length)} 56 V64`}
                fill="none"
                stroke="var(--color-ink)"
                strokeWidth="1.5"
              />
              <text
                x={X0}
                y={74}
                fill="var(--color-dim)"
                fontFamily="var(--font-mono)"
                fontSize="10"
              >
                lasts {d.length} s
              </text>
            </svg>
            <p className="m-0 text-[14px] text-dim">{d.text}</p>
            <button
              type="button"
              aria-label={`Hear it: ${d.name}`}
              className={`${HEAR_BUTTON} mt-auto`}
              onClick={() => hear(d.play)}
            >
              Hear it
            </button>
          </li>
        ))}
      </ul>
      <p className="m-0 text-[14px] text-dim">
        These are the drums this site plays, drawn from the same numbers the sound is made from. The
        dashed line on the kick and the perc is the pitch falling. The bar under each one is how
        long it lasts.
      </p>
    </section>
  );
}
