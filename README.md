# Onebar

![Onebar home](docs/screenshots/home.png)

**Version 0.1.0, beta.** It works end to end, but pages and content are still changing.

Music theory shortcuts, playable charts and studio notes for Ableton Live producers. Everything that can make a sound does, right in the browser. **Start with one bar. Build from there.**

## Run it

You need Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # optional: set NEXT_PUBLIC_SITE_URL for production
npm run dev                  # http://localhost:3000
```

| Command                              | What it does                                                                                                      |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                        | Dev server                                                                                                        |
| `npm run build` / `npm start`        | Production build and server                                                                                       |
| `npm test`                           | Unit tests (Vitest): theory, audio timing, stores, MIDI                                                           |
| `npm run test:e2e`                   | Playwright: no overflow at 375/768/1440, plus key interactions. Run `npx playwright install chromium` once first. |
| `npm run typecheck` / `npm run lint` | TypeScript strict and ESLint                                                                                      |
| `npm run check`                      | Typecheck, lint and unit tests together                                                                           |

Environment variables (optional, see `.env.example`):

- `NEXT_PUBLIC_SITE_URL` is the public URL, used for the OG image and the sitemap. On Vercel the production URL is used automatically.

## Stack

- **Next.js 16 (App Router) + TypeScript, strict mode** with `noUncheckedIndexedAccess`. Pages are server components; the interactive widgets are client components.
- **Tailwind CSS v4.** Design tokens live in `src/app/globals.css` under `@theme`.
- **Zustand** for shared state: the transport, the chord loop, drums, the mixer and the synth.
- **Web Audio API** through a small engine of its own. It has no audio library and needs no sample files.
- **MDX** (`@next/mdx`) for the studio notes.
- **Vitest, Playwright and GitHub Actions** for tests and CI.

## Architecture

```
src/
  theory/      Pure music theory: scales, spelling, chords, progressions, rhythms, melody, synth maths. No DOM, no audio. Unit-tested.
  audio/       Web Audio engine: look-ahead StepScheduler, synthesised voices, loop and demo players, the mixer graph, swing.
  store/       Zustand stores. The audio engine reads them with getState() on every step, so changes apply live.
  content/     Typed copy and data for every page, plus the twelve notes as MDX (content/notes/).
  components/  UI by page, plus layout/, motion/ and ui/ (Panel, Section, OptionButton).
  lib/         MIDI file writer and the site URL.
  app/         Routes, OG image, sitemap and robots.
reference/     The original design prototype, screenshots and notes. Read-only, used for porting.
docs/          SPEC.md (features, page by page) and KICKOFF.md (the build plan).
```

How playback works:

- `StepScheduler` wakes every 25 ms and schedules every 16th note that falls in the next 120 ms on the audio clock.
- Each step reads tempo, pattern, key, progression, rhythm and swing fresh from the stores.
- The playhead moves when a step is heard, not when it is scheduled.
- Only one thing plays at a time. Every player claims playback through `audio/exclusive.ts`, which stops the previous one.

## Pages

| Page              | What is on it                                                                                                                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home              | Hero with playable pads, the process stages, page links                                                                                                                                         |
| Chords            | Key picker, 7 chords + keyboard, starting loops, loop builder with rhythm tips, a 1–4 bar melody sketch on a 1/8 or 1/16 grid, melody tests, Live's MIDI effects, all 35 scales                 |
| Drums             | 14 genre presets, a 1–4 bar step sequencer on a 1/8 or 1/16 grid with swing and a six-strip mixer, six ways to build drums, playable 1/4 to triplet grid demos, syncopation, chords on the grid |
| Bass              | A playable bassline builder locked to the kick and your chord loop: 8 patterns, 5 sounds, sidechain duck, note roles spelled in your key, kick-and-bass and mix guides                          |
| Arrange           | Arrangement timeline, techniques, playable breakdown / build-up / drop demo, "that elastic feel", automation shapes, call and response                                                          |
| Sampling & vocals | Sampling techniques, Simpler modes, acapellas (sources and rights), vocal chain and recording tips                                                                                              |
| Synths            | A playable synth with Oscillator, Filter, Envelope and LFO graphs and six presets, waveforms, sounds by role, Live's instruments, frequency map                                                 |
| Mix               | Working mixer: 8 strips, reverb and delay sends, returns, main                                                                                                                                  |
| Library           | Map of Live's browser with a sticky detail panel, sample sources with filters, licence tips                                                                                                     |
| My notes          | Thirteen studio notes in MDX, deep-linkable                                                                                                                                                     |

| Chords                                 | Arrange                                  | Synths                                  |
| -------------------------------------- | ---------------------------------------- | --------------------------------------- |
| ![Chords](docs/screenshots/chords.png) | ![Arrange](docs/screenshots/arrange.png) | ![Synths](docs/screenshots/synths.png)  |
| **Drums**                              | **Library**                              | **My notes**                            |
| ![Drums](docs/screenshots/drums.png)   | ![Library](docs/screenshots/library.png) | ![My notes](docs/screenshots/notes.png) |

**Into Live:** the chord loop, the melody and the drum pattern each download as a `.mid` file (`lib/midi.ts`, a small Standard MIDI File writer). Drag it onto a MIDI track; drums are mapped to Drum Rack pads from C1.

Note names follow **Ableton Live's octave numbering (MIDI 60 = C3)**, and positions are written the way Live writes them (1.1, 1.2 … 2.1; 1.2.3 for a 16th), so what the site says to draw matches Live's piano roll.

## For interviewers: design decisions

- **Theory is pure and tested, UI is thin.** Everything musical (spelling B♭ not A♯ in F major, Live's octave numbers, chord changes measured in 16th steps) lives in `src/theory` with unit tests. Components only render it.
- **Audio never trusts render-time state.** Scheduler callbacks read Zustand with `getState()`, so moving a slider or editing a pattern changes the very next step. Playheads are CSS or a single rAF loop writing to refs, never per-frame React state.
- **One player at a time** through a tiny ownership registry, so pages never need to know about each other's demos.
- **Content is typed data or MDX**, copied word for word from the design prototype, so copy edits never touch components.
- **Checks that matter for this site:** Playwright asserts no horizontal overflow at 375, 768 and 1440 px on every route, plus the key interactions on each page.

## License

MIT. See [LICENSE](LICENSE).
