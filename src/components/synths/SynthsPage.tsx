/**
 * @file src/components/synths/SynthsPage.tsx
 * @author Asifur Rahman
 * @description The Synths page in the v3 layout: the page header with its views, then one screen
 * per view. Playground: the four device panels, the presets and the Play it keys and loop.
 * Waveforms: the four basic waves and keys to play them. Roles: eight ways to use a synth, and two more. Live
 * instruments: Live's instruments and which synths to learn first. Synthesis: five kinds of
 * synth. Frequency map: where sounds live, and how to use the map. Exports SynthsPage.
 */
'use client';

import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, InfoGrid, Panel } from '@/components/v3';
import { useView } from '@/hooks/useView';
import {
  FREQ_TIPS,
  ROLES_COPY,
  SYNTH_COPY,
  SYNTH_TYPES_NOTE,
  SYNTH_VIEW_COPY,
} from '@/content/synths';
import { FrequencyMap } from './FrequencyMap';
import { InstrumentCards } from './InstrumentCards';
import { LearnFirst } from './LearnFirst';
import { PlayKeys, SynthKeys } from './PlayKeys';
import { MoreRoles, RoleCards } from './RoleCards';
import { SynthModules, SynthPresets } from './SynthModules';
import { SynthTypesTable } from './SynthTypesTable';
import { WaveCards } from './WaveCards';

const INTRO = 'max-w-[90ch] text-[14px] leading-relaxed text-pretty text-dim';
const NOTE = 'max-w-[90ch] text-[13.5px] leading-relaxed text-pretty text-dim';

/**
 * The playground: the presets and the four device panels share the spare height, and the Play it
 * panel runs under them, so the keys sit right under the knobs.
 */
function PlaygroundView() {
  return (
    <Columns>
      <div className="grid gap-2 min-[1180px]:min-h-0 min-[1180px]:flex-1 min-[1180px]:grid-cols-[132px_minmax(0,1fr)] min-[1400px]:grid-cols-[170px_minmax(0,1fr)] min-[1180px]:grid-rows-[minmax(0,1fr)]">
        <SynthPresets />
        <SynthModules />
      </div>
      <PlayKeys className="flex-none" />
    </Columns>
  );
}

export function SynthsPage() {
  const view = useView();
  const { waves, roles, types, freq } = SYNTH_COPY;

  return (
    <>
      <PageHeader />
      {view === 'waveforms' ? (
        <Columns>
          <Panel title={waves.title} color="var(--color-amber)" grow>
            <p className={INTRO}>{waves.intro}</p>
            <WaveCards />
          </Panel>
          {/* Keys under the waves, so a wave you pick can be played, not only heard once. */}
          <Panel
            title={SYNTH_VIEW_COPY.waves.keysTitle}
            color="var(--color-amber)"
            className="flex-none"
            scroll={false}
          >
            <div className="grid items-center gap-3 min-[900px]:grid-cols-[minmax(0,560px)_minmax(0,1fr)] min-[900px]:gap-5">
              <SynthKeys className="min-[760px]:h-[104px]" />
              <p className={NOTE}>{SYNTH_VIEW_COPY.waves.keysNote}</p>
            </div>
          </Panel>
        </Columns>
      ) : view === 'roles' ? (
        <Columns
          guide={
            <Panel title={SYNTH_VIEW_COPY.roles.moreTitle} color="var(--color-pink)" grow>
              <MoreRoles />
              <p className="border-t border-line pt-2.5 text-[13.5px] leading-relaxed text-pretty text-dim">
                {ROLES_COPY.note}
              </p>
              <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
                {SYNTH_VIEW_COPY.roles.suite}
              </p>
            </Panel>
          }
        >
          <Panel title={roles.title} color="var(--color-pink)" grow>
            <p className={INTRO}>{roles.intro}</p>
            <RoleCards />
          </Panel>
        </Columns>
      ) : view === 'live-instruments' ? (
        <Columns guide={<LearnFirst />}>
          <InstrumentCards />
        </Columns>
      ) : view === 'synthesis' ? (
        <Columns>
          <Panel title={types.title} color="var(--color-green)" grow>
            <p className={INTRO}>{types.intro}</p>
            <SynthTypesTable />
            <p className={NOTE}>{SYNTH_TYPES_NOTE}</p>
          </Panel>
        </Columns>
      ) : view === 'frequency-map' ? (
        <Columns>
          {/* The map keeps its own shape; the tips under it take the rest of the height. */}
          <Panel title={freq.title} color="var(--color-blue)" className="flex-none" scroll={false}>
            <p className={INTRO}>{freq.intro}</p>
            <FrequencyMap />
          </Panel>
          <Panel title={SYNTH_VIEW_COPY.freq.tipsTitle} color="var(--color-blue)" grow>
            <InfoGrid cards={FREQ_TIPS} minColumn={240} />
          </Panel>
        </Columns>
      ) : (
        <PlaygroundView />
      )}
    </>
  );
}
