/**
 * @file src/components/notes/eq/words.ts
 * @author Asifur Rahman
 * @description How the EQ drawings say a setting out loud, for their `aria-label`s: "3.5 kilohertz",
 * "minus 4 dB", "low cut, 12 dB per octave". Shared by the fixed drawings and the ones you can
 * switch bands in, so both describe a band the same way.
 */

import { FLAT_Q, hasGain, type EqBand, type EqType } from '@/theory/eq';

export const spokenHz = (hz: number) =>
  hz >= 1000 ? `${+(hz / 1000).toFixed(2)} kilohertz` : `${hz} hertz`;

export const spokenDb = (db: number) => `${db < 0 ? 'minus' : 'plus'} ${Math.abs(db)} dB`;

export const SPOKEN_TYPE: Record<EqType, string> = {
  lowcut48: 'low cut, 48 dB per octave',
  lowcut12: 'low cut, 12 dB per octave',
  lowshelf: 'low shelf',
  bell: 'bell',
  notch: 'notch',
  highshelf: 'high shelf',
  highcut12: 'high cut, 12 dB per octave',
  highcut48: 'high cut, 48 dB per octave',
};

/** Small counts as words, for labels that say "eight numbered dots". */
export const COUNT_WORDS: readonly string[] = [
  'no',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
];

export const qOf = (band: EqBand) => band.q ?? FLAT_Q;

/** "Band 3: bell, at 300 hertz, minus 4 dB, Q 1.4: the boxy part". An off band says so. */
export const spokenBand = (band: EqBand & { job: string }, i: number, on = true) =>
  `Band ${i + 1}: ${SPOKEN_TYPE[band.type]}, at ${spokenHz(band.freq)}${
    hasGain(band.type) ? `, ${spokenDb(band.gain ?? 0)}` : ''
  }, Q ${qOf(band)}${on ? '' : ', switched off'}: ${band.job}`;
