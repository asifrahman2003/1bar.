/**
 * @file src/app/(app)/notes/[slug]/page.tsx
 * @author Asifur Rahman
 * @description One note on its own page (`/notes/<id>`), built for every note at build time. The
 * MDX body is rendered here on the server and handed to the client layout as children, so the MDX
 * itself never ships to the browser.
 */

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NoteLayout, type NoteLink } from '@/components/notes/NoteLayout';
import { noteMdxComponents } from '@/components/notes/noteMdxComponents';
import { NOTES, noteById } from '@/content/notes';
import { noteOutline } from '@/content/notes/outline';
import { shelfOf } from '@/content/notesShelves';

export const dynamicParams = false;

export function generateStaticParams() {
  return NOTES.map(({ meta }) => ({ slug: meta.id }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const note = noteById((await params).slug);
  return note ? { title: note.meta.title, description: note.meta.intro } : {};
}

const TITLES: Record<string, string> = Object.fromEntries(
  NOTES.map(({ meta }) => [meta.id, meta.title]),
);

/** Notes this one links to, then notes that link to it: up to four, never itself. */
function relatedTo(id: string): NoteLink[] {
  const out = noteOutline(id).links.filter((x) => x !== id && TITLES[x]);
  for (const { meta } of NOTES) {
    if (meta.id !== id && noteOutline(meta.id).links.includes(id)) out.push(meta.id);
  }
  return [...new Set(out)].slice(0, 4).map((slug) => {
    const where = shelfOf(slug);
    return {
      slug,
      title: TITLES[slug] ?? slug,
      meta: where ? `${where.shelf.title} · ${where.kind}` : 'Notes',
    };
  });
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const note = noteById(slug);
  if (!note) notFound();
  const { meta, Content } = note;
  return (
    <NoteLayout
      slug={slug}
      title={meta.title}
      intro={meta.intro}
      keyIdea={meta.tip}
      source={meta.source}
      video={meta.video}
      sections={noteOutline(slug).sections}
      keys={meta.keys}
      titles={TITLES}
      related={relatedTo(slug)}
    >
      <Content components={noteMdxComponents} />
    </NoteLayout>
  );
}
