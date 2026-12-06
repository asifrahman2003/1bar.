/**
 * @file src/app/play/page.tsx
 * @author Asifur Rahman
 * @description The Play page (`/play`): play a chord on a MIDI instrument and see its name, its
 * number in your key and the chords of the key, record a take as a .mid clip, and tips for
 * taking it into Live.
 */

import type { Metadata } from 'next';
import { Section } from '@/components/ui/Section';
import { InfoCards } from '@/components/ui/InfoCards';
import { ChordReader } from '@/components/play/ChordReader';
import { Recorder } from '@/components/play/Recorder';
import { PLAY_COPY, PLAY_TIPS } from '@/content/play';

export const metadata: Metadata = { title: 'Play' };

export default function PlayPage() {
  return (
    <>
      <h1 className="sr-only">Play from your instrument</h1>
      <Section
        id="play"
        tag="Play"
        tagColor="var(--color-lime)"
        title={PLAY_COPY.title}
        intro={PLAY_COPY.intro}
      >
        <ChordReader />
      </Section>

      <Section
        id="record"
        tag="Record"
        tagColor="var(--color-pink)"
        title="Keep what you played"
        intro="Record a take over the metronome, check it on the piano roll, then download it as a MIDI clip."
      >
        <Recorder />
      </Section>

      <Section
        id="into-live"
        tag="Into Live"
        title="Take it into Live"
        intro="Naming a chord is the first step. Here is how to keep it."
      >
        <InfoCards cards={PLAY_TIPS} />
      </Section>
    </>
  );
}
