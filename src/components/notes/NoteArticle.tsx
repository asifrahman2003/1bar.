/**
 * @file src/components/notes/NoteArticle.tsx
 * @author Asifur Rahman
 * @description The body of one note in My notes: its label, title, intro, highlighted tip, optional
 * video link, the MDX steps and the keyboard shortcuts it uses. Exports `NoteArticle`, a server
 * component.
 *
 * The MDX is rendered with `noteMdxComponents`, so every figure a note uses is drawn here on the
 * server; only the Skim toggle is a client component.
 */

import type { Note } from '@/content/notes';
import { noteMdxComponents } from './noteMdxComponents';
import { SkimToggle } from './SkimToggle';

interface NoteArticleProps {
  note: Note;
  /** 1-based position in the full list, for the "3 OF 13" label. */
  position: number;
  total: number;
}

/** One note: label, title, intro, the highlighted tip, the MDX steps and the keys it uses. */
export function NoteArticle({ note, position, total }: NoteArticleProps) {
  const { meta, Content } = note;
  return (
    <>
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="label tracking-[0.14em]">
            My notes · {meta.source} · {position} of {total}
          </p>
          <SkimToggle />
        </div>
        <h1 className="text-[clamp(36px,5vw,60px)] leading-[1.06] tracking-[-0.03em]">
          {meta.title}
        </h1>
        <p className="notes-intro max-w-[62ch] text-[18px] text-pretty text-dim">{meta.intro}</p>
        <p className="text-[16px]">
          <span className="hl">{meta.tip}</span>
        </p>
        {meta.video ? (
          <a
            href={meta.video.url}
            target="_blank"
            rel="noreferrer"
            className="self-start py-2 text-[15px] font-semibold text-amber hover:text-[#ffd27a]"
          >
            {meta.video.label}
          </a>
        ) : null}
      </header>

      <div className="notes-body flex flex-col gap-3">
        <Content components={noteMdxComponents} />
      </div>

      {meta.keys.length > 0 ? (
        <section aria-labelledby={`keys-${meta.id}`} className="flex flex-col gap-3">
          <h2 id={`keys-${meta.id}`} className="text-[24px]">
            Keys used in this note
          </h2>
          <ul
            role="list"
            className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))] gap-1 p-0"
          >
            {meta.keys.map(([label, keys]) => (
              <li
                key={label}
                className="flex items-center justify-between gap-3 rounded-[4px] border border-line bg-panel px-3.5 py-3"
              >
                <span className="min-w-0 text-[14px]">{label}</span>
                <kbd className="flex-none font-mono text-[13px] font-bold text-amber">{keys}</kbd>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
