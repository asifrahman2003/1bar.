import type { Metadata } from 'next';
import { NoteArticle } from '@/components/notes/NoteArticle';
import { NotesBrowser } from '@/components/notes/NotesBrowser';
import { NOTE_LIST, NOTES } from '@/content/notes';

export const metadata: Metadata = { title: 'My notes' };

export default function Page() {
  return (
    <NotesBrowser
      notes={NOTE_LIST}
      bodies={NOTES.map((note, i) => (
        <NoteArticle key={note.meta.id} note={note} position={i + 1} total={NOTES.length} />
      ))}
    />
  );
}
