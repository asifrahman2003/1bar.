/**
 * @file src/content/circleOfThirds.ts
 * @author Asifur Rahman
 * @description Copy for the circle of thirds on the Chords page: the section heading, the labels
 * drawn on the circle, the chord sizes and the sus switch, the lines that say why a chord stops
 * short or a sus is not offered, the swap buttons, the four "how to use it" lines and the
 * screen-reader labels. Added while building the site, not from my notebooks.
 */

import type {
  CircleFallback,
  CircleRole,
  CircleSize,
  CircleSwap,
  CircleSwapBlock,
} from '@/theory/circleOfThirds';
import { CHORD_TYPE_COPY } from './chords';

/** "E and G", "E, G and B". */
const list = (items: readonly string[]): string =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

export const CIRCLE_SECTION = {
  tag: 'Circle of thirds',
  /** Followed by the key: "The circle of thirds in A Minor". */
  title: 'The circle of thirds in',
  intro:
    'The seven notes of your key, each a third above the last. Any three in a row make a chord.',
} as const;

export interface HowToLine {
  lead: string;
  body: string;
}

export const CIRCLE_COPY = {
  panel: 'Circle of thirds',
  /** The guide panel beside the circle: the chord it builds. */
  chordPanel: 'The chord',
  sizeLabel: 'Chord size',
  sizes: { 3: 'Triad', 4: '7th', 5: '9th', 6: '11th', 7: '13th' } satisfies Record<
    CircleSize,
    string
  >,
  swapLabel: 'Swap the 3rd',
  swaps: { third: '3rd', sus2: 'sus2', sus4: 'sus4' } satisfies Record<CircleSwap, string>,
  /** Shown while a sus is on. */
  susLine:
    'A sus chord swaps the 3rd for the 2nd or 4th, so it steps off the circle: it is neither major nor minor.',
  /**
   * A major 3rd under a perfect 11th: Cmaj11, G11, Cmaj13, G13. An 11th chord is named for its
   * 11th, so the 3rd is what goes (G11 is often played as F/G). A 13th chord is named for its
   * 13th, and the 11th is the note usually left out: G13 without its 3rd is G13sus4.
   */
  clash: (size: CircleSize): string =>
    size === 7
      ? 'Often played without the 11th: the 3rd and 11th clash.'
      : 'Often played without the 3rd: the 3rd and 11th clash.',
  /** What each note of the chord is. Drawn inside the lit notes. */
  roles: {
    root: 'root',
    '2nd': '2nd',
    '3rd': '3rd',
    '4th': '4th',
    '5th': '5th',
    '7th': '7th',
    '9th': '9th',
    '11th': '11th',
    '13th': '13th',
  } satisfies Record<CircleRole, string>,
  /** Beside the arrow from the key's first note to the next one round. */
  thirdUp: 'a third up',
  thirdUpHint: 'skip one note',
  draw: 'Draw in the piano roll',
  play: (chord: string) => `Play ${chord}`,
  arpeggio: 'One note at a time',
  swapTitle: 'Swap it for a neighbour',
  swap: (chord: string) => `Swap for ${chord}`,
  shares: (notes: readonly string[]) =>
    notes.length ? `shares ${list(notes)}` : 'shares no notes',
  below: 'a third below',
  above: 'a third above',
  /**
   * Why the chord stops short of the size picked, and what it stays. The 9th uses the chord
   * grid's own line. `fifth` is the chord's 5th, for the 13th's half-step rub.
   */
  fallback: (f: CircleFallback, root: string, fifth: string, size: CircleSize): string => {
    // A sus4 13th that does not fit stays a 9sus4, so the size is the chord's, not the step's.
    const stays = `It stays ${size === 6 ? 'an 11th' : size === 5 ? 'a 9th' : 'a 7th'} chord.`;
    if (f.from === 'ninth') return `${CHORD_TYPE_COPY.why('ninth', root, f.why)} ${stays}`;
    if (f.from === 'eleventh') {
      return `No 11th: ${f.note} is not a perfect or sharp 11th above ${root}. ${stays}`;
    }
    return f.semis === 8
      ? `No 13th: ${f.note} is a half step above the 5th, ${fifth}, too harsh. ${stays}`
      : `No 13th: ${f.note} is not a major 6th above ${root}. ${stays}`;
  },
  /** Why a sus is greyed out on this note, e.g. "No sus4: B is a tritone above F, too tense." */
  swapBlocked: (b: CircleSwapBlock, root: string): string => {
    if (b.reason === 'rule') return CHORD_TYPE_COPY.why(b.swap, root, b.why);
    return b.swap === 'sus2'
      ? 'No sus2 with a 9th or more: the 9th is already the 2nd, an octave up.'
      : 'No sus4 with the 11th: the 11th is already the 4th, an octave up.';
  },
  held: 'Green ring: a note you are holding on your instrument.',
  howToTitle: 'How to use it',
  howTo: (key: string): readonly HowToLine[] => [
    { lead: 'Build', body: 'Tap a note. It and the next two round the circle are a chord.' },
    {
      lead: 'Extend',
      body: '7th takes one more note round, 9th another, and so on to the 13th: all seven notes. Each goes on where it fits.',
    },
    {
      lead: 'Swap',
      body: 'Triads one step apart share two notes, so try one in place of the other.',
    },
    {
      lead: 'In Live',
      body: `Set the clip's scale to ${key} and the piano roll highlights these seven notes. A chord is every other one, going up.`,
    },
  ],
  /** For scales that are not seven notes. */
  noCircle: (scale: string, count: number) =>
    `${scale} has ${count} notes, and the circle of thirds needs seven. Pick a seven-note scale, such as Major or Minor, at the top of the page.`,

  /**
   * Screen-reader label for a note on the circle. Starts with the note, never a numeral.
   * `dropped`: the 3rd a sus chord leaves out.
   */
  noteLabel: (
    note: string,
    chord: string,
    roman: string,
    role: string | null,
    current: string,
    held: boolean,
    dropped = false,
  ) =>
    `${note}${dropped ? `, the 3rd ${current} leaves out` : role ? `, ${role} of ${current}` : ''}. Build ${chord} (${roman}) from here.` +
    (held ? ' Held on your instrument.' : ''),
  /** For the drawing's label when a sus is on: "F, the 4th, takes the place of the 3rd, E." */
  swapNote: (note: string, role: string, third: string) =>
    `${note}, the ${role}, takes the place of the 3rd, ${third}.`,
  /** Screen-reader label for the whole drawing. */
  imgLabel: (
    key: string,
    notes: readonly string[],
    chord: string,
    roman: string,
    tones: readonly string[],
    below: string,
    above: string,
    swap: string | null = null,
  ) =>
    `Circle of thirds for ${key}. Clockwise, each a third above the last: ${notes.join(' ')}. ` +
    `${list(tones)} are joined: ${chord}, ${roman}.${swap ? ` ${swap}` : ''} One step back is ${below}, one step on is ${above}.`,
  /** Read out when the chord changes. */
  status: (chord: string, roman: string, tones: readonly string[]) =>
    `${chord}, ${roman}: ${tones.join(' ')}`,
} as const;
