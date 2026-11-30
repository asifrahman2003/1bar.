import type { Note } from '@/content/notes/robotVocals';
import { VocoderDiagram } from './VocoderDiagram';

interface NoteViewProps {
  note: Note;
  /** e.g. "13 OF 13" */
  position?: string;
}

/** Renders one note: header, tip, optional diagram, sections and shortcut keys. */
export function NoteView({ note, position }: NoteViewProps) {
  return (
    <article className="flex flex-col gap-9" aria-labelledby={`${note.id}-title`}>
      <header className="flex flex-col gap-4">
        <span className="label">
          My notes · {note.source}
          {position ? ` · ${position}` : ''}
        </span>
        <h1 id={`${note.id}-title`} className="text-[clamp(36px,5vw,60px)] font-semibold">
          {note.title}
        </h1>
        <p className="max-w-[62ch] text-[18px] text-dim">{note.intro}</p>
        <p>
          <span className="hl">{note.tip}</span>
        </p>
      </header>

      {note.vocoderDiagram ? <VocoderDiagram /> : null}

      {note.sections.map((sec) => (
        <section key={sec.heading} className="flex flex-col gap-3">
          <h2 className="font-sans text-[22px] font-semibold tracking-normal">{sec.heading}</h2>
          <ol className="panel">
            {sec.items.map((it, i) => (
              <li key={it.lead} className="flex gap-3.5 border-b border-line px-4 py-3 last:border-b-0">
                <span aria-hidden="true" className="min-w-[2ch] flex-none font-mono font-bold text-amber">
                  {sec.numbered ? i + 1 : '•'}
                </span>
                <span>
                  <strong>{it.lead}</strong> <span className="text-dim">{it.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      ))}

      {note.keys?.length ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-sans text-[22px] font-semibold tracking-normal">Keys used in this note</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-1">
            {note.keys.map((k) => (
              <div key={k.label} className="flex items-center justify-between gap-3 rounded-[4px] border border-line bg-panel px-3.5 py-3">
                <span className="text-[14px]">{k.label}</span>
                <kbd className="font-mono text-[13px] font-bold text-amber">{k.keys}</kbd>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
