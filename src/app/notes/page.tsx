/**
 * @file src/app/notes/page.tsx
 * @author Asifur Rahman
 * @description The My notes page (`/notes`): the notes browser, with every note's body rendered
 * here on the server and passed in, so only the browser itself ships as client code.
 */

import type { Metadata } from 'next';
import { NoteArticle } from '@/components/notes/NoteArticle';
import { NotesBrowser } from '@/components/notes/NotesBrowser';
import { NOTE_LIST, NOTES } from '@/content/notes';

export const metadata: Metadata = { title: 'My notes' };

// Every note's MDX body is rendered here on the server and handed to the client browser as
// ready-made elements, so the MDX itself never ships to the browser.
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
