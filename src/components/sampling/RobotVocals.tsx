/**
 * @file src/components/sampling/RobotVocals.tsx
 * @author Asifur Rahman
 * @description The Robot vocals view of the Sampling page, from the "Robot vocals" study guide
 * note: the three robot sounds, how a vocoder works with its steps, hard pitch correction and
 * ways to make it more machine, and a guide panel with a recipe, the keys and a link to the note. Exports RobotVocalsView.
 */
'use client';

import Link from 'next/link';
import {
  Callout,
  Columns,
  GuideSteps,
  KeyTable,
  Label,
  Panel,
  Rich,
  type GuideStep,
} from '@/components/v3';
import { TileGrid } from '@/components/v3/TileGrid';
import { ROBOT_VOCALS as R, SAMPLING_VIEW_COPY, type RobotStep } from '@/content/sampling';

const LINK = 'text-amber-text underline underline-offset-2 hover:text-amber';

/** Steps whose text bolds the key phrases marked **like this** in the data. */
const rich = (steps: readonly RobotStep[]): GuideStep[] =>
  steps.map((s) => ({ lead: s.lead, text: <Rich text={s.text} /> }));

/** Voice + synth → Vocoder, as three tiles with a colour strip each. */
function VocoderDiagram() {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{R.diagramLabel}</Label>
      <TileGrid as="ol" label={R.diagramLabel} count={R.diagram.length} max={3} minTile={130}>
        {R.diagram.map((s, i) => (
          <li
            key={s.title}
            className="flex min-w-0 flex-col overflow-hidden rounded border border-line bg-inset/60"
          >
            <span aria-hidden="true" className="h-1" style={{ background: s.color }} />
            <span className="flex flex-col gap-0.5 px-3 py-2.5">
              <span className="font-mono text-[10.5px] tracking-[0.06em] whitespace-nowrap text-faint uppercase">
                {i + 1} · {s.kicker}
              </span>
              <span className="text-[14px] font-semibold whitespace-nowrap text-ink">
                {s.title}
              </span>
              <span className="text-[13px] leading-snug text-pretty text-dim">{s.text}</span>
            </span>
          </li>
        ))}
      </TileGrid>
    </div>
  );
}

export function RobotVocalsView() {
  return (
    <Columns
      guide={
        <Panel title={SAMPLING_VIEW_COPY.robot.guideTitle} color="var(--color-violet)" grow>
          <h3 className="text-[15px] font-semibold text-ink">{R.recipeTitle}</h3>
          <GuideSteps steps={rich(R.recipe)} />
          <h3 className="text-[15px] font-semibold text-ink">{R.keysTitle}</h3>
          <KeyTable keys={R.keys} title={R.keysTitle} />
          <Callout label="Notes">
            <Link href={R.noteLink.href} className={LINK}>
              {R.noteLink.label}
            </Link>
          </Callout>
        </Panel>
      }
    >
      <Panel
        title={R.title}
        color="var(--color-violet)"
        meta={R.meta}
        className="flex-none"
        scroll={false}
      >
        <p className="max-w-[90ch] text-[14px] leading-relaxed text-pretty text-dim">{R.intro}</p>
        <TileGrid as="ul" label={R.soundsTitle} count={R.sounds.length} max={3} minTile={200}>
          {R.sounds.map((s) => (
            <li
              key={s.lead}
              className="flex min-w-0 flex-col gap-1 rounded border border-line bg-inset/60 px-3.5 py-3"
            >
              <h3 className="text-[14px] font-semibold whitespace-nowrap text-ink">
                {s.lead.replace(/\.$/, '')}
              </h3>
              <p className="text-[13.5px] leading-relaxed text-pretty text-dim">
                <Rich text={s.text} />
              </p>
            </li>
          ))}
        </TileGrid>
        <p className="text-[13px] text-faint">{R.tip}</p>
      </Panel>

      {/* Two how-tos side by side; they share the rest of the height and scroll inside. */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 min-[1180px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Panel title={R.vocoderTitle} color="var(--color-violet)">
          <VocoderDiagram />
          <GuideSteps steps={rich(R.vocoder)} />
          <Callout label={R.quickTitle}>
            <b className="font-semibold">{R.quick.lead}</b> <Rich text={R.quick.text} />
          </Callout>
        </Panel>
        <Panel title={R.pitchTitle} color="var(--color-violet)">
          <GuideSteps steps={rich(R.pitch)} />
          <h3 className="pt-1 text-[14px] font-semibold text-ink">{R.machineTitle}</h3>
          <GuideSteps steps={rich(R.machine)} />
        </Panel>
      </div>
    </Columns>
  );
}
