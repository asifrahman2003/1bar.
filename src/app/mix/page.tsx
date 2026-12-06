/**
 * @file src/app/mix/page.tsx
 * @author Asifur Rahman
 * @description The Mix page (`/mix`): a working mixer with device chains, EQ suggestions per track,
 * plugins and when to use them, and hardware that plugs into the DAW.
 */

import type { Metadata } from 'next';
import { DeviceView } from '@/components/mix/DeviceView';
import { EqSuggestions } from '@/components/mix/EqSuggestions';
import { HiChord } from '@/components/mix/HiChord';
import { Mixer } from '@/components/mix/Mixer';
import { PluginTable } from '@/components/mix/PluginTable';
import { StockSetup } from '@/components/mix/StockSetup';
import { TipGrid } from '@/components/sampling/TipGrid';
import { Section } from '@/components/ui/Section';
import { BREATHE_TIPS, EQ_INTRO, GEAR, MIX_INTRO, PLUGIN_TIPS, PLUGINS_INTRO } from '@/content/mix';

export const metadata: Metadata = {
  title: 'Mix',
  description:
    'A working mixer with sends and returns, EQ starting points for each track, free plugins to try, and hardware that plugs into Ableton Live.',
};

export default function MixPage() {
  return (
    <>
      {/* The prototype opens straight on the first section, so the page title is for screen readers. */}
      <h1 className="sr-only">Mix, plugins and gear</h1>

      <Section
        id="mix"
        tag="Mix"
        tagColor="var(--color-green)"
        title={MIX_INTRO.title}
        intro={MIX_INTRO.intro}
      >
        <Mixer />
        <DeviceView />
      </Section>

      <Section
        id="eq"
        tag="EQ"
        tagColor="var(--color-amber)"
        title={EQ_INTRO.title}
        intro={EQ_INTRO.intro}
      >
        <EqSuggestions />
        <h3 className="font-sans text-[20px] font-semibold tracking-normal">
          Letting the mix breathe
        </h3>
        <TipGrid tips={BREATHE_TIPS} label="Letting the mix breathe" heading="h4" />
      </Section>

      <Section
        id="plugins"
        tag="Plugins"
        tagColor="var(--color-pink)"
        title={PLUGINS_INTRO.title}
        intro={PLUGINS_INTRO.intro}
      >
        <StockSetup />
        <TipGrid tips={PLUGIN_TIPS} label="Plugin basics" />
        <PluginTable />
        <p className="text-[14px] text-dim">{PLUGINS_INTRO.footnote}</p>
      </Section>

      <Section id="gear" tag="Gear" tagColor="var(--color-lime)" title={GEAR.title}>
        <HiChord />
      </Section>
    </>
  );
}
