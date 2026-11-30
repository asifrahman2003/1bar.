export interface NoteItem {
  /** Bold lead-in, e.g. "Record the voice." */
  lead: string;
  text: string;
}

export interface NoteSection {
  heading: string;
  /** Numbered steps (true) or bullet points (false). */
  numbered: boolean;
  items: readonly NoteItem[];
}

export interface Note {
  id: string;
  group: 'Make a track' | 'Sound design' | 'House' | 'Vocals';
  title: string;
  source: string;
  intro: string;
  tip: string;
  /** Show the vocoder signal-path diagram above the sections. */
  vocoderDiagram?: boolean;
  sections: readonly NoteSection[];
  keys?: readonly { label: string; keys: string }[];
}

export const NOTE_GROUP_COLORS: Record<Note['group'], string> = {
  'Make a track': '#FFB32C',
  'Sound design': '#7CC4F5',
  House: '#F598B4',
  Vocals: '#B9E86A',
};

export const robotVocals: Note = {
  id: 'robot-vocals',
  group: 'Vocals',
  title: 'Robot vocals, Daft Punk style',
  source: 'Added guide',
  intro:
    "You do not download robot voices. You record a voice, then process it. Daft Punk's robot sound mostly comes from three tools: a vocoder, a talk box, and pitch correction pushed to the extreme. Live has the first and the last built in.",
  tip: 'Vocoder and Auto Shift come with Live Standard and Suite, not Intro.',
  vocoderDiagram: true,
  sections: [
    {
      heading: 'The three robot sounds',
      numbered: false,
      items: [
        { lead: 'Vocoder.', text: 'Your voice gives the words, a synth gives the notes. You speak, it sings your chords.' },
        { lead: 'Hard pitch correction.', text: 'The voice snaps from note to note with no glide. The “One More Time” sound.' },
        { lead: 'Talk box.', text: 'Hardware: the synth plays through a tube into your mouth. The funky “Around the World” sound. Fake it with a vocoder.' },
      ],
    },
    {
      heading: 'Vocoder: the singing synth',
      numbered: true,
      items: [
        { lead: 'Record the voice.', text: 'Speak or sing a line on an audio track, in time with the beat.' },
        { lead: 'Add a synth.', text: "New MIDI track with a bright sawtooth in Analog, Drift or Wavetable. Hold your loop's chords, one per bar." },
        { lead: 'Add Vocoder', text: 'to the vocal track and set Carrier to External. Pick the synth track as the source.' },
        { lead: 'Hide the dry synth.', text: "Set the synth track's Audio To to Sends Only, so you hear only the robot." },
        { lead: 'Make the words clear.', text: 'Raise Bands. Turn up Unvoiced so S and T sounds come through.' },
        { lead: 'Change the size.', text: 'Move Formant down for a big robot, up for a small one.' },
      ],
    },
    {
      heading: 'No synth? Quick robot',
      numbered: false,
      items: [
        { lead: 'Pitch Tracking.', text: "Set the Vocoder's Carrier to Pitch Tracking. Its own oscillator follows your voice, so it works on a single track." },
      ],
    },
    {
      heading: 'Hard pitch correction',
      numbered: true,
      items: [
        { lead: 'Add Auto Shift', text: "first in the vocal chain and set it to your song's key and scale." },
        { lead: 'Make it hard.', text: 'Turn correction strength to full and smoothing or glide all the way down.' },
        { lead: 'Sing a melody.', text: 'It works best on sung notes, even rough ones. The jumps between notes are the effect.' },
        { lead: 'Formant.', text: 'Shift it slightly for a less human character.' },
      ],
    },
    {
      heading: 'Make it more machine',
      numbered: false,
      items: [
        { lead: 'Chorus-Ensemble or Phaser-Flanger', text: 'for a wide, shimmering robot.' },
        { lead: 'Redux or Roar', text: 'for a crunchy, digital edge.' },
        { lead: 'Shifter in Ring mode,', text: 'at a low frequency, for the harsh sci-fi voice.' },
        { lead: 'Stack it.', text: 'Duplicate the vocoded track and give each synth different chord notes for robot harmonies.' },
        { lead: 'Reverb on a return,', text: 'not on the track, so the words stay clear.' },
      ],
    },
    {
      heading: 'A recipe to try tonight',
      numbered: true,
      items: [
        { lead: 'Speak one line', text: 'over your loop.' },
        { lead: 'Vocode it', text: 'with the synth holding your four chords.' },
        { lead: 'Add Chorus-Ensemble,', text: 'then send it to a reverb return.' },
        { lead: 'Chop the best word', text: 'and repeat it as a hook. Consolidate with Cmd J first.' },
      ],
    },
  ],
  keys: [
    { label: 'New audio track', keys: 'Cmd T' },
    { label: 'New MIDI track', keys: 'Cmd Shift T' },
    { label: 'New return track', keys: 'Cmd Option T' },
    { label: 'Consolidate', keys: 'Cmd J' },
  ],
};
