# Building out Onebar with Claude Code

**Already built and tested:**

- the project setup and CI;
- music theory, the audio engine and the stores;
- the shared header with the transport, plus the footer and back-to-top button;
- the Home, Chords, Drums and Mix pages;
- one AI feature, progression ideas.

**Still to build:** five pages and some polish.

Paste the prompts below one at a time. Wait until each one works, you've looked at it in the browser, and it's committed before you move on.

## Before you start

1. Unzip into a folder (for example `onebar/`).
2. Set up git: `git init && git add -A && git commit -m "Onebar starter"`.
3. Install and run: `npm install`, then `npm run dev`, and open http://localhost:3000. Click around Chords, Drums and Mix.
4. Commit the lockfile: `git add package-lock.json && git commit -m "Lockfile"`.
5. Optional: `cp .env.example .env.local` and add your `ANTHROPIC_API_KEY` to turn on the AI ideas.
6. Run `claude` in the folder.

---

## Step 0: health check

```
Read CLAUDE.md and README.md. Run npm run check and npm run build and fix anything that fails. The project was written without being able to run npm install, so dependency versions or ESLint config may need small fixes. Don't change behaviour. Then run npx playwright install chromium and npm run test:e2e and fix any failures. Summarise what you changed.
```

## Step 1: Chords page, remaining sections

```
Port the parts of the Chords page that are still missing, using reference/prototype/Chords.dc.html and reference/static/Chords.html: the "Give the chords a rhythm" tips (how long should a chord last, and so on), the melody writing tips and "Seven ways to test a melody", and "Live's MIDI effects, explained". Put the copy in src/content/ as typed data. Match the screenshots in reference/screenshots/Chords.png.
```

## Step 2: Drums, remaining sections

```
Add the rest of the Drums page from reference/prototype/Drums.dc.html: "Six ways to build the drums" and the "Beats, bars and the grid" section, including the playable 1/4, 1/8, 1/16 and triplet demo (playGrid in reference/generators/main.tpl). Add the demo to src/audio/, with a test for its timing maths. Then add a swing control to the drum machine that delays every second 16th, and a test for it.
```

## Step 3: Arrange

```
Build the Arrange page (src/app/arrange) from reference/prototype/Arrange.dc.html and docs/SPEC.md. Include:
- the arrangement timeline and techniques;
- the playable breakdown / build-up / drop demo, ported from playBuild in reference/generators/main.tpl, with a smooth riser and a drop flash done in CSS;
- "That elastic feel", automation with its five shapes, and call and response.
Flip ready: true in src/content/site.ts.
```

## Step 4: Sampling & vocals, Synths, Library, My notes

```
Build the remaining pages one at a time, committing after each:
- Sampling & vocals, from Record.dc.html.
- Synths, from Synth.dc.html. Include the four modules (Oscillator, Filter, Envelope, LFO) with live SVG graphs and six presets, played through the audio engine.
- Library, from Library.dc.html. The browser map needs a sticky detail panel offset by var(--header-h), plus sample sources with filter chips.
- My notes, from Notes.dc.html and reference/notes-source/. Write the notes in MDX.
Keep the content as typed data or MDX in src/content/, and flip each page to ready.
```

## Step 5: More AI

```
Add the other AI features from docs/SPEC.md: "Ask my notes" (a build-time index over src/content and the notes, with answers that cite the note they came from) and "Explain this" on chord, scale and pattern cards. Use the same pattern as src/app/api/progressions: server route, validation in src/lib, rate limit, and a friendly message when there is no API key. Add unit tests for the parsing and validation.
```

## Step 6: Polish and ship

```
Do a quality pass:
- Lighthouse (performance, accessibility, best practices, SEO).
- Keyboard navigation and focus rings, and aria labels on every chart.
- An OG image with the 1bar. wordmark, and metadata.
- MIDI export: download the current loop, melody or drums as a .mid file to drag into Live.
Fix whatever fails. Update README.md with a screenshot and a short section for interviewers on the design decisions. Then help me deploy to Vercel.
```

---

## Tips

- **Report problems with a screenshot.** When something looks wrong, paste a screenshot and name the page and section.
- **Lock in theory fixes.** When you find a music-theory mistake, ask for a failing test first, then the fix.
- **Point back to the reference.** If Claude Code drifts from the prototype's copy or layout, point it at `reference/static/<Page>.html` and the screenshot.
- **One step per session.** Run `/clear` between steps; CLAUDE.md carries the context.
