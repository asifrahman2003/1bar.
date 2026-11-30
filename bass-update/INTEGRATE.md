# Bass page: update files

## New files (copy in as they are)
| File | What it is |
|---|---|
| `src/theory/bass.ts` | The 8 bass patterns, note roles (root, fifth, octave, approach) and `bassNoteFor()`. Pure, no audio. |
| `src/theory/bass.test.ts` | 8 unit tests: patterns stay off the kick, the fifth is in key over a diminished chord, the approach note is right. |
| `src/audio/bassVoice.ts` | The 5 bass sounds (Sub, Round, Saw, Sub + saw, Pluck), a bass bus, and the kick duck. |
| `src/store/bass.ts` | Zustand store: pattern, sound, chords on/off, duck on/off. |
| `src/content/bass.ts` | All the copy: cards for notes, kick and bass, sounds, plus the layer and mix steps. |
| `src/components/bass/BassBuilder.tsx` | The playable builder (loop chips, kick row vs bass row, patterns, sounds, change chord every). |
| `src/components/bass/BassRoles.tsx` | The four coloured note blocks, spelled for the current key and loop. |
| `src/components/ui/InfoCards.tsx` | Reusable card grid (YOUR NOTES / ADDED) and numbered step list. |
| `src/app/bass/page.tsx` | The /bass route with all five sections. |

## Changed files (full versions included; small edits)
| File | Change |
|---|---|
| `src/theory/index.ts` | Adds `export * from './bass';` |
| `src/audio/engine.ts` | New `'bass'` play mode. `playLoopStep` is split into `playChordStep` and `playMelodyStep`, and there are new `playBassStep`, `currentBassRoots` and `previewBass` functions. |
| `src/store/transport.ts` | `PlayMode` gains `'bass'`. |
| `src/components/layout/Transport.tsx` | The Play/Stop button also handles `'bass'` mode. |
| `src/content/site.ts` | Nav gets `{ href: '/bass', label: 'Bass', ready: true }` after Drums. |
| `src/content/process.ts` | Home stage 3 (Bass) links to `/bass`. |
| `tests/e2e/pages.spec.ts` | Adds `/bass` to the overflow checks. |

If you have changed any of these six files since the starter, give the prompt below to Claude Code instead of overwriting them.

## Prompt for Claude Code
```
I added a Bass page: the new files are listed in INTEGRATE.md. Merge the small edits to the six changed files (theory/index.ts, audio/engine.ts, store/transport.ts, components/layout/Transport.tsx, content/site.ts, content/process.ts) into my versions, keeping my own changes. The engine needs a 'bass' mode that plays drums (if drumsInLoop), chords (if useBass.chordsOn) and the bass from playBassStep, reading every store with getState() on each step. Add '/bass' to the Playwright route list. Then run npm run check and npm run test:e2e and fix anything that fails.
```
