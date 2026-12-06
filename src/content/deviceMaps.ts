/**
 * @file src/content/deviceMaps.ts
 * @author Asifur Rahman
 * @description A map of each Live synth for the "Live's synths" notes: the device's sections in
 * roughly the places they sit in Live, each with its real control names, and for each one what it
 * does, why you would touch it and when.
 *
 * These are schematic maps in the site's own style, not copies of Ableton's interface.
 * Analog, Meld and Wavetable were checked against the devices in Live 12 (`checked: 'device'`).
 * The others follow the Live 12 manual's Instrument Reference and have not been compared with
 * the device on screen (`checked: 'manual'`), so positions there are approximate.
 */

export interface MapSection {
  /** A one- or two-letter grid area name, used in `areas`. */
  area: string;
  /** The section's name as Live shows it. */
  title: string;
  /** A small note above the title, such as the tab the section is on. */
  where?: string;
  /** The controls in the section, by their names in Live. */
  controls: readonly string[];
  /**
   * When the section is the same row of controls several times (Operator's four oscillators),
   * the name of each row. The map then draws one row per name, each with all the controls.
   */
  rows?: readonly string[];
  what: string;
  why: string;
  when: string;
}

export interface DeviceMap {
  /** Device name exactly as Live shows it. */
  synth: string;
  checked: 'device' | 'manual';
  /** CSS grid-template-columns for the wide layout. */
  cols: string;
  /** CSS grid-template-areas for the wide layout, one string per row. */
  areas: readonly string[];
  /** The sections in reading order; the number on each is its place in this list. */
  sections: readonly MapSection[];
  /** One line under the map. */
  note: string;
}

export const DEVICE_MAPS: readonly DeviceMap[] = [
  {
    synth: 'Drift',
    checked: 'manual',
    cols: '2fr 1.3fr 1.6fr 1.8fr 1.2fr',
    areas: ['os mx fi en gl', 'lf lf md md gl'],
    sections: [
      {
        area: 'os',
        title: 'Oscillators',
        controls: ['Osc 1: wave, Oct, Shape', 'Osc 2: wave, Oct, Detune', 'Pitch Mod: 2 sources'],
        what: 'The two oscillators that make the raw tone.',
        why: 'The wave sets the character; Oct and Detune set the size; Shape bends Osc 1’s wave.',
        when: 'First, on every patch.',
      },
      {
        area: 'mx',
        title: 'Mixer',
        controls: ['Osc 1, Osc 2, Noise levels', 'On switches', 'Filter switches', 'R'],
        what: 'How loud each source is, and whether it goes through the filter.',
        why: 'Balance the oscillators, add noise, or let a sub skip the filter.',
        when: 'After choosing the waves, and when the bass loses weight as the filter closes.',
      },
      {
        area: 'fi',
        title: 'Filter',
        controls: ['Freq', 'Type I / II', 'Res', 'HP', 'Key', 'Freq Mod: 2 sources'],
        what: 'A low-pass filter, with a high-pass beside it.',
        why: 'Turn Freq down to darken the sound; raise Res for a peak at the cutoff; put Env 2 in Freq Mod for a pluck.',
        when: 'The sound is too bright, too thin, or needs to move.',
      },
      {
        area: 'en',
        title: 'Envelopes',
        controls: ['1 and 2', 'Attack, Decay, Sustain, Release', 'Cycling: Tilt, Hold, Rate'],
        what: 'Env 1 shapes the volume. Env 2 is a spare, or a repeating Cycling Envelope.',
        why: 'Env 1 decides how a note starts and ends. Env 2 moves whatever you assign it to.',
        when: 'To turn the same tone into a pluck, a pad or a stab.',
      },
      {
        area: 'lf',
        title: 'LFO',
        controls: ['Rate', 'Wave', 'R', 'Amount', 'Amount source'],
        what: 'One slow oscillator for repeating movement.',
        why: 'Rate is the speed, Amount the strength. It only acts where you choose it as a source.',
        when: 'Vibrato, pulse-width movement, a slowly breathing filter.',
      },
      {
        area: 'md',
        title: 'Mod',
        controls: ['3 slots', 'Source', 'Destination', 'Amount'],
        what: 'Three spare routings from any source to one of eleven destinations.',
        why: 'For moves the other menus do not offer, such as the Modwheel opening the filter.',
        when: 'Once the basic sound works and you want it to respond or evolve.',
      },
      {
        area: 'gl',
        title: 'Global',
        controls: ['Mode', 'Voices', 'Legato, Glide', 'Drift', 'Transpose', 'Vel > Vol', 'Volume'],
        what: 'How notes are played, and the output level.',
        why: 'Mono for basses and leads, Stereo or Unison for width, Drift for analogue wander.',
        when: 'Last: choose the voice mode, then set the Volume.',
      },
    ],
    note: 'Drawn from the Live 12 manual, not from the device, so the positions are approximate.',
  },
  {
    synth: 'Analog',
    checked: 'device',
    cols: '1fr 1.4fr 2fr 1.9fr 0.9fr 1.1fr',
    areas: ['o1 o1 f1 a1 lf gl', 'no di di di lf gl', 'o2 o2 f2 a2 lf gl'],
    sections: [
      {
        area: 'o1',
        title: 'Osc1',
        controls: ['On switch, level', 'F1/F2', 'Shape', 'Octave', 'Semi', 'Detune'],
        what: 'The first oscillator: the raw tone.',
        why: 'Shape picks the wave; Octave, Semi and Detune tune it; F1/F2 chooses which filter it feeds.',
        when: 'First, on every patch.',
      },
      {
        area: 'no',
        title: 'Noise',
        controls: ['On switch, level', 'F1/F2', 'Color'],
        what: 'White noise, with Color to make it darker or brighter.',
        why: 'Adds air, breath or grit to the oscillators.',
        when: 'Pads, snares and breathy leads. Leave it off otherwise.',
      },
      {
        area: 'o2',
        title: 'Osc2',
        controls: ['On switch, level', 'F1/F2', 'Shape', 'Octave', 'Semi', 'Detune'],
        what: 'The second oscillator, with the same controls as Osc1.',
        why: 'Detune it against Osc1 for width, or tune it an octave or a fifth away for a bigger tone.',
        when: 'Whenever one oscillator sounds thin.',
      },
      {
        area: 'f1',
        title: 'Fil1',
        controls: ['On switch', 'Type, such as LP24', 'Freq', 'Reso', 'To F2'],
        what: 'The first filter.',
        why: 'Turn Freq down to darken the sound; raise Reso for a nasal peak at the cutoff; To F2 sends its output on into Fil2.',
        when: 'The sound is too bright or needs movement.',
      },
      {
        area: 'f2',
        title: 'Fil2',
        controls: ['On switch', 'Type, such as LP12', 'Freq', 'Reso', 'Follow'],
        what: 'The second filter.',
        why: 'A different filter for the second oscillator, or a second stage after Fil1. Follow ties its cutoff to Fil1’s.',
        when: 'Layered sounds and stranger filtering. Leave it off for simple patches.',
      },
      {
        area: 'a1',
        title: 'Amp1',
        controls: ['On switch', 'Pan', 'Level'],
        what: 'The volume and pan of everything that came through Fil1.',
        why: 'Level balances the two paths; Pan places this one left or right.',
        when: 'After the tone is right, or to pan two layers apart.',
      },
      {
        area: 'a2',
        title: 'Amp2',
        controls: ['On switch', 'Pan', 'Level'],
        what: 'The volume and pan of everything that came through Fil2.',
        why: 'The same as Amp1, for the second path.',
        when: 'Only when Fil2 is in use.',
      },
      {
        area: 'di',
        title: 'The display',
        where: 'Changes with the section you click',
        controls: [
          'Slope LIN / EXP',
          'Legato, Free',
          'Attack, Decay, Sustain, S.Time, Release',
          'Loop',
          'Att<Vel, Env<Vel',
          'Drive',
          'Freq Mod and Res Mod: LFO1, Key, Env',
        ],
        what: 'The envelope and the modulation sliders of whichever section you clicked.',
        why: 'The envelope times, Drive, and the filter envelope amount (Env under Freq Mod) all live here.',
        when: 'Click Fil1 to shape the "wow" of a note; click Amp1 to shape how its volume starts and fades.',
      },
      {
        area: 'lf',
        title: 'LFO1 and LFO2',
        controls: ['On switch', 'Hz or synced', 'Rate'],
        what: 'Two slow oscillators for movement.',
        why: 'Rate sets the speed here. How much each one moves something is set with the LFO slider in that section’s display.',
        when: 'Vibrato, moving pulse width, a wobbling filter.',
      },
      {
        area: 'gl',
        title: 'Global',
        controls: ['Volume', 'Vib, Rate', 'Uni, Detune', 'Gli, Time', 'Legato'],
        what: 'Controls for the whole synth.',
        why: 'Uni thickens the sound, Gli slides between notes, Vib adds vibrato and Volume sets the output.',
        when: 'Last: thicken a pad, make a lead glide, fix the level.',
      },
    ],
    note: 'Checked against Analog in Live 12. The display is showing Fil1 in this map; it changes with the section you click.',
  },
  {
    synth: 'Operator',
    checked: 'manual',
    cols: '2fr 3fr 1.6fr',
    areas: ['os di lf', 'os di fi', 'os di pi', 'os di gl'],
    sections: [
      {
        area: 'os',
        title: 'Oscillators A to D',
        where: 'Four rows, one per oscillator',
        controls: ['On', 'Coarse', 'Fine', 'Fixed', 'Level'],
        rows: ['A', 'B', 'C', 'D'],
        what: 'The four oscillators. Each is heard, or bends another, depending on the algorithm.',
        why: 'Coarse and Fine set the pitch ratio; Level is volume on a carrier and brightness on a modulator.',
        when: 'All the time. Most of an FM sound is these four rows.',
      },
      {
        area: 'di',
        title: 'The display',
        where: 'Changes with the section you click',
        controls: [
          'Envelope of that section',
          'Oscillator: Wave, Feedback, Phase, R',
          'Global: the 11 algorithms',
          'Routing of velocity, key, wheel',
        ],
        what: 'The details of whichever section you clicked.',
        why: 'Each oscillator’s envelope and wave are here, and so is the choice of algorithm.',
        when: 'Click an oscillator to shape it over time. Click Global first, to choose the algorithm.',
      },
      {
        area: 'lf',
        title: 'LFO',
        controls: ['On switch', 'Wave', 'Low, Hi or Sync', 'Rate', 'Amount'],
        what: 'One LFO that can reach the oscillators and the filter.',
        why: 'Vibrato on the carriers, slow changes of tone on the modulators, or a filter wobble.',
        when: 'When a held note sounds too still.',
      },
      {
        area: 'fi',
        title: 'Filter',
        controls: ['On switch', 'Type and circuit', 'Freq', 'Res'],
        what: 'One filter after the oscillators, with a shaper in its display.',
        why: 'Tames a bright FM tone, or turns Operator into a subtractive synth.',
        when: 'FM gets harsh, or you want a classic filter sweep.',
      },
      {
        area: 'pi',
        title: 'Pitch',
        controls: ['Pitch Env', 'Spread', 'Transpose', 'Glide (G), Time'],
        what: 'The pitch envelope, detuned stereo spread, transpose and glide.',
        why: 'A fast pitch drop makes kicks and zaps; Spread widens; Glide slides.',
        when: 'Drums, wide pads, sliding basses and leads.',
      },
      {
        area: 'gl',
        title: 'Global',
        controls: ['Time', 'Tone', 'Volume'],
        what: 'Controls for the whole synth. Clicking it shows the algorithms.',
        why: 'Tone darkens everything; Time stretches every envelope at once; Volume sets the output.',
        when: 'First to pick the algorithm, last to set Tone and Volume.',
      },
    ],
    note: 'Drawn from the Live 12 manual, not from the device, so the positions are approximate.',
  },
  {
    synth: 'Wavetable',
    checked: 'device',
    cols: '1.15fr 2.8fr 2.2fr 2.8fr 1.25fr',
    areas: ['su os fi mo gl'],
    sections: [
      {
        area: 'su',
        title: 'Sub',
        controls: ['Sub switch', 'Gain', 'Tone', 'Octave: 0, −1, −2', 'Transpose (whole synth)'],
        what: 'A simple oscillator under the other two.',
        why: 'Gives a steady low end while the wavetables move. Tone at 0% is a pure sine.',
        when: 'Basses, and any sound that feels thin at the bottom.',
      },
      {
        area: 'os',
        title: 'Osc 1 and Osc 2',
        where: 'Two tabs',
        controls: [
          'Category and table, such as Basics, Basic Shapes',
          'Position',
          'Effect mode, such as Modern: Warp, Fold',
          'Semi, Det',
          'Gain, pan',
        ],
        what: 'The two wavetable oscillators. Each tab shows one.',
        why: 'The table sets the family of tones; the position picks one; the effect bends it further.',
        when: 'First. Pick a table, then decide what will move the position.',
      },
      {
        area: 'fi',
        title: 'Filters',
        controls: [
          'On switch for each',
          'Type',
          'Slope: 12 or 24',
          'Circuit, such as Clean',
          'Frequency',
          'Res',
          'Routing, such as Serial',
        ],
        what: 'Two filters and the way the oscillators are routed into them.',
        why: 'Turn Frequency down to darken; raise Res for a peak; choose Split to filter each oscillator its own way.',
        when: 'The table is too bright, or you want a filter pluck or sweep.',
      },
      {
        area: 'mo',
        title: 'Modulation',
        where: 'Tabs: Mod Sources, Matrix, MIDI, MPE',
        controls: [
          'Mod Sources: Amp, Env 2, Env 3, LFO 1, LFO 2',
          'Time and Slope views',
          'A, D, S, R',
          'Matrix and MIDI: the routing grid',
        ],
        what: 'The envelopes and LFOs, and the grid that says what they move.',
        why: 'Amp shapes the volume. Everything else does nothing until you give it an amount in the Matrix.',
        when: 'As soon as you want the position, the filter or anything else to move.',
      },
      {
        area: 'gl',
        title: 'Global',
        controls: ['Volume', 'Poly or Mono, voices', 'Glide', 'Unison mode', 'Voices', 'Amount'],
        what: 'Voices, glide, unison and the output level.',
        why: 'Unison makes it wide and thick; Mono with Glide makes lines slide.',
        when: 'Last: widen a pad or lead, make a bass mono, set the Volume.',
      },
    ],
    note: 'Checked against Wavetable in Live 12.',
  },
  {
    synth: 'Meld',
    checked: 'device',
    cols: '2.6fr 4fr 1.5fr 1.1fr 1.3fr',
    areas: ['ea ce fl mx gl', 'eb ce fl mx gl'],
    sections: [
      {
        area: 'ea',
        title: 'Engine A',
        controls: [
          'Oscillator type, such as Basic Shapes',
          'oct, st, ct',
          'Two macro knobs, here Shape and Tone',
        ],
        what: 'The first oscillator: a type from the list, and two knobs that steer it.',
        why: 'The type decides the kind of sound; the two knobs are the fastest way to change it.',
        when: 'First. Get engine A sounding right before turning B on.',
      },
      {
        area: 'eb',
        title: 'Engine B',
        controls: ['Oscillator type', 'oct, st, ct', 'Two macro knobs'],
        what: 'The second oscillator, with the same controls.',
        why: 'A second, different layer: an octave below, a noise, a texture.',
        when: 'When A is finished and wants weight, air or character.',
      },
      {
        area: 'ce',
        title: 'The centre',
        where: 'Tabs: A, B, Settings · Envelopes, LFOs, Matrix, MIDI, MPE',
        controls: [
          'Envelopes: Amp and Modulation, each A, D, S, R',
          'A Slope, D Slope, R Slope',
          'Initial, Peak, Final',
          'Loop mode',
          'LFOs, Matrix, MIDI, MPE',
        ],
        what: 'The envelopes, LFOs and modulation of the engine chosen with the A and B tabs.',
        why: 'Amp shapes that engine’s volume. The Matrix is where envelopes and LFOs are pointed at knobs.',
        when: 'After the tone: shape the volume, then add movement in the Matrix.',
      },
      {
        area: 'fl',
        title: 'Filters A and B',
        controls: ['Type, such as SVF 12dB', 'Frequency', 'Q', 'A second knob, here L-B-H-N'],
        what: 'One filter for each engine.',
        why: 'Turn the frequency down to darken; raise Q for a peak; the second knob changes with the type.',
        when: 'An engine is too bright, or you want one of the stranger filters as an effect.',
      },
      {
        area: 'mx',
        title: 'Mix',
        controls: ['Pan', 'Tone', 'Level', 'Limit'],
        what: 'Pan, a simple tone control and a level for each engine.',
        why: 'This is where the two engines are balanced against each other.',
        when: 'Whenever both engines are on.',
      },
      {
        area: 'gl',
        title: 'Global',
        controls: ['Poly or Mono, voices', 'Spread', 'Stack', 'Drive', 'Volume'],
        what: 'Voices, stacking, drive and the output level.',
        why: 'Stack thickens every note; Drive adds saturation; Volume sets the output.',
        when: 'Last, once the two engines are balanced.',
      },
    ],
    note: 'Checked against Meld in Live 12. The centre is showing the Envelopes tab in this map.',
  },
  {
    synth: 'Collision',
    checked: 'manual',
    cols: '1.3fr 2.4fr 1fr 1.1fr 1fr',
    areas: ['ma re lf mi gl', 'no re lf mi gl'],
    sections: [
      {
        area: 'ma',
        title: 'Mallet',
        controls: ['On switch', 'Volume', 'Stiffness', 'Noise', 'Color'],
        what: 'The hit that starts the sound.',
        why: 'Stiffness is the hardness of the mallet: soft is round, stiff is bright and clicky.',
        when: 'For anything struck: mallets, bells, plucks, drums.',
      },
      {
        area: 'no',
        title: 'Noise',
        controls: ['On switch', 'Volume', 'Filter type, Freq, Res', 'A, D, S, R', 'Env Amt'],
        what: 'A second exciter: filtered noise with its own envelope.',
        why: 'A short burst adds a scrape to the hit; a long one keeps the resonators ringing.',
        when: 'Bowed, blown or sustained sounds, and extra attack on drums.',
      },
      {
        area: 're',
        title: 'Resonator 1 and 2',
        where: 'Two tabs',
        controls: [
          'Type, Quality',
          'Decay, Material',
          'Tune, Fine, Pitch Env',
          'Brightness, Inharm',
          'Hit, Pos. L, Pos. R',
          'Gain, Pan, Bleed',
        ],
        what: 'The objects that ring. This is most of the sound.',
        why: 'Type is the object, Decay how long it rings, Material what it is made of.',
        when: 'First. Choose the type before anything else.',
      },
      {
        area: 'lf',
        title: 'LFO',
        where: 'A tab',
        controls: ['LFO 1 and LFO 2', 'Wave, Rate, Amount', '2 destinations each'],
        what: 'Two LFOs, each with two destinations.',
        why: 'Slow movement on pitch, the noise filter or the resonators.',
        when: 'Held or textured sounds that feel too still.',
      },
      {
        area: 'mi',
        title: 'MIDI/MPE',
        where: 'A tab',
        controls: ['Pitch bend', 'Mod wheel', 'Pressure, slide', '2 destinations each'],
        what: 'What your keyboard’s wheels and pressure do.',
        why: 'Lets you play the brightness or pitch by hand.',
        when: 'When you want to perform the sound, not just trigger it.',
      },
      {
        area: 'gl',
        title: 'Global',
        controls: ['Voices', 'Retrig.', 'Structure: 1 > 2 or 1 + 2', 'Volume'],
        what: 'Polyphony, how the two resonators are joined, and the output level.',
        why: 'Structure decides whether one resonator feeds the other or both ring side by side.',
        when: 'When you turn on the second resonator, and to tame the level.',
      },
    ],
    note: 'Drawn from the Live 12 manual, not from the device, so the positions are approximate. The three tabs share one space.',
  },
  {
    synth: 'Tension',
    checked: 'manual',
    cols: '1.3fr 1.2fr 1.4fr 1.3fr',
    areas: ['ex st da pb', 'fi fi gl gl'],
    sections: [
      {
        area: 'ex',
        title: 'Exciter',
        where: 'String tab',
        controls: [
          'Type',
          'Force, Friction',
          'or Mass, Stiffness',
          'or Protrusion, Stiffness',
          'Velocity, Position, Damping',
        ],
        what: 'What sets the string moving: a bow, a hammer or a plectrum.',
        why: 'It decides whether the note is bowed, struck or plucked, and how hard.',
        when: 'First. It changes the instrument more than anything else.',
      },
      {
        area: 'st',
        title: 'String and Vibrato',
        where: 'String tab',
        controls: ['Decay, Ratio', 'Inharm, Damping', 'Vibrato: Delay, Attack, Rate, Amount'],
        what: 'The string itself, and a vibrato for its pitch.',
        why: 'Decay is how long it rings; Damping how fast it loses its highs.',
        when: 'To make notes longer, shorter, duller or brighter.',
      },
      {
        area: 'da',
        title: 'Damper and Termination',
        where: 'String tab',
        controls: [
          'Damper: Mass, Stiffness, Velocity, Position, Damping, Gated',
          'Termination: Finger Mass, Finger Stiff, Fret Stiff',
        ],
        what: 'The felt that stops the string, and the finger and fret that hold it.',
        why: 'The damper ends notes cleanly; the termination adds the buzz and feel of a fretted string.',
        when: 'Notes ring into each other, or the sound is too perfect.',
      },
      {
        area: 'pb',
        title: 'Pickup and Body',
        where: 'String tab',
        controls: [
          'Pickup: Position',
          'Body: type, size XS to XL',
          'Decay, Low Cut, High Cut',
          'Str/Body, Volume',
        ],
        what: 'Where the string is heard from, and the box it is mounted on.',
        why: 'The pickup works like a guitar’s; the body adds the resonance of an instrument.',
        when: 'The string sounds bare, or you want it more electric or more acoustic.',
      },
      {
        area: 'fi',
        title: 'Filter',
        where: 'Filter/Global tab',
        controls: [
          'Type, Freq, Res',
          'Envelope: Attack, Decay, Sustain, Release',
          'LFO: wave, Rate, Attack, Delay',
        ],
        what: 'A filter between the string and the body, with its own envelope and LFO.',
        why: 'Takes the scrape off a bow, or adds a synth-style sweep to a string.',
        when: 'The model is right but too bright.',
      },
      {
        area: 'gl',
        title: 'Global',
        where: 'Filter/Global tab',
        controls: [
          'Keyboard: Octave, Semi, Detune, Voices',
          'Unison: Voices, Detune, Delay',
          'Portamento: Time, Legato, Prop.',
          'MPE',
        ],
        what: 'Tuning, voices, unison and portamento.',
        why: 'Unison thickens; Portamento slides; Octave moves the whole instrument.',
        when: 'Last, once the string sounds right.',
      },
    ],
    note: 'Drawn from the Live 12 manual, not from the device. It shows which tab each section is on, not exactly where it sits.',
  },
  {
    synth: 'Electric',
    checked: 'manual',
    cols: '1.2fr 1.2fr 1.5fr 1fr',
    areas: ['ha fo dp gl'],
    sections: [
      {
        area: 'ha',
        title: 'Hammer',
        controls: ['Stiffness', 'Force', 'Vel and Key for each', 'Noise: Pitch, Decay, Key'],
        what: 'The hammer that hits the fork.',
        why: 'Stiffness sets how bright the strike is; Force how hard; Vel ties both to your playing.',
        when: 'First: decide how the instrument answers soft and hard notes.',
      },
      {
        area: 'fo',
        title: 'Fork',
        controls: ['Tine: Color, Decay, Key', 'Tone: Decay', 'Release'],
        what: 'The metal fork that rings: the tine and the tone bar.',
        why: 'The tine is the bell-like top of the note; the tone bar is its body.',
        when: 'To move between bell-like and warm, and to set how long notes last.',
      },
      {
        area: 'dp',
        title: 'Damper/Pickup',
        controls: [
          'Pickup: Symmetry, Distance',
          'R or W',
          'Input, Output',
          'Damper: Tone, Level, Att/Rel',
        ],
        what: 'The pickup that hears the fork, and the damper that stops it.',
        why: 'Distance and Input set how much the pickup distorts. This is the main tone control.',
        when: 'To go from clean to barking, and to change the character with R and W.',
      },
      {
        area: 'gl',
        title: 'Global',
        controls: ['Volume', 'Voices', 'Semi, Detune', 'Stretch', 'Pitch Bend, Note PB'],
        what: 'Level, polyphony and tuning.',
        why: 'More Voices lets long notes overlap; Stretch tunes it like a real piano.',
        when: 'Last, or when notes cut each other off.',
      },
    ],
    note: 'Drawn from the Live 12 manual, not from the device. Hammer, Fork and Damper/Pickup share one space; an icon for each switches between them.',
  },
];

const BY_SYNTH = new Map(DEVICE_MAPS.map((m) => [m.synth, m]));

export function deviceMap(synth: string): DeviceMap {
  const m = BY_SYNTH.get(synth);
  if (!m) throw new Error(`No device map for ${synth}`);
  return m;
}
