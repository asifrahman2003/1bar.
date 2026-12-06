/**
 * @file src/components/home/NotesDigest.tsx
 * @author Asifur Rahman
 * @description The home page digest of the owner's notebooks: four note cards in the order you make
 * a track, links to every group of notes, and Live keyboard shortcuts.
 */
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { NOTE_GROUPS, NOTE_LIST } from '@/content/notes';
import {
  AUDIO_BASICS,
  DIGEST_LINK_LABEL,
  FIRST_BUILD,
  MIXING_ORDER,
  SHORTCUTS,
  SHORTCUTS_TITLE,
  NOTE_GROUPS_LABEL,
  SYNTH_BLOCKS,
  type DigestCard,
} from '@/content/home';

/**
 * One notebook card. Every card has the same frame: stage tag and source, title,
 * the content, then the key idea and a link to the full note pinned to the bottom,
 * so the cards line up whatever their content.
 */
function NoteCard({ card, children }: { card: DigestCard; children: ReactNode }) {
  return (
    <article className="flex flex-col gap-4 rounded-[6px] border border-line bg-panel p-5 min-[821px]:p-[22px]">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="tag" style={{ '--tag': card.color } as CSSProperties}>
          {card.stage}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-dim">
          From {card.source}
        </span>
      </div>
      <h3 className="font-sans text-[20px] font-semibold tracking-normal">{card.title}</h3>
      {children}
      <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4">
        <p className="text-[15px]">
          <span className="hl">{card.tip}</span>
        </p>
        <Link
          href={card.href}
          className="self-start text-[15px] font-semibold text-amber underline underline-offset-2 max-[820px]:-my-2.5 max-[820px]:py-2.5 hover:text-[#FFD27A]"
        >
          {DIGEST_LINK_LABEL}
          <span className="sr-only">: {card.title}</span>
        </Link>
      </div>
    </article>
  );
}

/** Each group of notes, how many it holds, and a link to its first note. */
const GROUP_LINKS = NOTE_GROUPS.map((g) => {
  const notes = NOTE_LIST.filter((n) => n.group === g.id);
  return { ...g, count: notes.length, href: `/notes#${notes[0]?.id ?? ''}` };
}).filter((g) => g.count > 0);

/**
 * The notebook cards in the order you make a track (Write, Build, Finish), then the
 * Audio basics behind all of it, a link to every group of notes, and the Live shortcuts.
 */
export function NotesDigest() {
  return (
    <>
      <div className="grid gap-2 md:grid-cols-2">
        <NoteCard card={SYNTH_BLOCKS}>
          <ul className="flex flex-col gap-2.5">
            {SYNTH_BLOCKS.blocks.map((b) => (
              <li key={b.lead} className="text-[15px]">
                <strong className="font-semibold">{b.lead}</strong>{' '}
                <span className="text-dim">{b.text}</span>
              </li>
            ))}
          </ul>
        </NoteCard>

        <NoteCard card={FIRST_BUILD}>
          <ul className="grid grid-cols-2 gap-1">
            {FIRST_BUILD.effects.map((e) => (
              <li
                key={e}
                className="rounded-[3px] bg-raised px-3 py-2 text-[14px] font-medium last:odd:col-span-2"
              >
                {e}
              </li>
            ))}
          </ul>
        </NoteCard>

        <NoteCard card={MIXING_ORDER}>
          <ol className="flex flex-col gap-2.5">
            {MIXING_ORDER.steps.map((s, i) => (
              <li key={s.lead} className="flex gap-3 text-[15px]">
                <span className="font-mono font-bold text-amber">{i + 1}</span>
                <span>
                  <strong className="font-semibold">{s.lead}</strong>{' '}
                  <span className="text-dim">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </NoteCard>

        <NoteCard card={AUDIO_BASICS}>
          <ul className="flex flex-col gap-2.5">
            {AUDIO_BASICS.ideas.map((b) => (
              <li key={b.lead} className="text-[15px]">
                <strong className="font-semibold">{b.lead}</strong>{' '}
                <span className="text-dim">{b.text}</span>
              </li>
            ))}
          </ul>
        </NoteCard>
      </div>

      <nav aria-label={NOTE_GROUPS_LABEL} className="flex flex-col gap-2.5">
        <span className="label">
          {NOTE_GROUPS_LABEL} · {NOTE_LIST.length} notes
        </span>
        <ul className="flex flex-wrap gap-1.5">
          {GROUP_LINKS.map((g) => (
            <li key={g.id}>
              <Link
                href={g.href}
                className="flex min-h-11 items-center gap-2 rounded-[4px] border border-line bg-panel px-3.5 text-[14px] font-medium transition-colors hover:border-faint hover:bg-raised min-[821px]:min-h-9"
              >
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full"
                  style={{ background: g.color }}
                />
                {g.title}
                <span className="font-mono text-[12px] text-dim">{g.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex flex-col gap-3.5">
        <h3 className="font-sans text-[20px] font-semibold tracking-normal">{SHORTCUTS_TITLE}</h3>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] gap-1">
          {SHORTCUTS.map((s) => (
            <li
              key={s.label}
              className="flex items-center justify-between gap-3 rounded-[4px] border border-line bg-panel px-3.5 py-3"
            >
              <span className="text-[14px]">{s.label}</span>
              <kbd className="whitespace-nowrap font-mono text-[13px] font-bold text-amber">
                {s.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
