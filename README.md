# Onebar

[![CI](https://github.com/asifrahman2003/1bar./actions/workflows/ci.yml/badge.svg)](https://github.com/asifrahman2003/1bar./actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

**A music-production companion for Ableton Live, where everything that can make a sound does, right in the browser.** _Start with one bar. Build from there._

![Onebar home page](docs/screenshots/home.png)

Onebar turns the theory and studio know-how behind a dance track into tools you can play. Pick a key and hear its chords, build a chord loop and a bassline that lock to the kick, program drums, sketch a melody that follows the chords, hear what an automation shape or a filter does, and analyse a reference track. Every loop exports as a `.mid` file you can drag into Live.

**Version 0.1.0, beta.** It works end to end; content is still growing.

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Design decisions](#design-decisions)
- [Testing](#testing)
- [CI/CD](#cicd)
- [Code conventions](#code-conventions)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [License](#license)

## Features

| Area                  | What you can do                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Chords**            | Pick any of Live's scales and keys, hear the seven chords as triads, 7ths, add9, sus2, sus4 or 9ths, and see them on a keyboard. Start from 39 chord loops grouped by style (house, disco, trance, drum and bass and more), give them a rhythm, and export the loop as MIDI.                                                                                                                                                                                                                                                                                                                                           |
| **Melody**            | A melody sketch whose 15 idea generators follow the chord under every note, with "new notes, same rhythm", "new rhythm, same notes" and three slots to compare ideas.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Drums**             | A 1–4 bar step sequencer with seven rows (kick, snare, clap, closed and open hat, shaker, perc), 15 genre patterns, swing and a working mixer.                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Bass**              | Basslines that follow the chord loop and lock to the kick, with note roles spelled in your key and a sidechain duck.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Synths**            | A playable subtractive synth (oscillator with detune and sub, filter with envelope and key tracking, ADSR, LFO with shapes and tempo sync), an editable one-bar loop, and drums and bass that play along.                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Arrange**           | A playable build-and-drop demo, six tension techniques you can hear one at a time, 16 automation shapes that move a filter or volume, and call and response at 4, 8 and 16 bars.                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Mix and master**    | A mixer with sends and returns, loudness targets per streaming service, and a mastering checklist.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Reference**         | Drop in a track and get its loudness (LUFS, true peak), tempo, key, spectrum and sections, computed in a Web Worker. Nothing leaves the browser.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Play (MIDI input)** | Plug in a MIDI keyboard, pad controller or HiChord over USB and play the site's synth from any page, with the sustain pedal and hot-plugging. The Play page names the chord you hold in any inversion (Am7/G, Fadd9), gives its numeral in your key, says whether it is borrowed and lights it among the key's chords. Record a take over a metronome and count-in, see it as a piano roll, quantize it to 1/16 or 1/8, play it back and download it as a `.mid` clip for Live. Instruments with their own speaker start with the site's sound off, and the choice is remembered (Web MIDI: Chrome, Edge and Firefox). |
| **My notes**          | 52 study notes in MDX, in seven groups, with more than 130 explanatory drawings computed from the same maths the audio uses: EQ curves from biquad filters, compressor curves, unison detune, Live's synths mapped section by section.                                                                                                                                                                                                                                                                                                                                                                                 |

Musical details are taken seriously: notes are spelled for the key (B♭ in F major, never A♯), octave numbers follow Ableton Live (MIDI 60 = C3), and positions are written the way Live writes them (bar.beat.sixteenth).

| Chords                                      | Arrange                                       | Synths                                       |
| ------------------------------------------- | --------------------------------------------- | -------------------------------------------- |
| ![Chords page](docs/screenshots/chords.png) | ![Arrange page](docs/screenshots/arrange.png) | ![Synths page](docs/screenshots/synths.png)  |
| **Drums**                                   | **Library**                                   | **My notes**                                 |
| ![Drums page](docs/screenshots/drums.png)   | ![Library page](docs/screenshots/library.png) | ![My notes page](docs/screenshots/notes.png) |

## Tech stack

| Layer     | Choice                                                    | Why                                                                                                    |
| --------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Framework | **Next.js 16** (App Router), **React 19**                 | Server components for content-heavy pages; client components only where something plays or moves.      |
| Language  | **TypeScript**, `strict` with `noUncheckedIndexedAccess`  | Arrays of notes and steps are indexed everywhere; the compiler makes every out-of-range read explicit. |
| Styling   | **Tailwind CSS v4** with design tokens in `@theme`        | One token set for the Ableton-like dark theme; no component-library look.                              |
| State     | **Zustand**                                               | Small stores that audio callbacks can read synchronously with `getState()`.                            |
| Audio     | **Web Audio API**, no audio library, no sample files      | Every drum, synth and chord is synthesised, so the site ships no audio assets.                         |
| Content   | **MDX** for notes, typed TypeScript modules for page data | Copy edits never touch components.                                                                     |
| Motion    | **Motion** (`motion` package)                             | Section reveals and page transitions, off under `prefers-reduced-motion`.                              |
| Tests     | **Vitest** (unit), **Playwright** (end to end)            | See [Testing](#testing).                                                                               |
| Quality   | ESLint (`eslint-config-next`), Prettier                   | Enforced in CI.                                                                                        |
| Delivery  | **GitHub Actions**, **Vercel**                            | See [CI/CD](#cicd).                                                                                    |

## Architecture

The code is layered so that the parts that are hardest to get right, music theory and audio timing, have no dependency on React and are tested on their own.

```mermaid
flowchart TB
  subgraph UI["UI: src/app, src/components"]
    Pages["Routes (server components)"]
    Widgets["Interactive widgets (client components)"]
  end
  subgraph State["State: src/store (Zustand)"]
    Stores["transport, chords, drums, bass, mixer, synth"]
  end
  subgraph Engine["Audio: src/audio (Web Audio)"]
    Players["Players: loop, drums, synth, demos"]
    Sched["StepScheduler (look-ahead)"]
    Voices["Synthesised voices"]
    Excl["exclusive.ts: one player at a time"]
  end
  subgraph Core["Pure logic: src/theory, src/lib"]
    Theory["Scales, chords, voicing, melody, rhythm, EQ and synth maths"]
    Lib["MIDI writer, track analysis (FFT, LUFS, tempo, key)"]
  end
  Content["Content: src/content (typed data and MDX notes)"]

  Pages --> Widgets
  Pages --> Content
  Widgets --> Stores
  Widgets --> Theory
  Widgets --> Players
  Widgets --> Lib
  Players --> Sched
  Players --> Voices
  Players --> Excl
  Players -- "getState() on every step" --> Stores
  Players --> Theory
```

**Dependency rule:** `theory` and `lib` import nothing from React, the DOM or the audio engine, so they run in Node and are unit-tested directly. `audio` depends on `theory` and reads `store`. Components may depend on everything below them; nothing depends on components.

### How a loop plays

Timing uses the "two clocks" pattern: a coarse JavaScript timer decides _what_ to play, and the sample-accurate audio clock decides _when_.

```mermaid
sequenceDiagram
  participant T as setInterval (every 25 ms)
  participant S as StepScheduler
  participant Z as Zustand stores
  participant A as AudioContext clock
  loop while playing
    T->>S: tick()
    loop each 16th note that starts in the next 120 ms
      S->>Z: getState(): tempo, key, pattern, swing
      S->>A: schedule voices at the step's exact time
    end
  end
  Note over A: Notes start on the audio clock, so timer jitter is never heard
```

Because every step reads the stores at the moment it is scheduled, moving a slider or editing a pattern changes the very next note, with no stale closures. Playheads and meters are drawn by a single `requestAnimationFrame` loop writing to DOM refs, never by per-frame React state.

### The track analyser

The Reference page decodes a dropped file at 48 kHz with `OfflineAudioContext` and hands the samples to a Web Worker. The worker computes:

- integrated loudness and true peak, K-weighted after ITU-R BS.1770 and EBU R128;
- an FFT spectrum;
- tempo, by autocorrelation of an onset envelope;
- key, from a chromagram matched against Krumhansl profiles;
- section boundaries.

If workers are unavailable, it falls back to the main thread one stage at a time.

## Design decisions

- **Pure, tested theory.** Everything musical (spelling, intervals, which chord types suit each scale degree, voice leading, swing, melody generation) is a pure function in `src/theory` with unit tests. Components only render results.
- **Audio never trusts render-time state.** Scheduler callbacks read Zustand with `getState()`; nothing in the audio path closes over React props.
- **One player at a time.** Every player calls `claimPlayback(id, stop)` when it starts, and claiming stops the previous owner. Pages never need to know about each other's demos.
- **Drawings are computed, not drawn by hand.** EQ curves come from biquad filter maths, compressor curves from the transfer function, envelopes from the same ADSR code the synth uses, so a picture can never disagree with the sound.
- **Content is data.** Page copy lives in typed modules and notes in MDX, with tests that check cross-references: every link between notes resolves, and every Suite-only device names a Live Standard alternative.
- **Accessible by default.** Every playable control is a real `<button>` with `aria-pressed` where it toggles; every chart and keyboard is a `role="img"` with a label generated from its data; focus rings stay visible.
- **Hardware input is pure logic plus thin glue.** Parsing MIDI bytes, tracking keys and the sustain pedal (`src/lib/midiInput.ts`), naming chords (`src/theory/chordDetect.ts`) and building a recorded take (`src/lib/midiRecord.ts`) are pure functions; a small module (`midiConnection.ts`) only wires Web MIDI to them, so the rules are unit tested and the browser part is tested end to end with a fake instrument.
- **Responsive without sideways scrolling.** Grids and tables reflow into stacked layouts and cards on phones, and a Playwright check fails if any route scrolls sideways at 375, 390, 768 or 1440 px.

## Testing

| Suite      | Tool                  | What it covers                                                                                                                                                                                                                    |
| ---------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit       | Vitest                | Music theory across keys and modes, the scheduler and every audio player against a fake `AudioContext`, stores, MIDI file bytes, the analyser's DSP against synthetic signals, and content integrity. 70+ test files, 750+ tests. |
| End to end | Playwright (Chromium) | Every route at phone, tablet and desktop widths with no horizontal overflow, plus the key interactions on each page: playing, editing patterns, switching chord types, note navigation, the contact form. 300+ tests.             |

```bash
npm run check       # typecheck, lint and unit tests
npm run test:e2e    # builds, starts the app and runs Playwright
```

## CI/CD

```mermaid
flowchart LR
  Push["Push or pull request"] --> Check
  subgraph Check["Job: check"]
    direction TB
    I["npm ci"] --> TC["Typecheck"] --> L["Lint"] --> F["Format check"] --> U["Unit tests"] --> B["Production build"]
  end
  Check --> E2E
  subgraph E2E["Job: e2e"]
    direction TB
    PW["Install Chromium"] --> R["Build, start, run Playwright"] --> Rep["Upload report on failure"]
  end
  Push --> Vercel["Vercel: preview per branch, production on main"]
```

- [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and every pull request. Superseded runs are cancelled, and the Playwright report is uploaded as an artifact when a test fails.
- [`.github/dependabot.yml`](.github/dependabot.yml) opens weekly pull requests for npm and GitHub Actions updates.
- Vercel builds a preview for every branch and deploys `main` to production.

## Code conventions

- **File headers.** Every source file opens with a header naming the file, its author and its purpose:

  ```ts
  /**
   * @file src/audio/scheduler.ts
   * @author Asifur Rahman
   * @description Look-ahead step scheduler (the "tale of two clocks" pattern).
   */
  ```

  A unit test (`src/lib/fileHeaders.test.ts`) fails if a source file is missing its header or names the wrong path.

- **Comments explain why, not what:** units, music-theory reasoning, Web Audio timing and workarounds.
- **Strict TypeScript**, ESLint and Prettier (100 columns, single quotes), all enforced in CI.
- **Small, focused modules:** theory, audio, state, content and UI live in separate folders with a one-way dependency rule.
- **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `chore:`) for commit messages.

## Getting started

You need Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # optional, see below
npm run dev                  # http://localhost:3000
```

| Command                              | What it does                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `npm run dev`                        | Development server                                                             |
| `npm run build` / `npm start`        | Production build and server                                                    |
| `npm test`                           | Unit tests (Vitest)                                                            |
| `npm run test:e2e`                   | Playwright end-to-end tests. Run `npx playwright install chromium` once first. |
| `npm run typecheck` / `npm run lint` | TypeScript and ESLint                                                          |
| `npm run format:check`               | Prettier, without writing                                                      |
| `npm run check`                      | Typecheck, lint and unit tests together                                        |

Environment variables, all optional (see [`.env.example`](.env.example)):

| Variable                    | Used for                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`      | The public URL for the Open Graph image and the sitemap. On Vercel the production URL is used automatically. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | The address the contact form opens an email to. Without it, the form is hidden.                              |

## Project structure

```
src/
  app/          Routes (one folder per page), root layout, OG image, sitemap, robots
  components/   UI, one folder per page, plus layout/, motion/ and ui/ (shared primitives)
  content/      Typed copy and data for every page; notes/ holds the 52 MDX study notes
  store/        Zustand stores: transport, chords, drums, bass, mixer, synth, MIDI input
  audio/        Web Audio engine: scheduler, voices, players, mixer graph, demos
  theory/       Pure music theory and DSP maths, each module with unit tests beside it
  lib/          MIDI file writer, MIDI input (parser and Web MIDI connection), contact and
                site-URL helpers, analysis/ (track analyser)
tests/e2e/      Playwright specs
docs/           SPEC.md (feature inventory) and screenshots
reference/      The original design prototype the app was ported from (read-only)
```

## License

MIT. See [LICENSE](LICENSE).

Built by [Asifur Rahman](https://iamasiff.com).
