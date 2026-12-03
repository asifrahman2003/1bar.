# Onebar: feature spec

> **Status:** every page below is built in `src/`, along with MIDI export and the swing control. The AI features below were built and then removed by the owner.

This lists everything the prototype does, page by page. For exact copy and data, see `reference/prototype/` (template and logic) and `reference/static/` (rendered page). Screenshots are in `reference/screenshots/`.

## Global

### Header (sticky on desktop, static below 820px)

- `1bar.` wordmark with a small animated level-meter mark.
- Nav: Home, Chords, Drums, Arrange, Sampling & vocals, Synths, Mix, Library, My notes. The current page is highlighted. The row scrolls sideways on mobile.
- **Transport bar** (Ableton-style, shared state across pages):
  - BPM with − and + buttons, plus Tap tempo (average of the last few taps).
  - Key with ‹ › buttons (12 roots), Scale with ‹ › buttons (all of Live's scales).
  - POS readout (bar.beat.sixteenth) and small meters that move while audio plays.

### Footer and back to top

- Footer: wordmark, one-line description, the tagline, and page links.
- A sticky "Back to top" button in the bottom right. Below 820px it shows only the arrow icon.

### Motion

- CSS-driven: playhead run, meter fill, drop flash, pad hit, EQ curve draw, slow drifts and sweeps, wipe and rise reveals (staggered).
- Everything is off under `prefers-reduced-motion`.

## Home (`Main`)

- **Hero:**
  - DAW-grid backdrop, drifting waveforms, and a slowly sweeping amber playhead.
  - A tilted 4×4 pad grid that is playable and ripples when idle.
  - Staggered headline "Everything / you need to / finish a track." and a "Play a beat" CTA.
- **"Producing a track, start to finish":** the process in stages (idea, drums, chords, melody, arrange, mix), each linking to its page.
- **"The short version of your notebooks":** condensed cards from the owner's notes:
  - Build the drums
  - Seven effects for a first build
  - Mixing order
  - Synth building blocks
  - Ableton shortcut keys
- **"Go deeper with Ableton's free lessons":** link cards to Learning Music (learningmusic.ableton.com), Learning Synths (learningsynths.ableton.com) and a couple of videos.

## Chords

- **Hero:** "Pick a key. Get chords that work."
- **The seven diatonic chords** for the current key and scale.
  - Toggles: add 7th, stack.
  - Shows the selected chord's notes with octave numbers in Live's numbering (e.g. `A2 C3 E3 A3`; the prototype used scientific numbering) and the bass-note tip.
  - Two-octave keyboard (C2 to B3 in Live's numbering) highlights the chord notes. Click to play.
- **Starting loops:** common progressions in Roman numerals, resolved to the current key and playable.
  - Loop builder with "Change chord every" (8, 16 or 32 steps; 16 = 1 bar).
  - A bar map shows which chord sits in which bar.
  - Optional drums under the loop.
- **Give the chords a rhythm:** rhythm presets (whole, halves, stabs, pushed/anticipated, offbeat and so on), playable over the loop.
  - Tips cards: "How long should a chord last?", one chord per bar, 4- or 8-bar loops, two chords can be enough, chop don't hold, short notes make room, push a chord early, speed up at the phrase end, line up with the phrase, vary length but keep notes.
- **Sketch a melody over the loop:** a 16-step melody grid locked to the scale.
  - Generators: several "how to write it" methods.
  - Modifiers.
  - Writing tips.
  - "Seven ways to test a melody."
- **Live's MIDI effects, explained:** Arpeggiator, Chord, Note Length, Pitch, Random, Scale, Velocity, and so on. What each does and a use case.
- **Every scale in Live, from the current root:** 35 scales in groups (seven modes, everyday extras, seven-note colours, five-note scales, symmetrical and beyond). Each has its interval formula and notes, and is playable.

## Drums

- **Step sequencer:** 16 steps with rows for kick, snare/clap, closed hat and open hat.
  - Playable and editable.
  - Genre presets with suggested BPM and a note:
    - House, Tech house, Deep house, Afro house, Techno
    - Speed garage, UK garage, Breakbeat, Drum and bass, Jersey club
    - Dubstep, Trap, Dembow
    - and more (see `pats()` in `main.tpl`).
  - Drum sounds are synthesised: a sine kick with a pitch drop, and filtered noise for snare and hats.
- **Six ways to build the drums:** Drum Rack, layering a loop, chopping a loop, rebuilding from a reference, velocity accents, swapping one sound at a time.
- **Beats, bars and the grid** (rhythm basics):
  - Visual and audible 1/4, 1/8, 1/16 and triplet grids.
  - Syncopation, plus chords on the grid.
  - Tips: set the grid to 1/16, quantize, stronger downbeats, syncopate one part at a time, swing, ghost notes.

## Arrange

- **From an 8-bar loop to a full track:** an arrangement timeline with sections, plus technique cards (change one thing every 8 bars, mark section changes, strip the breakdown, filter sweep into the drop, and so on). Also "Turn your loop into a track in six moves."
- **Breakdown, build-up and drop:**
  - An animated, playable build demo, with a smooth riser and a drop flash.
  - **"That elastic feel":** pitch that stretches, the sidechain pump, a resonant filter, stretched audio.
  - Transition effects.
- **Automation:** how to draw it in Live, sixteen automation shapes in three groups (builds, releases and throws, rhythmic), each drawn from a function in `src/theory/automation.ts` and playable with "Hear it" on filter cutoff or volume; what to automate (filter cutoff, volume, reverb/delay send, pitch, width); moves that pair a shape with a control; and automation techniques in Live.
- **Call and response:** inside one melody, between two instruments, vocal and synth, bass and chords, drums, across sections. The chart switches between 4 (2 + 2), 8 (4 + 4) and 16 bars (8 + 8, nested), each with "Hear it" and a playhead. "Put it all together" is a 16-bar worked example in lanes (lead, answer, bass, drums, fills) that plays, with a hand-over to the build-up sections and steps for doing it in Live.

## Sampling & vocals (`Record`)

- **Sampling techniques:** find a sound, chop by beat (Simpler slices), play from the computer keyboard, chop on the timeline, find the pitch, stutter, transpose into key, warp to tempo, reverse/filter/resample.
- **Sampling an acapella:** where acapellas come from (with legality notes), "from acapella to hook in seven moves", things to do with a vocal chop, where it goes in the track.
- **Vocal techniques:** set up, fix headphone latency, sing with reverb, record a harmony, robotic or chopped, comp takes, double the chorus, throw delays.

## Synths

- **"One synth, four modules":** Oscillator, Filter, Envelope (ADSR) and LFO panels.
  - Live SVG graphs: waveform, biquad filter frequency response, ADSR shape, LFO.
  - Playable on a small keyboard, with six presets.
  - State: `wave, ft, cut, res, a, d, s, r, lfo, rate, depth, oct`.
- **The four basic waveforms:** sine, triangle, square, sawtooth, each with a graph and what it's good for.
- **Sounds by role:** sub bass, mid bass, pluck, stab, pad, lead, keys, vocal chop, FX/risers.
- **Live's instruments:** cards for Wavetable, Operator, Analog, Drift, Simpler, Sampler, Drum Rack and so on.
- **Five kinds of synth:** a table of subtractive, FM, wavetable, additive and granular.
- **Frequency map, 20 Hz to 20 kHz:** a band chart with a single-line legend; low-end vs everything-else listening tips.

## Mix

- **A working mixer:** one strip per track (kick, snare, chords, bass, hats, melody).
  - Each strip has volume, mute, solo, pan, and sends to a reverb (ConvolverNode) and a delay (DelayNode), into a main bus with meters.
  - It plays a real looped mini-arrangement.
  - Per-track "try this" fixes.
- **EQ suggestions, track by track:** animated EQ curves per instrument. Plus "Letting the mix breathe": turn down first, high-pass, cut before boost, one sound per range, sidechain the low end, headroom, silence, reverb on a return, check quietly and in mono.
- **Plugins:** formats on a Mac (VST2/VST3/AU), what to do if a plugin doesn't show up, the seven stock effects to learn first, and a curated free-plugin list.
- **Hardware:** HiChord (a USB-C MIDI and audio chord box with seven diatonic chord buttons), plus other controllers.

## Library

- **A map of Live's browser:** about 22 browser sections. Clicking one shows a sticky detail panel; its offset is measured from the header height.
  - "I am looking for…" shortcuts.
  - Tips: search then filter, colour tags, saved views, hot-swap, adding your own folders.
- **Where to find samples:** about 17 sources with filter chips (All, Free, Subscription and so on), plus licence tips.

## My notes (`Notes`)

- Twelve notes from the owner's PDFs in three groups: Make a track, Sound design, House.
- A side list scrolls the selected note into view. Prev and next buttons.
- Each note has numbered steps and a "Keys used in this note" shortcut list.
- The source is `reference/notes-source/`.

## AI features (removed)

Keep them small, useful, and clearly labelled. Each one needs a server route, rate limiting, and a graceful fallback with no key.

1. **Progression ideas.** Given key, scale, mood and genre, return 3 progressions as structured JSON (Roman numerals plus a one-line reason). Validate against the theory module and load straight into the loop builder.
2. **Ask my notes.** Q&A over the owner's notes and the site content, with citations to the note or section. A small retrieval index is built at build time.
3. **Explain this.** A button on any chord, scale, pattern or plugin card asks for a short, plain explanation in context ("why does this chord sound tense here?").
4. _Stretch:_ **Melody critique.** Send the 16-step melody and the chords and get back 2–3 concrete suggestions, applied as a diff on the grid.

## Nice next steps after the port

- MIDI export: download the current loop, melody or drums as a `.mid` file to drag into Live.
- Web MIDI input: play the keyboard and pads from a controller (HiChord included).
- Shareable state in the URL (key, scale, progression, pattern).
- PWA so it works offline in the studio.
- Swing control and percussion rows for the drum sequencer.
