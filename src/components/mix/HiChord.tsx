/**
 * @file src/components/mix/HiChord.tsx
 * @author Asifur Rahman
 * @description The Hardware view of the Mix page: HiChord, what it is and its features, and five
 * steps for using it with Live as a row of cards under the seven buttons. Exports HiChordIntro
 * and HiChordSteps.
 */

import type { CSSProperties } from 'react';
import { Callout, Panel, StepCards, evenColumns } from '@/components/v3';
import { GEAR, MIX_COPY } from '@/content/mix';

const STEPS = GEAR.steps.map((s) => ({ lead: s.title, text: s.text }));

/** HiChord: what it is, and its features as readout tiles. */
export function HiChordIntro() {
  const cols = evenColumns(GEAR.chips.length, 5);
  return (
    <Panel
      title={GEAR.heading}
      color="var(--color-lime)"
      meta={<span className="max-[759px]:hidden">{GEAR.kicker}</span>}
      className="flex-none"
      scroll={false}
    >
      <p className="text-[14px] leading-relaxed text-pretty text-dim">{GEAR.body}</p>
      <Callout label={MIX_COPY.gearTip}>{GEAR.highlight}</Callout>
      <ul
        aria-label="HiChord features"
        className="grid grid-cols-2 gap-2 min-[760px]:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
        style={{ '--cols': cols } as CSSProperties}
      >
        {GEAR.chips.map((c) => (
          <li
            key={c}
            className="rounded border border-line bg-lcd px-3 py-2 text-center max-[759px]:last:odd:col-span-2 font-mono text-[13px] font-semibold whitespace-nowrap text-ink shadow-[inset_0_1px_2px_rgb(0_0_0/0.5)]"
          >
            {c}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/**
 * Five steps for using HiChord with Live, as one row of cards under the buttons (like a short
 * device chain), so the view reads top to bottom with no empty column beside it.
 */
export function HiChordSteps() {
  return (
    <Panel
      title={MIX_COPY.gearStepsTitle}
      color="var(--color-lime)"
      className="flex-initial"
      bodyClassName="pb-3"
    >
      <StepCards steps={STEPS} layout="row" minColumn={200} />
    </Panel>
  );
}
