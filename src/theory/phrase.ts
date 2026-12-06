/**
 * @file src/theory/phrase.ts
 * @author Asifur Rahman
 * @description Call and response as phrase structure: who plays in which bars, at 4, 8 and 16 bars,
 * and a small melody for each so the Arrange page can draw and play the same thing.
 *
 * Bars are counted from 0 here (bar 0 is "Bar 1" on screen). Notes are scale degrees counted
 * from 0 (0 is the root, 1 the second note of the scale), so they work in any key.
 */

export type PhraseSize = 4 | 8 | 16;
export const PHRASE_SIZES: readonly PhraseSize[] = [4, 8, 16];

export type PhraseRole = 'call' | 'response';

export interface Span {
  /** First bar, counted from 0. */
  from: number;
  /** Length in bars. */
  bars: number;
}

export interface PhrasePart extends Span {
  role: PhraseRole;
  /** 'whole' splits the phrase in two; 'inner' is a call or response inside one half. */
  level: 'whole' | 'inner';
}

/**
 * The calls and responses in a phrase. Four and eight bars are one call and one response.
 * Sixteen bars nest: the second eight answer the first eight, and each eight is itself a
 * four-bar call and a four-bar response.
 */
export function phraseParts(size: PhraseSize): PhrasePart[] {
  const half = size / 2;
  const parts: PhrasePart[] = [
    { role: 'call', level: 'whole', from: 0, bars: half },
    { role: 'response', level: 'whole', from: half, bars: half },
  ];
  if (size === 16) {
    for (let i = 0; i < 4; i++)
      parts.push({ role: i % 2 ? 'response' : 'call', level: 'inner', from: i * 4, bars: 4 });
  }
  return parts;
}

/** Where a fill or a gap goes: the end of a long phrase, and a smaller one half-way through. */
export function phraseFills(size: PhraseSize): Span[] {
  if (size === 4) return [];
  if (size === 8) return [{ from: 7, bars: 1 }];
  return [
    { from: 7, bars: 1 },
    { from: 14, bars: 2 },
  ];
}

/* ------------------------------------------------------------------ */
/* Melody                                                              */
/* ------------------------------------------------------------------ */

export interface PhraseNote {
  role: PhraseRole;
  /** Position in bars from the start of the phrase. */
  at: number;
  /** Length in bars. */
  len: number;
  /** Scale degree counted from 0; 7 would be the root an octave up. */
  degree: number;
}

/** One bar of melody as [eighth-note position, scale degree, length in eighths]. */
type Cell = readonly (readonly [number, number, number])[];

/** The opening bar every call and response shares. */
const START: Cell = [
  [0, 0, 2],
  [2, 2, 1],
  [3, 4, 2],
  [5, 2, 1],
  [6, 4, 2],
];
/** The same bar, climbing at the end. */
const CLIMB: Cell = [
  [0, 0, 2],
  [2, 2, 1],
  [3, 4, 2],
  [5, 5, 1],
  [6, 6, 2],
];
/** Walks down, towards an ending. */
const DOWN: Cell = [
  [0, 4, 2],
  [2, 3, 1],
  [3, 2, 2],
  [5, 1, 1],
  [6, 2, 2],
];
/** Goes up first, so the last ending of a long phrase falls from higher. */
const PEAK: Cell = [
  [0, 4, 2],
  [2, 5, 1],
  [3, 6, 2],
  [5, 5, 1],
  [6, 4, 2],
];
/** A question: stops on the second note of the scale, one step away from home. */
const OPEN: Cell = [
  [0, 5, 2],
  [2, 4, 1],
  [3, 2, 1],
  [4, 1, 2],
];
/** Half an answer: stops on the fifth note of the scale. Settled, but not home. */
const HALF: Cell = [
  [0, 5, 2],
  [2, 4, 1],
  [3, 5, 1],
  [4, 4, 2],
];
/** The answer: walks down to the root. */
const CLOSED: Cell = [
  [0, 3, 2],
  [2, 2, 1],
  [3, 1, 1],
  [4, 0, 2],
];

// Calls and responses, one cell per bar. A response starts like its call and changes the ending.
const CALL_2: readonly Cell[] = [START, OPEN];
const RESPONSE_2: readonly Cell[] = [START, CLOSED];
const CALL_4: readonly Cell[] = [START, CLIMB, START, OPEN];
const RESPONSE_4: readonly Cell[] = [START, CLIMB, DOWN, CLOSED];
/** The response half-way through 16 bars: it answers, but leaves the door open. */
const RESPONSE_4_HALF: readonly Cell[] = [START, CLIMB, DOWN, HALF];
/** The last response of 16 bars: a new ending over its last two bars, landing on the root. */
const RESPONSE_4_LAST: readonly Cell[] = [START, CLIMB, PEAK, CLOSED];

/** The bars of melody for each size, one list of cells per call or response. */
const FORMS: Record<PhraseSize, readonly { role: PhraseRole; cells: readonly Cell[] }[]> = {
  4: [
    { role: 'call', cells: CALL_2 },
    { role: 'response', cells: RESPONSE_2 },
  ],
  8: [
    { role: 'call', cells: CALL_4 },
    { role: 'response', cells: RESPONSE_4 },
  ],
  16: [
    { role: 'call', cells: CALL_4 },
    { role: 'response', cells: RESPONSE_4_HALF },
    { role: 'call', cells: CALL_4 },
    { role: 'response', cells: RESPONSE_4_LAST },
  ],
};

/** One bar of melody as notes from `bar` on. Eighths become bars: 8 to a bar of 4/4. */
function cellNotes(cell: Cell, bar: number, role: PhraseRole): PhraseNote[] {
  return cell.map(([e, degree, len]) => ({ role, at: bar + e / 8, len: len / 8, degree }));
}

/** Every note of the example melody, in time order. The last beat of every ending is left empty. */
export function phraseMelody(size: PhraseSize): PhraseNote[] {
  const out: PhraseNote[] = [];
  let bar = 0;
  for (const part of FORMS[size]) {
    for (const cell of part.cells) out.push(...cellNotes(cell, bar++, part.role));
  }
  return out;
}

/** The notes that start inside a span, with positions measured from the start of the span. */
export function notesIn(notes: readonly PhraseNote[], span: Span): PhraseNote[] {
  return notes
    .filter((n) => n.at >= span.from && n.at < span.from + span.bars)
    .map((n) => ({ ...n, at: n.at - span.from }));
}

const sameNote = (a: PhraseNote | undefined, b: PhraseNote | undefined): boolean =>
  !!a && !!b && a.at === b.at && a.len === b.len && a.degree === b.degree;

/**
 * How many whole bars at the start of `b` repeat the start of `a`. A response "starts like the
 * call": this says for how long, and so where its new ending begins.
 */
export function sharedBars(notes: readonly PhraseNote[], a: Span, b: Span): number {
  const bars = Math.min(a.bars, b.bars);
  for (let i = 0; i < bars; i++) {
    const x = notesIn(notes, { from: a.from + i, bars: 1 });
    const y = notesIn(notes, { from: b.from + i, bars: 1 });
    if (x.length !== y.length || !x.every((n, k) => sameNote(n, y[k]))) return i;
  }
  return bars;
}

/** The scale degree a span of melody ends on. */
export function lastDegree(notes: readonly PhraseNote[], span: Span): number | null {
  return notesIn(notes, span).at(-1)?.degree ?? null;
}

/** MIDI note for a scale degree counted from 0; degrees past the top of the scale go up an octave. */
export function degreeMidi(
  tonicMidi: number,
  intervals: readonly number[],
  degree: number,
): number {
  const n = intervals.length;
  if (n === 0) return tonicMidi;
  const i = ((degree % n) + n) % n;
  return tonicMidi + 12 * Math.floor(degree / n) + intervals[i]!;
}

/** Splits a span at row boundaries, so a long chart can stack into rows of `per` bars. */
export function clipSpan(span: Span, rowFrom: number, per: number): Span | null {
  const from = Math.max(span.from, rowFrom);
  const to = Math.min(span.from + span.bars, rowFrom + per);
  return to > from ? { from: from - rowFrom, bars: to - from } : null;
}

/* ------------------------------------------------------------------ */
/* The worked example: 16 bars with every part                         */
/* ------------------------------------------------------------------ */

export const COMBINED_BARS = 16;

/**
 * Sixteen bars of a full section. The lead calls for two bars and a second sound answers for
 * two, four times over. Bass and drums play under all of it. Bar 8 ends with a fill, bar 9
 * adds one small thing, and bar 16 ends with a fill and one beat of nothing.
 */
export const COMBINED = {
  /** The lead's calls. */
  calls: [0, 4, 8, 12].map((from): Span => ({ from, bars: 2 })),
  /** The second sound's answers, in the gaps the lead leaves. */
  answers: [2, 6, 10, 14].map((from): Span => ({ from, bars: 2 })),
  /** The bar where one small thing is added (an open hat between the beats). */
  changeAt: 8,
  /** Drum fill in the second half of this bar. */
  fillBar: 7,
  /** Crash on the first beat of this bar. */
  crashBar: 8,
  /** The last bar: a short fill on beat 3, then nothing on beat 4. */
  lastBar: 15,
  /** Where everything stops, in bars from the start: beat 4 of bar 16. */
  gapFrom: 15.75,
} as const;

/** The answer's ending each time round: it changes at bar 8 and comes home at bar 16. */
const COMBINED_ENDINGS: readonly Cell[] = [CLOSED, HALF, CLOSED, CLOSED];

/** The lead and answer notes of the worked example, in time order. */
export function combinedMelody(): PhraseNote[] {
  const out: PhraseNote[] = [];
  COMBINED.calls.forEach((c) => {
    out.push(...cellNotes(START, c.from, 'call'), ...cellNotes(OPEN, c.from + 1, 'call'));
  });
  COMBINED.answers.forEach((a, i) => {
    out.push(
      ...cellNotes(START, a.from, 'response'),
      ...cellNotes(COMBINED_ENDINGS[i] ?? CLOSED, a.from + 1, 'response'),
    );
  });
  return out.sort((x, y) => x.at - y.at);
}
