/**
 * @file src/components/notes/SpeechDiagrams.tsx
 * @author Asifur Rahman
 * @description Drawings for "Speech, clips and found sound": the chain from a recording to a part
 * of the track, phrases placed in the gaps of a breakdown, and the telephone EQ curve.
 *
 * Box-and-label drawings are HTML so their text stays at the site's sizes.
 */

import { bandPassGain } from '@/theory/studyGuides';
import { Caption, Figure, Name, Pane, SMALL, Tiny, logHz, plot } from './figureKit';

/* ------------------------------------------------------------------ from clip to track */

const CHAIN = [
  {
    stage: 'Get',
    color: 'var(--color-lime)',
    boxes: ['Your voice, or a file you may use', 'Audio track'],
  },
  {
    stage: 'Clean',
    color: 'var(--color-green)',
    boxes: ['Trim the ends', 'High-pass', 'Lower the noise between words'],
  },
  {
    stage: 'Fit',
    color: 'var(--color-blue)',
    boxes: ['Warp off, or Complex Pro', 'Cut into phrases', 'Start each on a beat'],
  },
  {
    stage: 'Sit',
    color: 'var(--color-amber)',
    boxes: ['Band-pass', 'Saturator', 'Delay and reverb sends', 'Volume automation'],
  },
] as const;

/** The four stages a spoken clip goes through, each as a row of boxes. */
export function SpeechChainDiagram() {
  return (
    <Figure
      title="From a recording to a part of the track"
      layout="one"
      label={`Four stages, in order. ${CHAIN.map((c, i) => `${i + 1}, ${c.stage}: ${c.boxes.join(', then ')}`).join('. ')}.`}
    >
      <div className="flex flex-col gap-2.5 rounded-[3px] bg-well p-3">
        {CHAIN.map((c, i) => (
          <div
            key={c.stage}
            className={`flex flex-wrap items-center gap-1.5 ${i ? 'border-t border-line pt-2.5' : ''}`}
          >
            <Tiny
              className="w-full whitespace-nowrap uppercase @lg:w-[72px]"
              style={{ color: c.color }}
            >
              {i + 1} · {c.stage}
            </Tiny>
            {c.boxes.map((box, k) => (
              <span key={box} className="flex items-center gap-1.5">
                {k > 0 ? (
                  <span aria-hidden="true" className="font-mono text-[13px] text-dim">
                    →
                  </span>
                ) : null}
                <span
                  className="rounded-[3px] px-2.5 py-1.5 text-[13px] font-semibold"
                  style={
                    k === c.boxes.length - 1
                      ? { background: c.color, color: 'var(--color-bg)' }
                      : { border: '1px solid var(--color-line)', background: 'var(--color-inset)' }
                  }
                >
                  {box}
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
      <Caption>
        <Name>Clean first, effects last.</Name> Every effect makes noise and rumble louder, so tidy
        the clip before you colour it.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ phrases in the gaps */

/* Eight bars of a breakdown, four beats to the bar: 32 columns. */
const BEATS = 32;
const span = (from: number, to: number) => (i: number) => i >= from && i < to;
/** Phrase 1 starts on beat 2 of bar 1; phrase 2 on beat 1 of bar 5 and ends on bar 6 beat 3. */
const PHRASE_1 = span(1, 7);
const PHRASE_2 = span(16, 22);
const LAST_WORD = 22;
/** Quarter-note repeats of the last word, each quieter. */
const THROW = [23, 24, 25, 26, 27];
const PLACE_LANES: readonly {
  name: string;
  color: string;
  on: (i: number) => boolean;
  opacity?: (i: number) => number;
}[] = [
  {
    name: 'Speech',
    color: 'var(--color-lime)',
    on: (i) => PHRASE_1(i) || PHRASE_2(i) || i === LAST_WORD,
  },
  {
    name: 'Throw',
    color: 'var(--color-violet)',
    on: (i) => THROW.includes(i),
    opacity: (i) => Math.pow(0.62, THROW.indexOf(i)),
  },
  { name: 'Melody', color: 'var(--color-pink)', on: (i) => span(8, 15)(i) },
  { name: 'Pad', color: 'var(--color-blue)', on: () => true, opacity: () => 0.55 },
];
const PLACE_GRID = 'grid grid-cols-[48px_repeat(32,minmax(0,1fr))] items-center gap-x-px';

/** Two spoken phrases placed in an eight-bar breakdown, with a delay throw on the last word. */
export function PhrasePlacementDiagram() {
  return (
    <Figure
      title="Placing phrases · in the gaps, on the grid"
      layout="one"
      label="Eight bars of a breakdown, four beats to a bar, as four lanes. A pad holds through all eight bars. The first spoken phrase starts on beat 2 of bar 1 and ends before bar 3. The melody answers in bars 3 and 4, when nobody is speaking. The second phrase starts on the first beat of bar 5, and its last word lands on beat 3 of bar 6. A delay throw repeats that last word on every beat after it, quieter each time, and fills bar 7 while the speech is silent. Bar 8 is left almost empty before the next section."
    >
      <div className="flex flex-col gap-1 rounded-[3px] bg-well p-3">
        <div className={PLACE_GRID}>
          <Tiny>BAR</Tiny>
          {Array.from({ length: 8 }, (_, b) => (
            <Tiny key={b} className="col-span-4">
              {b + 1}
            </Tiny>
          ))}
        </div>
        {PLACE_LANES.map((lane) => (
          <div key={lane.name} className={PLACE_GRID}>
            <span className="text-[12px] font-semibold" style={{ color: lane.color }}>
              {lane.name}
            </span>
            {Array.from({ length: BEATS }, (_, i) => {
              const on = lane.on(i);
              const lastWord = lane.name === 'Speech' && i === LAST_WORD;
              return (
                <span
                  key={i}
                  className="h-5"
                  style={{
                    background: lastWord
                      ? 'var(--color-amber)'
                      : on
                        ? lane.color
                        : i % 4 === 0
                          ? 'var(--color-step)'
                          : 'var(--color-raised)',
                    opacity: on && !lastWord && lane.opacity ? lane.opacity(i) : 1,
                  }}
                />
              );
            })}
          </div>
        ))}
        <div className={PLACE_GRID}>
          <Tiny
            className="col-span-12 col-start-13 text-right whitespace-nowrap"
            style={{ color: 'var(--color-amber)' }}
          >
            the last word ↑
          </Tiny>
        </div>
      </div>
      <Caption>
        <Name>Speak, then answer.</Name> Speech and melody take turns, so neither covers the other.
        The send to the delay opens for the last word only (amber), and its echoes fill the space
        after it.
      </Caption>
    </Figure>
  );
}

/* ------------------------------------------------------------------ telephone EQ */

const PHONE_LO = 300;
const PHONE_HI = 3000;
const TX0 = 8;
const TW = 244;
const TTOP = 8;
const TH = 56;
/** +6 dB at the top of the pane, -36 dB at the bottom. */
const dbY = (db: number) => TTOP + ((6 - Math.max(-36, db)) / 42) * TH;
const tx = (hz: number) => TX0 + logHz(hz) * TW;

/** A band-pass from 300 Hz to 3 kHz: the sound of a phone line or a small radio. */
export function TelephoneEqDiagram() {
  const curve = plot(
    TX0,
    TW,
    0,
    1,
    (t) => -dbY(bandPassGain(20 * Math.pow(1000, t), PHONE_LO, PHONE_HI)),
    300,
  );
  return (
    // Two columns on a wide figure: the curve, and its caption beside it rather than under it,
    // so the drawing keeps a readable size without leaving half the figure empty.
    <Figure
      title="Telephone EQ · keep only the middle"
      label={`An EQ curve from 20 hertz to 20 kilohertz. A high-pass filter at ${PHONE_LO} hertz removes the lows and a low-pass filter at ${PHONE_HI / 1000} kilohertz removes the highs, each at 12 dB per octave. Only the band between them passes at full level: the curve is 3 dB down at each edge and about 24 dB down at 75 hertz and at 12 kilohertz. A dashed line marks 0 dB, the full-range voice.`}
    >
      <Pane viewBox="0 0 260 82" max="max-w-[460px]">
        <rect x={TX0} y={TTOP} width={TW} height={TH} fill="var(--color-well)" />
        <rect
          x={tx(PHONE_LO)}
          y={TTOP}
          width={tx(PHONE_HI) - tx(PHONE_LO)}
          height={TH}
          fill="var(--color-lime)"
          fillOpacity="0.1"
        />
        <path
          d={`M${TX0} ${dbY(0)} H${TX0 + TW}`}
          stroke="var(--color-line)"
          strokeDasharray="2 3"
        />
        <path d={curve} fill="none" stroke="var(--color-lime)" strokeWidth="2.5" />
        <g {...SMALL}>
          <text x={TX0 + TW - 3} y={dbY(0) + 10} textAnchor="end" fill="var(--color-dim)">
            0 dB
          </text>
          <text
            x={(tx(PHONE_LO) + tx(PHONE_HI)) / 2}
            y={TTOP + 30}
            textAnchor="middle"
            fill="var(--color-lime)"
          >
            what is left
          </text>
          {[
            [20, '20', 'start'],
            [PHONE_LO, `${PHONE_LO}`, 'middle'],
            [PHONE_HI, `${PHONE_HI / 1000}k`, 'middle'],
            [20000, '20k Hz', 'end'],
          ].map(([hz, text, anchor]) => (
            <text
              key={text}
              x={tx(Number(hz))}
              y={TTOP + TH + 13}
              textAnchor={anchor as 'start' | 'middle' | 'end'}
              fill={anchor === 'middle' ? 'var(--color-amber)' : 'var(--color-dim)'}
            >
              {text}
            </text>
          ))}
          {[PHONE_LO, PHONE_HI].map((hz) => (
            <path
              key={hz}
              d={`M${tx(hz)} ${TTOP} V${TTOP + TH + 3}`}
              stroke="var(--color-amber)"
              strokeDasharray="2 3"
            />
          ))}
        </g>
      </Pane>
      <div className="self-center">
        <Caption>
          <Name>
            Cut below about {PHONE_LO} Hz and above about {PHONE_HI / 1000} kHz.
          </Name>{' '}
          The voice turns small and nasal, like a phone or a pocket radio, and takes up far less of
          the mix. Automate both filters open to bring the full voice back.
        </Caption>
      </div>
    </Figure>
  );
}
