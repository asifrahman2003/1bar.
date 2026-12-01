# Onebar

Onebar is a music-production companion for Ableton Live users. It gives music-theory shortcuts, playable chord, scale and drum charts, arrangement and mixing guides, and the owner's own studio notes. Everything that can make sound does, in the browser. Tagline: "Start with one bar. Build from there."

It is also a portfolio piece for job interviews. Code quality, a modern stack and tests matter as much as the content.

## Naming

- **Name in text, repo, domain:** Onebar
- **Browser tab titles and link previews:** `1bar.` (home tab: "1bar. | Music production for Ableton Live", other pages: "Page | 1bar."). Screen-reader labels keep "Onebar", which reads aloud better.
- **Wordmark (navbar, footer):** `1bar.` with the dot in amber `#FFB32C`
- **Favicon and app icon:** `1bar` or `1`

## Where things are

This is a working Next.js app. All the pages and MIDI export are built; see README.md for the architecture.

- `src/theory/`: pure, typed music theory with tests. Add theory here, never inside components.
- `src/audio/`: the Web Audio engine.
  - `scheduler.ts`: the look-ahead StepScheduler.
  - `voices.ts`: synthesised kick, snare, hats, chords and notes.
  - `engine.ts`: drum and loop playback, plus previews.
  - `mixDemo.ts`: the Mix page graph.
  - `exclusive.ts`: one player at a time. Every new player calls `claimPlayback(id, stop)` on start and `releasePlayback(id)` in its stop function.
- `src/store/`: Zustand stores (transport, chords, drums, mixer).
- `src/content/`: typed content data. New pages should put their copy and data here.
- `src/components/<page>/`: client components for each page.
- `src/components/ui/`: `Panel` (device panel with a coloured title strip), `Section`, `OptionButton`, `ComingSoon`.
- `src/content/notes/*.mdx`: the notes (the owner's own notebooks, plus "Study guide" notes such as Robot vocals and Audio basics). Notes and labels speak in the owner's voice as a learner ("my notes", "From my notes:"); instructions stay second person.
- `src/lib/`: `midi.ts` (.mid export) and `siteUrl.ts`.
- `src/app/`: routes, plus the OG image, sitemap and robots.
- `reference/prototype/*.dc.html`: the original design-canvas prototype. **It is the source of truth for copy, data and behaviour.** Each file has an `<x-dc>` template and a `class Component extends DCLogic` whose `renderVals()` builds the view. Read them; don't run them.
- `reference/static/*.html` and `reference/screenshots/*.png`: what each prototype page looks like.
- `reference/generators/main.tpl`: the prototype logic, including the build/drop demo (`playBuild`) and the rhythm-grid demo (`playGrid`), which are not ported yet.
- `reference/notes-source/`: the owner's notes (PDFs and extracted text). Git-ignored on purpose.
- `docs/SPEC.md`: the feature inventory. `docs/KICKOFF.md`: the remaining build plan.

## Stack (already set up)

- **Framework:** Next.js (App Router) with TypeScript in strict mode, including `noUncheckedIndexedAccess`. Pages are server components; interactive widgets are client components (`'use client'`).
- **Styling:** Tailwind CSS v4. Tokens are in `src/app/globals.css`, along with the component classes `.panel`, `.opt`, `.btn-primary`, `.hl`, `.tag`, `.label` and `.fader`. No component-library look; it should feel like Ableton Live.
- **State:** Zustand. Read stores with `getState()` inside audio callbacks.
- **Audio:** the framework-free engine in `src/audio/`.
- **Tests:**
  - Vitest for theory, scheduler, stores and lib code, with AudioContext mocked when needed.
  - Playwright for overflow at 375, 768 and 1440 on every route, plus key interactions.
- **Quality:** ESLint (`eslint-config-next`) and Prettier. GitHub Actions runs typecheck, lint, test, build and e2e.
- **Deploy:** Vercel.
- **No AI features.** The owner removed them (no API credits). Don't add model calls without asking.

## Design tokens

These are the dark, Ableton-inspired colours.

| Token    | Value                                 | Use                                                |
| -------- | ------------------------------------- | -------------------------------------------------- |
| bg       | `#1A1A1A`                             | page                                               |
| panel    | `#262626`                             | device panels and cards                            |
| panel-2  | `#1F1F1F`, `#141414`                  | insets, wells                                      |
| line     | `#3D3D3D` (also `#323232`, `#3A3A3A`) | borders, grid lines                                |
| text     | `#EDEDED`                             | primary text                                       |
| text-dim | `#B0B0B0`                             | secondary text; never go dimmer for body text      |
| accent   | `#FFB32C`                             | amber: playhead, selection, the wordmark dot, CTAs |

Track and category colours: pink `#F598B4`, blue `#7CC4F5`, green `#7EE0B0`, violet `#B79CF5`, orange `#FF8A4C`, yellow `#F2E55C`, lime `#B9E86A`.

**Highlighted line** (used on key phrases):

- background `rgba(255,179,44,0.24)`, text `#EDEDED`, padding `2px 6px`, radius 3px;
- `box-decoration-break: clone`, so it wraps cleanly across lines.

**Fonts:**

- Display: Bricolage Grotesque, variable 200–800. Use it light-ish; the owner wants less bold text.
- Body: Inter at 400, 500 and 600.
- Labels, numbers and the transport: JetBrains Mono.

**Shape:**

- Radius 4px on panels and buttons.
- Device panels have a coloured title strip, like Live's devices.

**Buttons:**

- Option and key buttons are small on desktop: about 32px tall, min-width 38px, 13px mono text.
- Below 820px they grow to 44px for touch.
- The owner explicitly disliked big buttons.

## Rules and gotchas found while building the prototype

1. **Stale state in audio callbacks.** Scheduler callbacks must read the _current_ settings, not values captured when the loop started. The prototype used `this.live`. In React, read from a Zustand store's `getState()` or a ref inside the scheduler. Never close over render-time props.
2. **Scheduler.** Use a look-ahead scheduler: a timer every ~25 ms that schedules notes about 100 ms ahead on `AudioContext.currentTime`. Never use `setTimeout` per note. Create the AudioContext only after a user gesture.
3. **Animations.** Don't animate the playhead or meters with per-frame React state. Use CSS animations and transforms, or a single rAF loop that writes to refs. Respect `prefers-reduced-motion`.
   - Page motion uses Motion (`motion` package). `Section` already reveals its heading and content on scroll; wrap other below-the-fold blocks in `components/motion/Reveal`. Pages ease in through `app/template.tsx`. Never hide content in the server HTML: `Reveal` only hides what starts below the viewport, after hydration.
   - `components/layout/ScrollReset` opens every page at the top after a link click, restores the position on Back/Forward, and leaves `#hash` links alone. Don't add per-page scroll code.
4. **Class collisions.** A shared `.lb-key` class once broke the piano keyboard: the button-size rule shrank the keys. Keep component styles scoped.
5. **Sticky elements under the header.** Offsets like the Library's sticky detail panel must use the real header height (a CSS variable set from a ResizeObserver), not a guess. The header is sticky at every width (about 56px on phones, plus the compact transport on transport pages); the Library panel is only sticky from 821px.
6. **Responsive.** No horizontal overflow at 375, 390, 768 or 1440. Keep a Playwright check for this. On phones, step grids, charts, tables and mixers fit the screen instead of scrolling inside their own box (StepGrid moves row names above the rows; tables become cards). Below 821px the main nav is the Menu sheet (`MobileMenu`); from 821px it is grouped dropdowns (`MainNav`), with the groups in `NAV` in `src/content/site.ts`.
7. **Musical correctness.**
   - Spell notes for the key (B♭ in F major, not A♯). Use `scaleNoteNames`.
   - Octave numbers follow Ableton Live: MIDI 60 = C3. Use `midiLabel` and `octaveOf`. The prototype used C4 = 60; the app corrects that.
   - Bars are 16 sixteenth-steps in 4/4.
   - "Change chord every" is measured in steps: 16 = 1 bar, 8 = half bar, 32 = 2 bars.
   - When teaching rhythm, label everything in bars and beats.
8. **Accessibility.**
   - Every playable control is a real `<button>` with `aria-pressed` where it toggles.
   - Charts and keyboards get `role="img"` and a useful `aria-label`.
   - Keep visible focus rings.
9. **Copy style.** Plain, short, second person, practical. Use Live's own names for devices and browser sections.
   - **Editions.** The owner uses Live 12 Suite (and started on Standard). Copy may use Suite devices, but readers on Live 12 Standard must still be able to follow: Suite-only devices and features are listed in `src/content/editions.ts` with a Standard alternative. When copy tells someone to use one, say it is Suite only and give the Standard route. On the Synths page, `WithSuiteTags` tags them automatically.

10. **Zustand selectors** must return primitives or stable references. Selecting a new object or array on every render causes render loops. Select fields one at a time, or use `useShallow`.
11. **Tailwind v4.** Tokens are declared with `@theme static` so every colour variable exists even when no utility uses it. Inline styles can rely on `var(--color-*)`.

## Working agreements

- Port faithfully first, then improve. When copy or data is in the prototype, reuse it word for word unless asked.
- Commit in small, working steps. Run `npm run check` before each commit.
- New page: data in `src/content/`, components in `src/components/<page>/`, route in `src/app/<page>/page.tsx`. Then flip `ready: true` in `src/content/site.ts`.
- When unsure about music theory or Live behaviour, say so rather than guess.
