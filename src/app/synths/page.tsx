/**
 * @file src/app/synths/page.tsx
 * @author Asifur Rahman
 * @description The Synths page (`/synths`): a playable synth broken into modules, waveforms, sound
 * roles and Live's instruments, synth types, and a frequency map.
 */

import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { Section } from '@/components/ui/Section';
import { SynthModules } from '@/components/synths/SynthModules';
import { WaveCards } from '@/components/synths/WaveCards';
import { RoleCards } from '@/components/synths/RoleCards';
import { LearnFirst } from '@/components/synths/LearnFirst';
import { InstrumentCards } from '@/components/synths/InstrumentCards';
import { SynthTypesTable } from '@/components/synths/SynthTypesTable';
import { FrequencyMap } from '@/components/synths/FrequencyMap';
import { INSTRUMENTS_NOTE, ROLES_COPY, SYNTH_COPY, SYNTH_TYPES_NOTE } from '@/content/synths';
import { SUITE_NOTE } from '@/content/editions';

export const metadata: Metadata = { title: 'Synths' };

const { modules, waves, roles, types, freq } = SYNTH_COPY;

export default function SynthsPage() {
  return (
    <>
      <section id="synth" aria-labelledby="synth-title" className="flex flex-col gap-7 py-14">
        <div className="flex flex-col gap-4">
          <span
            className="tag self-start"
            style={{ '--tag': 'var(--color-violet)' } as CSSProperties}
          >
            {modules.tag}
          </span>
          <h1 id="synth-title" className="text-[clamp(36px,5vw,56px)]">
            {modules.title}
          </h1>
          <p className="max-w-[62ch] text-[17px] text-dim">{modules.intro}</p>
        </div>
        <SynthModules />
      </section>

      <Section
        id="waves"
        tag={waves.tag}
        tagColor="var(--color-amber)"
        title={waves.title}
        intro={waves.intro}
      >
        <WaveCards />
      </Section>

      <Section
        id="roles"
        tag={roles.tag}
        tagColor="var(--color-pink)"
        title={roles.title}
        intro={roles.intro}
      >
        <RoleCards />
        <p className="text-[14px] text-dim">{ROLES_COPY.note}</p>
        <p className="text-[14px] text-dim">{SUITE_NOTE}</p>
        <LearnFirst />
        <h3 className="font-sans text-[20px] font-semibold tracking-normal">
          Live&apos;s instruments
        </h3>
        <InstrumentCards />
        <p className="text-[14px] text-dim">{INSTRUMENTS_NOTE}</p>
      </Section>

      <Section
        id="types"
        tag={types.tag}
        tagColor="var(--color-green)"
        title={types.title}
        intro={types.intro}
      >
        <SynthTypesTable />
        <p className="text-[14px] text-dim">{SYNTH_TYPES_NOTE}</p>
      </Section>

      <Section
        id="freq"
        tag={freq.tag}
        tagColor="var(--color-blue)"
        title={freq.title}
        intro={freq.intro}
      >
        <FrequencyMap />
      </Section>
    </>
  );
}
