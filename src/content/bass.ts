/**
 * @file src/content/bass.ts
 * @author Asifur Rahman
 * @description Copy for the Bass page's info cards and step lists: which notes the bass plays, how
 * it sits with the kick, how to shape its sound, and how to layer and mix it. Also exports the
 * shared `InfoCard` and `Step` types that other pages reuse.
 */

export interface InfoCard {
  /** 'notes' = from the owner's notebooks, 'added' = added guidance. */
  source: 'notes' | 'added';
  title: string;
  body: string;
  /** An optional link under the body, to another page of the site. */
  link?: { label: string; href: string };
}

export interface Step {
  lead: string;
  text: string;
}

const n = (title: string, body: string): InfoCard => ({ source: 'notes', title, body });
const a = (title: string, body: string): InfoCard => ({ source: 'added', title, body });

export const BASS_NOTE_CARDS: readonly InfoCard[] = [
  n(
    'Play the bottom note of the chord',
    'When in doubt, play the root of whatever chord is sounding. With F major 7 to C major 7, the bass plays F, then C.',
  ),
  n(
    'Get the rhythm first',
    "Find a rhythm you like on one note, then move each note to the root of the chord above it. Live's generators can give you rhythms to start from.",
  ),
  a(
    'Fifth for movement',
    'The fifth of the chord, usually seven semitones above the root. Use it to bounce without changing the harmony.',
  ),
  a(
    'Octave jumps',
    'Root low, then the root an octave up. It adds energy without adding a new note. Disco and nu-disco are built on it.',
  ),
  a(
    'Approach the next chord',
    "On the last notes of the bar, play the scale note just below the next chord's root. It pulls the ear into the change.",
  ),
  a(
    'Stay on one note',
    'Hold the root of the key while the chords move above it. A pedal note feels hypnotic and works well in breakdowns.',
  ),
  n(
    'Accent with velocity',
    'Hit the downbeats harder and the notes between softer. The pattern stays the same and the groove appears.',
  ),
  n(
    'Quantize what lands late',
    'Select the notes and press Cmd Shift U. A bass that drags behind the kick sounds loose, not laid back.',
  ),
  a(
    'Keep it below the chords',
    'If the bass and the chords share notes in the same octave, move the chords up so each has its own space.',
  ),
];

export const KICK_BASS_CARDS: readonly InfoCard[] = [
  a(
    'Play between the kicks',
    'Off-beat and rolling patterns leave the beats to the kick. Compare the two rows in the builder: the bass fills the gaps.',
  ),
  n(
    'Sidechain the bass to the kick',
    'Put Compressor on the bass, turn on Sidechain and pick the kick track. The bass ducks on every kick and springs back. Turn on Duck under kick above to hear it.',
  ),
  a(
    'Decide who owns the sub',
    'Either a long, boomy kick with a short bass, or a short, punchy kick with a long sub. Two long, low sounds fight.',
  ),
  a(
    'Tune the kick to the key',
    'Put Tuner after the kick to see its note, then transpose the pad until it matches the root or the fifth of the key.',
  ),
  n(
    'Check it with a low-pass',
    'Low-pass at about 150 Hz and only kick and bass are left. I use the same trick to study a reference.',
  ),
  a(
    'Shorten the bass tails',
    'If a bass note is still ringing when the next kick lands, shorten it or lower its release.',
  ),
];

export const BASS_SOUND_CARDS: readonly InfoCard[] = [
  n(
    'Start from the browser',
    'Search the browser for Bass and drop a preset onto a new MIDI track, then adjust it. Your bassline note starts the same way.',
  ),
  a(
    'Sub',
    'A sine wave below about 80 Hz. Clean, deep and felt more than heard. Drift with its oscillator set to sine is enough (or Operator in Live Suite). Kept in mono.',
  ),
  a(
    'Mid bass',
    'A sawtooth or square through a low-pass filter, with a filter envelope that closes after each note. Analog or Drift (or Wavetable in Live Suite).',
  ),
  a(
    'Sub and mid together',
    'Two layers in an Instrument Rack: a sine for the bottom and a filtered saw for the top. Weight and presence at once.',
  ),
  a(
    'Pluck bass',
    'Very short notes with a fast filter decay. Bouncy and percussive. Good with rolling and stab patterns.',
  ),
  n(
    'Saturate it',
    'Saturator adds harmonics so the bass still reads on small speakers that cannot play the sub.',
  ),
];

export const BASS_LAYER_STEPS: readonly Step[] = [
  {
    lead: 'New MIDI track.',
    text: 'Press Cmd Shift T and drop Drift on it, with the oscillator set to sine. In Live Suite, Operator with a single sine oscillator works too.',
  },
  {
    lead: 'Make it a rack.',
    text: 'Select the synth and press Cmd G to put it inside an Instrument Rack.',
  },
  {
    lead: 'Add the mid layer.',
    text: 'Drag Analog or Drift into the rack as a second chain and pick a saw.',
  },
  {
    lead: 'Split the range.',
    text: 'EQ Eight on the saw chain: high-pass at about 150 Hz. On the sine chain: low-pass at about 120 Hz.',
  },
  {
    lead: 'Balance them.',
    text: 'The sine sets the weight. Bring the saw up only until you can hear the bassline on a phone speaker.',
  },
];

export const BASS_MIX_STEPS: readonly Step[] = [
  { lead: 'Saturator.', text: 'Harmonics so the bass reads on small speakers.' },
  {
    lead: 'EQ Eight.',
    text: 'High-pass at about 30 Hz to clear rumble you cannot hear. Cut a little around 250 Hz if it sounds muddy.',
  },
  {
    lead: 'Compressor, sidechained to the kick.',
    text: 'The bass ducks on every kick so they take turns.',
  },
  { lead: 'Utility.', text: 'Turn on Bass Mono so everything low stays in the centre.' },
  {
    lead: 'No reverb on the bass.',
    text: 'It blurs the low end. Put space on the chords and leads instead.',
  },
  {
    lead: 'Set kick and bass first.',
    text: 'They are the loudest things in the track. Build everything else around them.',
  },
  {
    lead: 'Check quietly, in mono and on a phone.',
    text: 'If you can still follow the bassline, the low end works.',
  },
];
