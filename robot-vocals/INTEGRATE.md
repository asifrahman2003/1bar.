# Robot vocals note: drop-in files

Copy `src/` into your project root. Nothing existing is overwritten; three new files are added:

- `src/content/notes/robotVocals.ts`: the note as typed data (`Note`, `robotVocals`, `NOTE_GROUP_COLORS`). The new group is **Vocals**, coloured lime `#B9E86A`.
- `src/components/notes/VocoderDiagram.tsx`: the "How a vocoder works" diagram (voice → synth → vocoder).
- `src/components/notes/NoteView.tsx`: renders any note in that shape: header, tip, optional diagram, sections and keys.

It uses only the shared tokens and classes in `globals.css` (`.panel`, `.label`, `.hl`, `text-dim`, `bg-panel`, `border-line`, `font-display`, `font-mono`).

## Prompt for Claude Code
```
I added src/content/notes/robotVocals.ts, src/components/notes/VocoderDiagram.tsx and src/components/notes/NoteView.tsx. Add the "Robot vocals, Daft Punk style" note to the My notes page as a new fourth group, "Vocals" (lime #B9E86A), after House. If the existing notes use a different data shape, convert this note to match it and reuse VocoderDiagram where the note sets vocoderDiagram: true. Bullet sections stay bullets and numbered sections stay numbered. Make sure prev/next navigation and the note count include it. Run npm run check and fix anything that fails.
```
