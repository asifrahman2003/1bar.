/**
 * @file src/app/chords/page.tsx
 * @author Asifur Rahman
 * @description The Chords and scales page (`/chords`): the key panel, chords in the key, starting
 * loops, the loop builder, the melody sketcher, MIDI effects and the scale chart.
 */

import type { Metadata } from 'next';
import { KeyPanel } from '@/components/chords/KeyPanel';
import { ChordGrid } from '@/components/chords/ChordGrid';
import { ScaleOrChord } from '@/components/chords/ScaleOrChord';
import { LoopBuilder } from '@/components/chords/LoopBuilder';
import { ChordsOnGrid } from '@/components/chords/ChordsOnGrid';
import { StartingLoops } from '@/components/chords/StartingLoops';
import { TipCards } from '@/components/chords/TipCards';
import { MelodySketcher } from '@/components/chords/MelodySketcher';
import { MelodyTests } from '@/components/chords/MelodyTests';
import { MelodyPrinciples } from '@/components/chords/MelodyPrinciples';
import { MidiEffects } from '@/components/chords/MidiEffects';
import { ScaleChart } from '@/components/chords/ScaleChart';
import { ChordsSection } from '@/components/chords/ChordsSection';
import { KeyName, RootName } from '@/components/chords/KeyText';
import { Section } from '@/components/ui/Section';
import { CHORDS_HERO, CHORDS_SECTIONS, CHORD_LENGTH_TIPS, MELODY_TIPS } from '@/content/chords';

export const metadata: Metadata = { title: 'Chords and scales' };

export default function ChordsPage() {
  const s = CHORDS_SECTIONS;
  return (
    <>
      <section className="flex flex-wrap items-end gap-12 pt-14 pb-10">
        <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-5">
          <span className="tag self-start">{CHORDS_HERO.tag}</span>
          <h1 className="text-[clamp(38px,5.6vw,70px)] leading-[1.06] tracking-[-0.03em] text-balance">
            {CHORDS_HERO.title}
            <br />
            <span className="mt-[0.16em] inline-block rounded-[4px] bg-amber px-[0.16em] pt-[0.04em] pb-[0.06em] text-bg">
              {CHORDS_HERO.highlight}
            </span>
          </h1>
          <p className="max-w-[46ch] text-[18px] text-pretty text-dim">{CHORDS_HERO.intro}</p>
        </div>
        <div className="min-w-0 flex-[1_1_480px]">
          <KeyPanel />
        </div>
      </section>

      <div className="flex flex-col gap-8 pb-10">
        <ScaleOrChord />
        <ChordGrid />
      </div>

      <ChordsSection
        id="loops"
        tag={s.loops.tag}
        tagColor="var(--color-orange)"
        title={
          <>
            {s.loops.title} <KeyName />
          </>
        }
        intro={s.loops.intro}
      >
        <StartingLoops />
      </ChordsSection>

      <Section
        id="rhythm"
        tag={s.rhythm.tag}
        tagColor="var(--color-orange)"
        title={s.rhythm.title}
        intro={s.rhythm.intro}
      >
        <div id="chordgrid">
          <ChordsOnGrid />
        </div>
        <LoopBuilder />
        <TipCards title={s.rhythm.tipsTitle} tips={CHORD_LENGTH_TIPS} />
      </Section>

      <Section
        id="melody"
        tag={s.melody.tag}
        tagColor="var(--color-lime)"
        title={s.melody.title}
        intro={s.melody.intro}
      >
        <MelodySketcher />
        <MelodyPrinciples />
        <TipCards title={s.melody.tipsTitle} tips={MELODY_TIPS} />
        <MelodyTests />
      </Section>

      <Section
        id="midifx"
        tag={s.midiFx.tag}
        tagColor="var(--color-blue)"
        title={s.midiFx.title}
        intro={s.midiFx.intro}
      >
        <MidiEffects />
      </Section>

      <ChordsSection
        id="scales"
        tag={s.scales.tag}
        tagColor="var(--color-yellow)"
        title={
          <>
            {s.scales.title} <RootName />
          </>
        }
        intro={s.scales.intro}
      >
        <ScaleChart />
      </ChordsSection>
    </>
  );
}
