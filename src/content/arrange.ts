/**
 * Copy and data for the Arrange page, ported word for word from
 * reference/prototype/Arrange.dc.html.
 */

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

export const SOURCE_LABEL: Record<Source, string> = { notes: 'YOUR NOTES', added: 'ADDED' };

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
  kicker: 'LESSON · YOUR NOTES',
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
        body: 'Your notes: strip it down to just the chords.',
      },
      { lead: 'Open up the space.', body: 'Hold the chords long, and turn up the reverb send.' },
      { lead: 'Feature one thing.', body: 'A vocal line or the melody on its own.' },
      {
        lead: 'Play the chords differently.',
        body: 'Your notes: change the rhythm or the harmony here.',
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
        body: 'Your notes: Auto Filter on the drum group, cutoff automated upward.',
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
        body: 'Your notes: one small change every 8 bars.',
      },
    ],
  },
];

export interface TensionRow {
  technique: string;
  what: string;
  /** The lane of the build-and-drop demo above that plays this technique, if any. */
  demoLane?: string;
}

/** From the owner's notes: "What creates tension in electronic music?" */
export const TENSION = {
  kicker: SOURCE_LABEL.notes,
  title: 'What creates tension',
  head: ['TECHNIQUE', 'WHAT IT DOES'] as const,
  demoHint: 'Hear it in the demo above',
} as const;

export const TENSION_ROWS: readonly TensionRow[] = [
  { technique: 'Riser', what: 'Creates a sense of upward movement', demoLane: 'Riser' },
  {
    technique: 'Filter automation',
    what: 'Gradually makes sounds brighter or darker',
    demoLane: 'Filter',
  },
  { technique: 'Drum rolls', what: 'Increase rhythmic intensity', demoLane: 'Snare roll' },
  { technique: 'Repeating melody', what: 'Builds anticipation through repetition' },
  {
    technique: 'Removing bass/kick',
    what: 'Creates space before the groove returns',
    demoLane: 'Kick, bar 4',
  },
  { technique: 'Brief silence', what: 'Makes the following impact feel stronger' },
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
  kicker: 'YOUR NOTES',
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

export const SHAPES_TITLE = 'Five shapes and what they are for';

export interface AutomationShape {
  name: string;
  body: string;
  /** SVG path in a 200 × 60 viewBox. */
  path: string;
  /** What the drawing shows, for screen readers. */
  ariaLabel: string;
}

export const SHAPES: readonly AutomationShape[] = [
  {
    name: 'Ramp',
    body: 'A steady rise. Filter opening across a build.',
    path: 'M0 54 L200 6',
    ariaLabel: 'Ramp: a straight line rising from low to high.',
  },
  {
    name: 'Late rush',
    body: 'Slow, then fast at the end. Risers and reverb sends.',
    path: 'M0 54 Q150 54 200 6',
    ariaLabel: 'Late rush: a curve that stays low, then climbs steeply at the end.',
  },
  {
    name: 'Snap back',
    body: 'Rise, then drop to zero on the bar line. The elastic move.',
    path: 'M0 54 L150 6 L150 54 L200 54',
    ariaLabel: 'Snap back: a line rises to the top, then falls straight to zero and stays there.',
  },
  {
    name: 'Steps',
    body: 'Jumps at each bar. Bringing layers up section by section.',
    path: 'M0 54 H50 V38 H100 V22 H150 V6 H200',
    ariaLabel: 'Steps: four flat steps, each one higher than the last.',
  },
  {
    name: 'Wobble',
    body: 'Up and down in time. Filter movement on a bass or pad.',
    path: 'M0 30 Q12 6 25 30 Q37 54 50 30 Q62 6 75 30 Q87 54 100 30 Q112 6 125 30 Q137 54 150 30 Q162 6 175 30 Q187 54 200 30',
    ariaLabel: 'Wobble: a wave that moves up and down at a steady rate.',
  },
];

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

/* ------------------------------------------------------------------ */
/* Call and response                                                   */
/* ------------------------------------------------------------------ */

export const CALL_RESPONSE = {
  tag: 'Call and response',
  title: 'Call and response',
  intro: 'One part asks, another answers. It keeps a loop interesting without adding more notes.',
  ariaLabel:
    'Four bars. The call plays in bars one and two, the response answers in bars three and four.',
  bars: ['Bar 1', 'Bar 2', 'Bar 3', 'Bar 4'],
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
  link: { href: '/chords#melody', label: 'Try it in the melody sketcher on the Chords page' },
} as const;
