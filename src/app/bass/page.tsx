/**
 * @file src/app/bass/page.tsx
 * @author Asifur Rahman
 * @description The Bass page (`/bass`): the bassline builder, which notes to play, how kick and
 * bass share the low end, bass sounds, and a bass mix checklist.
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { Section } from '@/components/ui/Section';
import { InfoCards, StepList } from '@/components/ui/InfoCards';
import { BassBuilder } from '@/components/bass/BassBuilder';
import { BassRoles } from '@/components/bass/BassRoles';
import {
  BASS_LAYER_STEPS,
  BASS_MIX_STEPS,
  BASS_NOTE_CARDS,
  BASS_SOUND_CARDS,
  KICK_BASS_CARDS,
} from '@/content/bass';

export const metadata: Metadata = { title: 'Bass' };

export default function BassPage() {
  return (
    <>
      <h1 className="sr-only">Basslines</h1>
      <Section
        id="bass"
        tag="Bass"
        tagColor="var(--color-orange)"
        title="Write a bassline that locks to the kick"
        intro="Pick a pattern and a sound, then play it with the drums and your chord loop. The bass follows the root of each chord, so it always fits the key in the bar above."
      >
        <BassBuilder />
      </Section>

      <Section
        id="notes"
        tag="Notes"
        tagColor="var(--color-yellow)"
        title="Which notes to play"
        intro="Four notes cover most house basslines. Here they are over the first two chords of your loop, spelled in your key."
      >
        <BassRoles />
        <InfoCards cards={BASS_NOTE_CARDS} />
      </Section>

      <Section
        id="kick-and-bass"
        tag="Kick and bass"
        title="Kick and bass take turns"
        intro="They share the bottom of the mix. Give each its own moment and the low end gets louder and cleaner at the same time."
      >
        <p className="text-[14px] text-dim">
          New to the grid?{' '}
          <Link
            href="/drums#gridbasics"
            className="text-amber underline underline-offset-2 hover:text-[#FFD27A]"
          >
            Start with Rhythm basics on the Drums page
          </Link>
          .
        </p>
        <InfoCards cards={KICK_BASS_CARDS} />
      </Section>

      <Section
        id="sound"
        tag="Sound"
        tagColor="var(--color-violet)"
        title="Bass sounds: sub, mid and both"
        intro="Sub bass is the part you feel. Mid bass is the part you hear on a phone. Most club basslines are one or the other, or both stacked."
      >
        <InfoCards cards={BASS_SOUND_CARDS} />
        <h3 className="font-sans text-[20px] font-semibold tracking-normal">
          Build a sub and mid layer in Live
        </h3>
        <StepList steps={BASS_LAYER_STEPS} />
        <Link
          href="/synths"
          className="self-start py-2 font-semibold text-amber underline max-[820px]:py-2.5"
        >
          Hear sub and mid bass on the Synths page
        </Link>
      </Section>

      <Section
        id="mix"
        tag="Mix"
        tagColor="var(--color-green)"
        title="Bass mix checklist"
        intro="The bass chain from your Mix notes, in order, plus the checks that catch most low-end problems."
      >
        <StepList steps={BASS_MIX_STEPS} />
      </Section>
    </>
  );
}
