/**
 * @file src/content/arrange.ts
 * @author Asifur Rahman
 * @description Copy and data for the Arrange page, ported word for word from
 * reference/prototype/Arrange.dc.html.
 */

import type { AutomationTarget } from '@/audio/automationDemo';
import type { TensionKind } from '@/audio/tensionDemo';
import {
  COMBINED,
  COMBINED_BARS,
  PHRASE_SIZES,
  phraseFills,
  phraseMelody,
  phraseParts,
  sharedBars,
  type PhraseSize,
  type Span,
} from '@/theory/phrase';
import {
  describeEnds,
  dipAndReturn,
  earlyRush,
  fall,
  gate,
  holdThenDrop,
  lateRush,
  ramp,
  randomSteps,
  riseAndFall,
  sCurve,
  sawtooth,
  shapePath,
  snapBack,
  spike,
  steps,
  stutter,
  wobble,
  type ShapeFn,
} from '@/theory/automation';

/** Where a tip comes from: the owner's notes, or added for the site. */
export type Source = 'notes' | 'added';

export interface Card {
  source: Source;
  title: string;
  body: string;
}

export interface Step {
  /** Bold lead-in. */
  lead: string;
  body: string;
}

export interface Lesson {
  kicker: string;
  title: string;
  /** Highlighted key line under the title. */
  highlight: string;
  steps: readonly Step[];
}

export const SOURCE_LABEL: Record<Source, string> = { notes: 'NOTES', added: 'ADDED' };

/* ------------------------------------------------------------------ */
/* From an 8-bar loop to a full track                                  */
/* ------------------------------------------------------------------ */

export const LOOP_TO_TRACK = {
  tag: 'Arrange',
  title: 'From an 8-bar loop to a full track',
  intro:
    'A common club layout. Each lane shows when a layer is in, and the energy lane shows why the drop lands.',
} as const;

export interface TimelineSection {
  label: string;
  /** Columns it covers (each column is one block of the timeline). */
  span: number;
  /** Drops are drawn in amber. */
  drop?: boolean;
  /** A shorter label for phones, where each block is narrow. */
  short?: string;
}

export interface TimelineLane {
  name: string;
  color: string;
  /** One flag per column: is the layer playing? */
  on: readonly boolean[];
}

const lane = (name: string, color: string, bits: readonly (0 | 1)[]): TimelineLane => ({
  name,
  color,
  on: bits.map((b) => b === 1),
});

export const TIMELINE = {
  ariaLabel:
    'Arrangement chart: intro, build, drop, breakdown, build, second drop, outro. Kick and hats run through most sections, bass enters at the drops, everything except chords and vocal drops out in the breakdown.',
  columns: 9,
  sections: [
    { label: 'Intro', span: 1 },
    { label: 'Build', span: 1 },
    { label: 'Drop', span: 2, drop: true },
    { label: 'Breakdown', short: 'Break', span: 1 },
    { label: 'Build', span: 1 },
    { label: 'Drop 2', span: 2, drop: true },
    { label: 'Outro', span: 1 },
  ] satisfies readonly TimelineSection[],
  lanes: [
    lane('Kick', '#FFB32C', [1, 1, 1, 1, 0, 0, 1, 1, 1]),
    lane('Hats / perc', '#7CC4F5', [0, 1, 1, 1, 0, 1, 1, 1, 1]),
    lane('Bass', '#FF8A4C', [0, 0, 1, 1, 0, 0, 1, 1, 0]),
    lane('Chords', '#F2E55C', [0, 1, 1, 1, 1, 1, 1, 1, 0]),
    lane('Lead', '#F598B4', [0, 0, 0, 1, 0, 0, 1, 1, 0]),
    lane('Vocal / FX', '#B79CF5', [0, 1, 0, 0, 1, 1, 0, 1, 0]),
  ] satisfies readonly TimelineLane[],
  /** Energy per column, 0–100. */
  energy: [20, 40, 80, 88, 28, 52, 92, 100, 24],
} as const;

export const TECHNIQUES_TITLE = 'Techniques';

export const TECHNIQUES: readonly Card[] = [
  {
    source: 'notes',
    title: 'Phrasing: change one thing every 8 bars',
    body: 'A phrase is a musical idea that unfolds over 8 or 16 bars. Make a small change every 8 bars, such as adding percussion, introducing a synth or a short drum fill, and bring instruments in or take them out at phrase boundaries. It keeps repetitive music interesting.',
  },
  {
    source: 'notes',
    title: 'Mark every section change',
    body: 'Add a fill, or mute everything except the chords in the last bar before the next section.',
  },
  {
    source: 'notes',
    title: 'Strip the breakdown, then rebuild',
    body: 'Take it down to chords only and bring the layers back one at a time.',
  },
  {
    source: 'notes',
    title: 'Sweep a filter into the drop',
    body: 'Group the drums with Cmd G, add Auto Filter and automate the low-pass opening up over the build.',
  },
  {
    source: 'notes',
    title: 'Make the second chorus longer',
    body: 'Twice as long as the first gives the track somewhere to go.',
  },
  {
    source: 'notes',
    title: 'Start with less',
    body: 'Open on the melody alone and hold the drums back. Keep space free for the vocal.',
  },
  {
    source: 'notes',
    title: 'Repeat it and it sounds intended',
    body: 'Any creative choice you repeat starts to sound deliberate.',
  },
  {
    source: 'added',
    title: 'Pull the kick before the drop',
    body: 'A beat or a bar with no kick makes its return hit harder.',
  },
  {
    source: 'added',
    title: 'Drums-only intro and outro',
    body: 'Sixteen bars of drums at each end gives a DJ room to mix in and out.',
  },
];

export const SIX_MOVES: Lesson = {
  kicker: 'LESSON · NOTES',
  title: 'Turn your loop into a track in six moves',
  highlight: 'You can build the whole song from the layers already in your loop.',
  steps: [
    {
      lead: 'Consolidate.',
      body: 'Select the chops and press Cmd J so every layer is one clean clip',
    },
    { lead: 'Duplicate.', body: 'Copy the loop along the timeline until it is song length' },
    {
      lead: 'Name the sections.',
      body: 'Right-click the ruler and add locators: Intro, Verse, Chorus, Breakdown, Outro',
    },
    {
      lead: 'Take layers away.',
      body: 'Select a clip and press 0 to deactivate it in the sections that should feel smaller',
    },
    { lead: 'Mark the changes.', body: 'Mute the last bar or add a fill before each new section' },
    {
      lead: 'Automate.',
      body: 'Press A, then draw a filter sweep into the drop and a fade on the main track',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Breakdown, build-up and drop                                        */
/* ------------------------------------------------------------------ */

export const BUILD_SECTION = {
  tag: 'Sections',
  title: 'How to build a breakdown, a build-up and a drop',
  intro:
    'Three recipes, with the moves in order. The chart shows what changes across a four-bar build.',
} as const;

export const BUILD_DEMO = {
  title: 'Build and drop',
  meta: '4 BARS + DROP · 124 BPM',
  text: 'Each lane is one thing changing over the build. Press play to hear them together.',
  play: 'Hear a build and drop',
  stop: 'Stop',
  ariaLabel:
    'Four bars of build-up followed by the drop. Filter and riser climb, the snare roll doubles in speed each bar, the kick drops out for the last bar, then everything returns.',
  columns: ['Bar 1', 'Bar 2', 'Bar 3', 'Bar 4', 'Drop'],
} as const;

/** The automation lanes drawn in the build chart. Paths use a 500 × 26 viewBox; x = 400 is the drop. */
export const BUILD_CURVES: readonly { name: string; color: string; path: string }[] = [
  { name: 'Filter', color: '#7EE0B0', path: 'M0 22 L400 3 L400 3 L500 3' },
  { name: 'Riser', color: '#7CC4F5', path: 'M0 24 Q300 22 400 2 L400 25 L500 25' },
  { name: 'Reverb send', color: '#B79CF5', path: 'M0 22 L300 18 L400 3 L400 24 L500 24' },
];

/** The guide column that holds the three recipes. */
export const RECIPES_TITLE = 'Breakdown, build-up and drop';

export interface Recipe {
  title: string;
  color: string;
  meta: string;
  steps: readonly Step[];
}

export const RECIPES: readonly Recipe[] = [
  {
    title: 'Breakdown',
    color: '#B79CF5',
    meta: 'TAKE ENERGY AWAY',
    steps: [
      {
        lead: 'Remove the kick and bass.',
        body: 'From Notes: strip it down to just the chords.',
      },
      { lead: 'Open up the space.', body: 'Hold the chords long, and turn up the reverb send.' },
      { lead: 'Feature one thing.', body: 'A vocal line or the melody on its own.' },
      {
        lead: 'Play the chords differently.',
        body: 'From Notes: change the rhythm or the harmony here.',
      },
      {
        lead: 'Rebuild in the second half.',
        body: 'Bring layers back one at a time, hats first.',
      },
      { lead: 'Keep it to 8 or 16 bars.', body: 'It should end on a phrase boundary.' },
    ],
  },
  {
    title: 'Build-up',
    color: '#7CC4F5',
    meta: 'WIND THE SPRING',
    steps: [
      {
        lead: 'Start a snare roll.',
        body: 'Quarter notes, then 8ths, 16ths and 32nds, doubling each bar or two.',
      },
      {
        lead: 'Open a filter.',
        body: 'From Notes: Auto Filter on the drum group, cutoff automated upward.',
      },
      { lead: 'Add a riser.', body: 'Noise or a synth note that climbs in pitch and volume.' },
      { lead: 'Raise the sends.', body: 'More reverb and delay as the build goes on.' },
      { lead: 'Empty the last bar.', body: 'Cut the kick and bass so the low end disappears.' },
      {
        lead: 'Leave a gap.',
        body: 'A beat of silence, or one vocal word, right before the drop.',
      },
    ],
  },
  {
    title: 'Drop',
    color: '#FFB32C',
    meta: 'LET IT GO',
    steps: [
      {
        lead: 'Bring everything back on beat 1.',
        body: 'Kick, bass and the main hook together.',
      },
      {
        lead: 'Cut the wash dead.',
        body: 'Riser and reverb stop on the bar line. Dry hits harder.',
      },
      { lead: 'Mark the downbeat.', body: 'A crash or impact on the first beat.' },
      { lead: 'Keep the hook simple.', body: 'The strongest, plainest version of your idea.' },
      { lead: 'Add one new sound.', body: 'Something the listener has not heard yet.' },
      {
        lead: 'Change something after 8 bars.',
        body: 'From Notes: one small change every 8 bars.',
      },
    ],
  },
];

export interface TensionRow {
  technique: string;
  what: string;
  /** How to do it in Live. Added: the owner's notes list the technique and what it does. */
  how: string;
  /** The example that plays this technique on its own. */
  demo: TensionKind;
}

/** From the owner's notes: "What creates tension in electronic music?" */
export const TENSION = {
  kicker: SOURCE_LABEL.notes,
  title: 'What creates tension',
  head: ['TECHNIQUE', 'WHAT IT DOES', 'HOW TO DO IT IN LIVE · ADDED'] as const,
  hear: 'Hear it',
  stop: 'Stop',
  hint: 'Each example is four bars with only that technique at work, then one bar of drop.',
} as const;

export const TENSION_ROWS: readonly TensionRow[] = [
  {
    technique: 'Riser',
    what: 'Creates a sense of upward movement',
    how: 'A noise or synth sound that climbs in pitch and gets louder over 4 or 8 bars. Use a riser sample, or hold one note and automate its pitch, a filter and the volume upward. Cut it just before the drop.',
    demo: 'riser',
  },
  {
    technique: 'Filter automation',
    what: 'Gradually makes sounds brighter or darker',
    how: 'Put Auto Filter on the chords or the drum group, set to low-pass. Press A and draw the Frequency rising across the build, so the sound opens up.',
    demo: 'filter',
  },
  {
    technique: 'Drum rolls',
    what: 'Increase rhythmic intensity',
    how: 'The same hit repeated, doubling in speed each bar: 1/4, 1/8, 1/16, then 1/32. The snare roll example above draws it.',
    demo: 'roll',
  },
  {
    technique: 'Repeating melody',
    what: 'Builds anticipation through repetition',
    how: 'Loop a short phrase without changing it. As the drop gets close, shorten the loop to half the phrase, then a quarter, so it repeats faster.',
    demo: 'repeat',
  },
  {
    technique: 'Removing bass/kick',
    what: 'Creates space before the groove returns',
    how: 'Mute or delete the kick and bass for the last bar before the drop. The low end coming back is what makes the drop hit.',
    demo: 'remove',
  },
  {
    technique: 'Brief silence',
    what: 'Makes the following impact feel stronger',
    how: 'Cut everything for the last beat, or half a beat, before the drop: delete that part of the clips, or automate the Main volume down and back.',
    demo: 'silence',
  },
];

export const ELASTIC = {
  title: 'That elastic feel',
  intro:
    'Tension stretching and then snapping back, like a rubber band. I have read your “elastic effect” as that. These are four ways to get it.',
  cards: [
    {
      source: 'added',
      title: 'Pitch that stretches',
      body: 'Automate a synth or vocal chop to climb an octave across the build, then snap it back down on the drop.',
    },
    {
      source: 'notes',
      title: 'The sidechain pump',
      body: 'Compressor on the bass or chords, sidechained to the kick. The sound ducks on every kick and springs back.',
    },
    {
      source: 'added',
      title: 'A filter with resonance',
      body: 'Raise the resonance and sweep the cutoff. The peak makes the sweep sound rubbery.',
    },
    {
      source: 'added',
      title: 'Stretched audio',
      body: 'Warp a vocal or loop to half speed, or use a tape stop, so the sound drags before it lets go.',
    },
  ] satisfies readonly Card[],
} as const;

export const TRANSITIONS_TITLE = 'Transition effects';

export const TRANSITION_HEAD = ['EFFECT', 'WHAT IT IS', 'WHERE IT GOES'] as const;

export const TRANSITIONS: readonly { effect: string; what: string; where: string }[] = [
  {
    effect: 'Riser',
    what: 'A sound that climbs in pitch and volume, often filtered noise.',
    where: 'Through the whole build, cut on the drop.',
  },
  {
    effect: 'Snare roll',
    what: 'Snare hits that double in speed.',
    where: 'The last 4 or 8 bars of a build.',
  },
  {
    effect: 'Filter sweep',
    what: 'A low-pass or high-pass filter opening or closing.',
    where: 'Opening into a drop, closing into a breakdown.',
  },
  {
    effect: 'Impact',
    what: 'One big hit with a long tail.',
    where: 'Beat 1 of the drop or a new section.',
  },
  {
    effect: 'Downlifter',
    what: 'The opposite of a riser: falls in pitch and volume.',
    where: 'Right after a drop starts, or into a breakdown.',
  },
  {
    effect: 'Reverse cymbal',
    what: 'A cymbal or reverb tail played backwards so it swells.',
    where: 'The last beat or bar before a change.',
  },
  {
    effect: 'Delay throw',
    what: 'A burst of delay on one word or hit.',
    where: 'The end of a phrase, to fill the gap.',
  },
  {
    effect: 'Tape stop',
    what: 'The pitch and speed drop to a halt.',
    where: 'The last beat before a drop, for a sudden stop.',
  },
  {
    effect: 'Silence',
    what: 'Everything out for a beat or a bar.',
    where: 'Right before the drop. The cheapest and strongest effect.',
  },
];

/* ------------------------------------------------------------------ */
/* Automation                                                          */
/* ------------------------------------------------------------------ */

export const AUTOMATION_SECTION = {
  tag: 'Automation',
  title: 'Automation: make things move',
  intro: 'Every build, fade and sweep on this page is one control changing over time.',
} as const;

export const DRAW_AUTOMATION: Lesson = {
  kicker: 'NOTES',
  title: 'Draw automation in Live',
  highlight: 'Automation is a change in a control over time that you set up in advance.',
  steps: [
    { lead: 'Press A', body: 'to open automation view.' },
    { lead: 'Pick the device', body: 'from the first drop-down on the track.' },
    {
      lead: 'Pick the parameter',
      body: 'from the second drop-down, such as the filter frequency.',
    },
    {
      lead: 'Click a start point and an end point',
      body: 'on the line, then drag one of them.',
    },
    { lead: 'For a fade-out,', body: 'do the same on the main track with track volume.' },
  ],
};

export const SHAPES_TITLE = 'Shapes and what they are for';

export const SHAPES_INTRO =
  'Each drawing is two bars, left to right. Press Hear it and the shape moves one control on a held chord, with a kick on every beat so you can hear where the move lands.';

/** What the "Hear it" buttons let the shape drive. */
export const SHAPE_TARGETS: readonly { id: AutomationTarget; label: string; hint: string }[] = [
  { id: 'filter', label: 'Filter cutoff', hint: 'High on the drawing is bright, low is dull.' },
  { id: 'volume', label: 'Volume', hint: 'High on the drawing is loud, the bottom is silent.' },
];

export const SHAPE_TARGET_LABEL = 'The shape moves';

export const HEAR_SHAPE = { play: 'Hear it', stop: 'Stop' } as const;

export interface AutomationShape {
  name: string;
  body: string;
  /** Level (0–1) at each point in time (0–1). The drawing and the sound both come from this. */
  fn: ShapeFn;
  /** SVG path in a 200 × 60 viewBox, drawn from `fn`. */
  path: string;
  /** What the drawing shows, for screen readers. */
  ariaLabel: string;
}

export interface ShapeGroup {
  title: string;
  /** One line on when to reach for this group. */
  hint: string;
  color: string;
  shapes: readonly AutomationShape[];
}

/** `look` says what the line does; where it starts and ends is read from the shape itself. */
const shape = (name: string, fn: ShapeFn, look: string, body: string): AutomationShape => ({
  name,
  body,
  fn,
  path: shapePath(fn),
  ariaLabel: `${name}: ${look} ${describeEnds(fn)}`,
});

export const SHAPE_GROUPS: readonly ShapeGroup[] = [
  {
    title: 'Builds',
    hint: 'Shapes that end higher than they start.',
    color: '#7EE0B0',
    shapes: [
      shape(
        'Ramp',
        ramp,
        'a straight line rising from low to high.',
        'A steady rise. Filter opening across a build.',
      ),
      shape(
        'Late rush',
        lateRush,
        'a curve that stays low, then climbs steeply at the end.',
        'Slow, then fast at the end. Risers and reverb sends.',
      ),
      shape(
        'Early rush',
        earlyRush,
        'a curve that climbs steeply at first, then levels off.',
        'Fast, then slow. Bringing a part in quickly and letting it settle.',
      ),
      shape(
        'S-curve',
        sCurve,
        'a curve that starts slowly, climbs fastest in the middle and eases into the top.',
        'Eases in and out. A crossfade or a filter move that should not be noticed.',
      ),
      shape(
        'Steps',
        steps,
        'four flat steps, each one higher than the last.',
        'Jumps at each bar. Bringing layers up section by section.',
      ),
    ],
  },
  {
    title: 'Releases and throws',
    hint: 'Shapes that let go, cut out or jump for a moment.',
    color: '#FFB32C',
    shapes: [
      shape(
        'Snap back',
        snapBack,
        'a line rises to the top, then falls straight to zero and stays there.',
        'Rise, then drop to zero on the bar line. The elastic move.',
      ),
      shape(
        'Fall',
        fall,
        'a straight line falling from high to low.',
        'A steady drop. Closing a filter into a breakdown, or a fade-out.',
      ),
      shape(
        'Hold then drop',
        holdThenDrop,
        'a flat line at the top that cuts straight to zero near the end.',
        'Full, then gone. Cutting the low end or a reverb just before the drop.',
      ),
      shape(
        'Dip and return',
        dipAndReturn,
        'a flat line at the top that dips to zero and comes back up.',
        'Down and back up. Ducking a sound to make room, then letting it return.',
      ),
      shape(
        'Rise and fall',
        riseAndFall,
        'a line rises to a peak in the middle, then falls back at the same rate.',
        'Up to a peak and back. A swell on a pad or a send in the middle of a phrase.',
      ),
      shape(
        'Spike',
        spike,
        'a flat line at zero that jumps to the top for one beat, then goes straight back.',
        'Up for one beat only. A delay or reverb throw on one word or hit.',
      ),
    ],
  },
  {
    title: 'Rhythmic',
    hint: 'Shapes that repeat in time with the beat.',
    color: '#7CC4F5',
    shapes: [
      shape(
        'Wobble',
        wobble,
        'a wave that moves up and down at a steady rate.',
        'Up and down in time. Filter movement on a bass or pad.',
      ),
      shape(
        'Sawtooth',
        sawtooth,
        'a ramp that climbs and resets on every beat, eight times.',
        'A ramp on every beat. A pumping volume, or a filter that opens on each beat.',
      ),
      shape(
        'Gate',
        gate,
        'a square wave, fully on for an 8th note and fully off for the next.',
        'On and off in 8th notes. Chopping a pad or a vocal into a rhythm.',
      ),
      shape(
        'Stutter',
        stutter,
        'on and off chops that get faster: quarter notes, then 8ths, then 16ths.',
        'Chops that double in speed. The last bar or two before a drop.',
      ),
      shape(
        'Random steps',
        randomSteps,
        'flat steps that jump to an unrelated level on every 8th note.',
        'A new level on every 8th note. Filter or pan movement that never repeats.',
      ),
    ],
  },
];

/** Every shape, in page order. */
export const SHAPES: readonly AutomationShape[] = SHAPE_GROUPS.flatMap((g) => g.shapes);

export const WHAT_TO_AUTOMATE_TITLE = 'What to automate';

export const WHAT_TO_AUTOMATE: readonly Card[] = [
  {
    source: 'notes',
    title: 'Filter cutoff',
    body: 'Group the drums with Cmd G, add Auto Filter and open the low-pass across the build.',
  },
  {
    source: 'notes',
    title: 'Track volume',
    body: 'A start point and an end point on the main track gives you a fade-out.',
  },
  {
    source: 'added',
    title: 'Reverb send',
    body: 'Raise it through a build so the sound washes out, then drop it to zero on the bar line.',
  },
  {
    source: 'added',
    title: 'Delay send',
    body: 'Leave it at zero and push it up for one word or one hit.',
  },
  { source: 'added', title: 'Pitch', body: 'Bend a riser or a vocal chop upward into the drop.' },
  {
    source: 'added',
    title: 'Stereo width',
    body: 'Use Utility to keep a verse narrow and open the width for the drop.',
  },
];

/* Moves: a shape on a target ---------------------------------------- */

export const MOVES_TITLE = 'Moves to try';

export const MOVES_INTRO =
  'Each move is one of the shapes above drawn on one control. Press Hear it on the shape to get the idea first.';

export interface AutomationMove extends Card {
  /** Names from SHAPES. */
  shapes: readonly string[];
  /** The control to automate, in Live's own words. */
  target: string;
}

export const MOVE_LABELS = { shape: 'SHAPE', target: 'ON' } as const;

export const MOVES: readonly AutomationMove[] = [
  {
    source: 'added',
    title: 'Filter sweep into the drop',
    shapes: ['Late rush'],
    target: 'Auto Filter · Frequency',
    body: 'Keep the low-pass nearly closed for most of the build and open it in the last bar. Put a breakpoint on the drop that sets it fully open, so the drop is not filtered.',
  },
  {
    source: 'added',
    title: 'Throw on the last word',
    shapes: ['Spike'],
    target: 'Send to a Delay or Reverb return',
    body: 'Leave the send at zero, push it up for the last word of the line and pull it straight back. Only that word echoes into the gap.',
  },
  {
    source: 'added',
    title: 'Duck before the drop',
    shapes: ['Hold then drop', 'Dip and return'],
    target: 'Utility · Gain',
    body: 'Pull the music down for the last beat so the drop sounds bigger by contrast. Automate Gain on a Utility at the end of the chain and the track fader stays free for mixing.',
  },
  {
    source: 'added',
    title: 'Widen a pad across the build',
    shapes: ['Ramp'],
    target: 'Utility · Width',
    body: 'Start the pad narrow and bring Width up to 100% by the drop. The build seems to grow without getting louder.',
  },
  {
    source: 'added',
    title: 'Pitch riser',
    shapes: ['Late rush', 'Snap back'],
    target: 'Pitch of one held note',
    body: 'Hold one long note and draw its pitch up an octave across the build: pitch bend in the MIDI clip, or the transpose of an audio clip. Snap it back on the drop.',
  },
  {
    source: 'added',
    title: 'Automate the send, not the Dry/Wet',
    shapes: ['Ramp', 'Snap back'],
    target: 'Send to a return track',
    body: 'Put Reverb on a return track at 100% wet and automate the send to it. The dry sound keeps its level, and the tail keeps ringing after you pull the send back down.',
  },
  {
    source: 'added',
    title: 'Pump without a compressor',
    shapes: ['Sawtooth'],
    target: 'Utility · Gain',
    body: 'Draw one ramp per beat, low on the kick and rising until the next one. It sounds like a sidechain pump, and you choose the exact shape.',
  },
  {
    source: 'added',
    title: 'Chop a pad into a rhythm',
    shapes: ['Gate', 'Stutter'],
    target: 'Utility · Gain',
    body: 'Press B for Draw Mode, set the grid to 1/8 and click every other step down to silence. Narrow the grid to 1/16 for the last bar to speed the chops up.',
  },
];

/* How to do it in Live ---------------------------------------------- */

export const LIVE_TECHNIQUES_TITLE = 'Automation techniques in Live';

export const LIVE_TECHNIQUES_INTRO =
  'The handful of tools that cover nearly everything. Shortcuts are for Mac; on Windows use Ctrl for Cmd and Alt for Option.';

export const LIVE_TECHNIQUES: readonly Card[] = [
  {
    source: 'added',
    title: 'Automation Mode',
    body: 'Press A to show or hide the automation lanes in the Arrangement. While it is on, clicking in a track edits the envelope instead of the clips.',
  },
  {
    source: 'added',
    title: 'Breakpoints',
    body: 'Click the line to add a breakpoint and drag it to move it. Drag a line segment to move both of its ends together.',
  },
  {
    source: 'added',
    title: 'Curve a segment',
    body: 'Hold Option (Alt on Windows) and drag a line segment up or down to bend it. This is how you turn a Ramp into a Late rush or an Early rush.',
  },
  {
    source: 'added',
    title: 'Draw Mode',
    body: 'Press B and drag across the lane to draw flat steps, each as wide as the grid. Narrow the grid for finer steps. Press B again to go back to breakpoints.',
  },
  {
    source: 'added',
    title: 'Record your moves',
    body: 'Turn on Automation Arm in the Control Bar, press Arrangement Record and move a control while the song plays. Live writes what you did into the lane.',
  },
  {
    source: 'added',
    title: 'Clip envelopes and track automation',
    body: 'In the Arrangement, automation sits in lanes on the track. In Session View it lives inside each clip, in the clip’s envelopes, so it loops with the clip.',
  },
  {
    source: 'added',
    title: 'Automation and modulation',
    body: 'A clip envelope can be automation or modulation. Automation sets the control to an exact value. Modulation moves it up and down around wherever the control is set, so you can still turn it by hand.',
  },
  {
    source: 'added',
    title: 'Re-Enable Automation',
    body: 'Move an automated control by hand and Live stops following its envelope. Click Re-Enable Automation in the Control Bar to hand the control back.',
  },
  {
    source: 'added',
    title: 'Lock Envelopes',
    body: 'Automation normally moves with a clip when you move the clip. Turn on Lock Envelopes and it stays at its place in the song instead.',
  },
  {
    source: 'added',
    title: 'Copy a move',
    body: 'In Automation Mode, drag across the lane to select a stretch of time, press Cmd C, click where it should go and press Cmd V.',
  },
  {
    source: 'added',
    title: 'Simplify an envelope',
    body: 'Recorded automation has far too many breakpoints. Select the stretch of time, right-click and choose Simplify Envelope to get a few clean ones.',
  },
  {
    source: 'added',
    title: 'Insert a ready-made shape',
    body: 'Select a stretch of time in the lane and right-click. The menu has ready-made shapes, such as ramps, a sine, a triangle, a saw and a square, that fill the selection.',
  },
];

/* ------------------------------------------------------------------ */
/* Call and response                                                   */
/* ------------------------------------------------------------------ */

export const CALL_RESPONSE = {
  tag: 'Call and response',
  title: 'Call and response',
  intro: 'One part asks, another answers. It keeps a loop interesting without adding more notes.',
  call: { name: 'Call', text: 'Asks the question', color: '#F598B4' },
  response: { name: 'Response', text: 'Answers it', color: '#7CC4F5' },
  cards: [
    {
      source: 'added',
      title: 'Inside one melody',
      body: 'Play a phrase in the first half of the bar and answer it in the second half, ending on a different note.',
    },
    {
      source: 'added',
      title: 'Between two instruments',
      body: 'The lead plays bars 1 and 2. A different sound answers in bars 3 and 4.',
    },
    {
      source: 'added',
      title: 'Vocal and synth',
      body: 'Leave a gap after each vocal line and let a synth stab or chop fill it.',
    },
    {
      source: 'added',
      title: 'Bass and chords',
      body: 'The chord stab hits, the bass answers in the space after it.',
    },
    {
      source: 'added',
      title: 'Drums',
      body: 'Three bars of the same pattern, then a fill in bar 4 that answers them.',
    },
    {
      source: 'added',
      title: 'Across sections',
      body: 'The breakdown states the idea quietly. The drop answers it at full strength.',
    },
  ] satisfies readonly Card[],
  link: { href: '/chords?view=melody', label: 'Try it in the melody sketcher on the Chords page' },
} as const;

/** A coloured block in a lane chart: a span of bars with a short label. */
export interface LaneBlock extends Span {
  text: string;
  color: string;
  /** Outlined, to mark the bars that change. */
  accent?: boolean;
}

export interface Lane {
  name: string;
  color: string;
  blocks: readonly LaneBlock[];
}

const CR_PINK = CALL_RESPONSE.call.color;
const CR_BLUE = CALL_RESPONSE.response.color;
const CR_FILL = '#FF8A4C';

/** "bar 8" or "bars 5 to 6", counting from 1 as Live does. */
export function barRange(span: Span): string {
  return span.bars === 1
    ? `bar ${span.from + 1}`
    : `bars ${span.from + 1} to ${span.from + span.bars}`;
}

/** What a lane chart shows, in words, for screen readers. */
export function describeLanes(bars: number, lanes: readonly Lane[]): string {
  const rows = lanes.map(
    (l) => `${l.name}: ${l.blocks.map((b) => `${barRange(b)}, ${b.text}`).join('; ')}.`,
  );
  return `${bars} bars. ${rows.join(' ')}`;
}

/** The lanes for one phrase size, built from the same phrase the example plays. */
export function phraseLanes(size: PhraseSize): Lane[] {
  const C = CALL_RESPONSE;
  const parts = phraseParts(size);
  const call = parts.find((p) => p.level === 'whole' && p.role === 'call')!;
  const response = parts.find((p) => p.level === 'whole' && p.role === 'response')!;
  if (size === 4) {
    // The four-bar chart, as it has always been.
    return [
      { ...C.call, blocks: [{ ...call, text: C.call.text, color: CR_PINK }] },
      { ...C.response, blocks: [{ ...response, text: C.response.text, color: CR_BLUE }] },
    ];
  }
  const same = sharedBars(phraseMelody(size), call, response);
  const lanes: Lane[] = [
    { ...C.call, blocks: [{ ...call, text: C.call.text, color: CR_PINK }] },
    {
      ...C.response,
      blocks: [
        { from: response.from, bars: same, text: 'Same start', color: CR_BLUE },
        {
          from: response.from + same,
          bars: response.bars - same,
          text: 'New ending',
          color: CR_BLUE,
          accent: true,
        },
      ],
    },
  ];
  const inner = parts.filter((p) => p.level === 'inner');
  if (inner.length) {
    const responses = inner.filter((p) => p.role === 'response');
    lanes.push({
      name: 'Inside',
      color: '#B79CF5',
      blocks: inner.map((p) => ({
        from: p.from,
        bars: p.bars,
        color: p.role === 'call' ? CR_PINK : CR_BLUE,
        text:
          p.role === 'call'
            ? 'Call'
            : p === responses.at(-1)
              ? 'Response, comes home'
              : 'Response, left open',
      })),
    });
  }
  const fills = phraseFills(size);
  lanes.push({
    name: 'Fill or gap',
    color: CR_FILL,
    blocks: fills.map((f, i) => ({
      ...f,
      color: CR_FILL,
      text: i === fills.length - 1 && f.bars > 1 ? 'Bigger fill' : 'Fill',
    })),
  });
  return lanes;
}

export interface PhraseView {
  size: PhraseSize;
  /** Button label. */
  label: string;
  /** How the bars split, e.g. "2 + 2". */
  split: string;
  lanes: readonly Lane[];
  ariaLabel: string;
  /** What changes, in plain words. */
  notes: readonly string[];
}

const PHRASE_NOTES: Record<PhraseSize, readonly string[]> = {
  4: [
    'The response starts like the call: bar 3 repeats bar 1.',
    'Bar 4 is the new ending. The call stops on the second note of the scale, which sounds unfinished. The response lands on the root.',
  ],
  8: [
    'Same idea, twice as long. Bars 5 and 6 repeat bars 1 and 2. Bars 7 and 8 are the new ending.',
    'The end of bar 8 is where a fill or a gap goes. In the example the kick drops out for the last beat.',
  ],
  16: [
    'Bars 9 to 16 answer bars 1 to 8. Bars 9 to 14 repeat bars 1 to 6, and bars 15 and 16 are the new ending.',
    'Each 8 bars is itself a 4-bar call and a 4-bar response. The response in bars 5 to 8 stops on the fifth note of the scale, so the phrase is left open. The one in bars 13 to 16 lands on the root.',
    'A small fill or gap at the end of bar 8, a bigger one over bars 15 and 16. In the example the kick drops out for the last beat of bar 8 and of bar 16.',
  ],
};

export const PHRASE_VIEWS: readonly PhraseView[] = PHRASE_SIZES.map((size) => {
  const lanes = phraseLanes(size);
  return {
    size,
    label: `${size} bars`,
    split: `${size / 2} + ${size / 2}`,
    lanes,
    ariaLabel: describeLanes(size, lanes),
    notes: PHRASE_NOTES[size],
  };
});

export const PHRASES = {
  pick: 'Phrase length',
  hear: 'Hear it',
  stop: 'Stop',
  heard:
    'The call plays on a lead. The response plays an octave lower on a second sound, over a quiet kick.',
  /** Lead-in for the line that names the notes in the page key. */
  key: 'In',
} as const;

/* ------------------------------------------------------------------ */
/* Call and response with every other part                             */
/* ------------------------------------------------------------------ */

const allBars = (pairs: readonly Span[], text: string, color: string): LaneBlock[] =>
  pairs.map((p) => ({ ...p, text, color }));

export const COMBINE_LANES: readonly Lane[] = [
  { name: 'Lead', color: CR_PINK, blocks: allBars(COMBINED.calls, 'Call', CR_PINK) },
  {
    name: 'Answer',
    color: CR_BLUE,
    blocks: COMBINED.answers.map((a, i) => ({
      ...a,
      color: CR_BLUE,
      // The second and the last answers are the ones that close a half.
      text: i === 1 ? 'New ending' : i === 3 ? 'Comes home' : 'Answer',
      accent: i % 2 === 1,
    })),
  },
  {
    name: 'Bass',
    color: '#B79CF5',
    blocks: [{ from: 0, bars: COMBINED_BARS, text: 'Keeps going', color: '#B79CF5' }],
  },
  {
    name: 'Drums',
    color: '#7EE0B0',
    blocks: [
      { from: 0, bars: COMBINED.changeAt, text: 'Kick, clap, hat', color: '#7EE0B0' },
      {
        from: COMBINED.changeAt,
        bars: COMBINED_BARS - COMBINED.changeAt,
        text: 'Same, with an open hat',
        color: '#7EE0B0',
      },
    ],
  },
  {
    name: 'Fills',
    color: CR_FILL,
    blocks: [
      { from: COMBINED.fillBar, bars: 1, text: 'Fill', color: CR_FILL },
      { from: COMBINED.crashBar, bars: 1, text: 'Crash', color: '#F2E55C' },
      { from: COMBINED.lastBar, bars: 1, text: 'Gap', color: CR_FILL, accent: true },
    ],
  },
];

export const COMBINE = {
  title: 'Put it all together',
  meta: 'Added · 16 bars',
  body: 'Sixteen bars of a drop or a verse with every part in. The lead asks for two bars, then a second sound answers for two. The bass and drums never stop, so a gap in the melody is not a gap in the track.',
  highlight: 'One part talks at a time. Everything else keeps the groove going underneath.',
  play: 'Hear it',
  stop: 'Stop',
  /** What the button is about, for its accessible name. */
  what: 'all the parts',
  ariaLabel: describeLanes(COMBINED_BARS, COMBINE_LANES),
  points: [
    {
      name: 'Lead',
      when: 'Bars 1–2, 5–6, 9–10, 13–14',
      text: 'Plays the call, then leaves two bars empty.',
    },
    {
      name: 'Answer',
      when: 'Bars 3–4, 7–8, 11–12, 15–16',
      text: 'A second sound fills the gaps the lead leaves. Its ending changes in bar 8 and comes home in bar 16.',
    },
    {
      name: 'Bass and drums',
      when: 'All 16 bars',
      text: 'Keep going under both. They hold the track up while the melody takes turns.',
    },
    {
      name: 'Bar 8',
      when: 'Beats 3 and 4',
      text: 'A snare fill says the first half is over. A crash opens bar 9.',
    },
    {
      name: 'Bar 9',
      when: 'Every 8 bars',
      text: 'One small thing changes. Here the hat between the beats becomes an open hat.',
    },
    {
      name: 'Bar 16',
      when: 'Beat 4',
      text: 'A short fill on beat 3, then one beat of nothing before the next section.',
    },
  ],
  next: {
    title: 'Bar 17: hand over',
    body: 'The gap at the end of bar 16 is the hand-over. Drop into a breakdown by taking the kick and bass out, or start a build-up over the next 4 or 8 bars. That one beat of nothing is the "Brief silence" from the tension list.',
    links: [
      { href: '/arrange?view=tension-and-drops', label: 'Breakdown, build-up and drop' },
      { href: '/arrange?view=tension-and-drops', label: 'What creates tension' },
      { href: '/arrange?view=automation', label: 'Automation: open a filter into bar 17' },
    ],
  },
  inLiveTitle: 'How to do it in Live',
  inLive: [
    {
      lead: 'Write the call.',
      body: 'In Arrangement View, write a 2-bar phrase in a MIDI clip on your lead track. Leave bars 3 and 4 empty.',
    },
    {
      lead: 'Duplicate it.',
      body: 'Select the clip and press Cmd+D (Ctrl+D on Windows). The copy lands in bars 3 and 4.',
    },
    {
      lead: 'Change the ending.',
      body: 'Open the copy. Keep its first bar and rewrite its last bar so it ends on the root note of your key.',
    },
    {
      lead: 'Give the answer to a second sound.',
      body: 'Drag the copy down to another track. For a melody that answers itself, leave it where it is.',
    },
    {
      lead: 'Make it 16 bars.',
      body: 'Select bars 1 to 4 on every track and press Cmd+Shift+D (Ctrl+Shift+D) for Duplicate Time. Select all 8 bars and do it again.',
    },
    {
      lead: 'Mark bar 8 and bar 16.',
      body: 'Rewrite the answer in bar 8 so it ends somewhere new, and draw a snare fill over beats 3 and 4. In bar 16, select the last beat on every track and press Delete.',
    },
    {
      lead: 'Change one small thing at bar 9.',
      body: 'Add a hat, open a filter a little or move the lead up an octave. One change is enough.',
    },
    {
      lead: 'Try a gap.',
      body: 'Select a clip and press 0 to deactivate it. Take the answer out for one round and listen to what the space does.',
    },
  ] satisfies readonly Step[],
} as const;

/* ------------------------------------------------------------------ */
/* Snare roll example                                                  */
/* ------------------------------------------------------------------ */

export const SNARE_ROLL = {
  title: 'What a snare roll is',
  meta: 'Added · 4 bars',
  body: 'A snare roll is the same snare hit repeated, getting faster. It is the sound of a build-up: the hits double in speed every bar, so you feel the track rushing towards the drop.',
  highlight: 'Same drum, same pitch at first. Only the gaps between the hits get shorter.',
  play: 'Hear the roll',
  stop: 'Stop',
  bars: [
    { name: 'Bar 1', grid: '1/4 notes', text: '4 hits, one on each beat.' },
    { name: 'Bar 2', grid: '1/8 notes', text: '8 hits. Twice as fast.' },
    { name: 'Bar 3', grid: '1/16 notes', text: '16 hits. Twice as fast again.' },
    {
      name: 'Bar 4',
      grid: '1/16, then 1/32',
      text: 'As fast as it goes, rising in pitch, then a short gap.',
    },
  ],
  drop: 'Drop',
  legend: { snare: 'Snare hit: taller is louder', kick: 'Kick, on the beat', gap: 'The gap' },
  inLive: [
    {
      lead: 'Draw it.',
      body: 'In a MIDI clip on your drum track, press B for Draw Mode. Set the grid to 1/4 and draw one bar of snares, then 1/8 for the next bar, 1/16, and 1/32 for the last half bar.',
    },
    {
      lead: 'Make it rise.',
      body: 'Draw the velocities as a ramp from quiet to loud, and automate the pitch or a filter upward over the last bar.',
    },
    {
      lead: 'Leave the gap.',
      body: 'Delete the last one or two hits before the drop. That moment of nothing makes the drop hit harder.',
    },
  ],
} as const;

/* ------------------------------------------------------------------ */
/* The page's views                                                    */
/* ------------------------------------------------------------------ */

/** Panel and guide titles and tab labels for the views (?view=) of the Arrange page. */
export const ARRANGE_VIEW_COPY = {
  structure: {
    lessonTitle: 'Lesson · Notes',
  },
  tension: {
    /** The tabs of the panel under the build demo. */
    tabs: {
      tension: 'Tension',
      roll: 'Snare roll',
      elastic: 'Elastic feel',
      transitions: 'Transitions',
    },
    tabsLabel: 'Tension topics',
  },
  automation: {
    guideTitle: 'Automation guide',
    tabs: { draw: 'Draw', what: 'What', moves: 'Moves', live: 'In Live' },
  },
  callResponse: {
    guideTitle: 'Call and response guide',
    tabs: { ideas: 'Ideas', live: 'In Live' },
    linkLabel: 'On the Chords page',
  },
} as const;

/**
 * The page's old section anchors and the view each one now opens, so links such as
 * /arrange#automation from notes and other pages still land in the right place.
 */
export const ARRANGE_OLD_ANCHORS: Readonly<Record<string, string>> = {
  arrange: 'structure',
  sections: 'tension-and-drops',
  tension: 'tension-and-drops',
  automation: 'automation',
  callresponse: 'call-and-response',
};
