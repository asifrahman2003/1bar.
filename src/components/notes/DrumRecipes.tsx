'use client';

import { getAudioContext, masterBus } from '@/audio/context';
import { DRUM_RECIPES, closedHat, kick, openHat, snare } from '@/audio/voices';
import { HEAR_BUTTON } from '@/components/synths/WaveCards';

/*
 * "What each drum is made of": the four drum voices this site plays, drawn from the same
 * recipe the audio code uses (`DRUM_RECIPES`), each with a button to hear it. All four share
 * one time axis, so you can see that a closed hat is the same idea as an open one, only shorter.
 */

/** The width of every drawing, in seconds. */
const SPAN = 0.4;
const X0 = 8;
const W = 184;
const tx = (seconds: number) => X0 + (seconds / SPAN) * W;
/** The voices fade from full level to a thousandth of it over their length. */
const fade = (seconds: number, length: number) => Math.pow(0.001, seconds / length);
/** A value in 0…1 that looks random but is the same every render. */
const rough = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

type Play = (ac: AudioContext, at: number, velocity: number, to: AudioNode) => void;

const DRUMS: readonly {
  name: string;
  color: string;
  length: number;
  made: string;
  text: string;
  play: Play;
}[] = [
  {
    name: 'Kick',
    color: 'var(--color-amber)',
    length: DRUM_RECIPES.kick.length,
    made: `Sine · ${DRUM_RECIPES.kick.from} → ${DRUM_RECIPES.kick.to} Hz`,
    text: 'A sine wave whose pitch drops fast. The drop is the click, the low end of it is the thump.',
    play: kick,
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
];

function hear(play: Play) {
  // Audio may only start from a gesture: this runs in a click handler.
  const ac = getAudioContext();
  if (!ac) return;
  play(ac, ac.currentTime + 0.01, 1, masterBus(ac));
}

/** The level of one hit over time, as mirrored bars inside its fade. */
function Burst({ length, color, tone }: { length: number; color: string; tone: boolean }) {
  const bars = Math.max(3, Math.round((length / SPAN) * 60));
  return (
    <>
      {Array.from({ length: bars }, (_, i) => {
        const seconds = (i / bars) * length;
        // A tone swings smoothly; noise is ragged.
        const level = fade(seconds, length) * (tone ? 1 : 0.55 + 0.45 * rough(i));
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
  const k = DRUM_RECIPES.kick;
  // The kick's pitch, falling exponentially during the sweep and then holding.
  const pitch = Array.from({ length: 41 }, (_, i) => {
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
              <Burst length={d.length} color={d.color} tone={d.name === 'Kick'} />
              {d.name === 'Kick' ? (
                <path
                  d={pitch}
                  fill="none"
                  stroke="var(--color-violet)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              ) : null}
              {/* How long it lasts, on the axis all four share. */}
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
        dashed line on the kick is its pitch falling. The bar under each one is how long it lasts.
      </p>
    </section>
  );
}
