/**
 * @file src/app/(app)/notes/page.tsx
 * @author Asifur Rahman
 * @description The Notes home (`/notes`): the shelves and the notes on each. The title, summary
 * and section and key counts of every note are worked out here, on the server, from the notes
 * themselves.
 */

import type { Metadata } from 'next';
import { NotesHome, type NoteSummary } from '@/components/notes/NotesHome';
import { NOTES } from '@/content/notes';
import { noteOutline } from '@/content/notes/outline';
import { NOTE_SUMMARIES } from '@/content/notes/summaries';

export const metadata: Metadata = { title: 'Notes' };

export default function Page() {
  const notes: Record<string, NoteSummary> = Object.fromEntries(
    NOTES.map(({ meta }) => [
      meta.id,
      {
        slug: meta.id,
        title: meta.title,
        summary: NOTE_SUMMARIES[meta.id] ?? '',
        sections: noteOutline(meta.id).sections.length,
        keys: meta.keys.length,
      },
    ]),
  );
  return <NotesHome notes={notes} />;
}
