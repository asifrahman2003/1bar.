/**
 * @file src/components/bass/BassPage.tsx
 * @author Asifur Rahman
 * @description The Bass page in the v3 layout: the page header with its views, then one screen
 * per view. Builder: patterns and your bass notes · the bassline builder · a guide. Notes: the four bass
 * notes in your key and the tips. Kick and bass: the kick and bass lanes to play, and the tips.
 * Sounds: the sound picker, the sound tips and how to layer a bass in Live. Mix: the lanes with
 * the duck, and the bass mix checklist. Exports BassPage.
 */
'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import {
  Callout,
  Columns,
  Guide,
  GuideSteps,
  InfoGrid,
  Label,
  Panel,
  StepCards,
  type GuideStep,
} from '@/components/v3';
import { useView } from '@/hooks/useView';
import {
  BASS_LAYER_STEPS,
  BASS_MIX_STEPS,
  BASS_NOTE_CARDS,
  BASS_SOUND_CARDS,
  BASS_VIEW_COPY as COPY,
  KICK_BASS_CARDS,
  type InfoCard,
} from '@/content/bass';
import { BassBuilder } from './BassBuilder';
import { BassControls } from './BassControls';
import { BassListen } from './BassListen';
import { BassPatterns } from './BassPatterns';
import { BassRoleList, BassRoles } from './BassRoles';
import { BassSoundPanel } from './BassSound';

const steps = (cards: readonly InfoCard[]): GuideStep[] =>
  cards.map((c) => ({ lead: `${c.title}.`, text: c.body }));

const LINK = 'text-amber-text underline underline-offset-2 hover:text-amber';

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={LINK}>
      {children}
    </Link>
  );
}

/** The builder view: the browser (patterns, sound), the builder, and a guide. */
function BuilderView() {
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState(-1);
  return (
    <Columns
      browser={
        <>
          {/* The presets keep their height; the bass notes, which are also the grid's colour
              key, take the rest of the column. */}
          <BassPatterns onPick={() => setSelected(-1)} />
          <Panel title={COPY.notes.rolesTitle} color="var(--color-orange)" grow>
            <BassRoleList />
          </Panel>
        </>
      }
      guide={
        <Guide
          title={COPY.builder.guide}
          tabs={[
            {
              id: 'notes',
              label: 'Notes',
              heading: COPY.notes.cardsTitle,
              steps: steps(BASS_NOTE_CARDS),
            },
            {
              id: 'kick',
              label: 'Kick',
              heading: COPY.kick.listenTitle,
              steps: steps(KICK_BASS_CARDS),
            },
            {
              id: 'sound',
              label: 'Sound',
              heading: COPY.sounds.cardsTitle,
              steps: steps(BASS_SOUND_CARDS),
            },
          ]}
        />
      }
    >
      <BassBuilder
        editing={editing}
        onEditing={setEditing}
        selected={selected}
        onSelect={setSelected}
      />
    </Columns>
  );
}

export function BassPage() {
  const view = useView();

  return (
    <>
      <PageHeader />
      {view === 'notes' ? (
        <Columns>
          <Panel
            title={COPY.notes.rolesTitle}
            color="var(--color-yellow)"
            className="flex-none"
            scroll={false}
          >
            <p className="max-w-[80ch] text-[14px] leading-relaxed text-pretty text-dim">
              {COPY.notes.rolesIntro}
            </p>
            <BassRoles />
          </Panel>
          <Panel title={COPY.notes.cardsTitle} color="var(--color-yellow)" grow>
            <InfoGrid cards={BASS_NOTE_CARDS} />
          </Panel>
        </Columns>
      ) : view === 'kick-and-bass' ? (
        <Columns>
          <BassListen title={COPY.kick.listenTitle} intro={COPY.kick.listenIntro}>
            <p className="text-[13.5px] text-dim">
              {COPY.kick.gridLead}{' '}
              <TextLink href={COPY.kick.gridLink.href}>{COPY.kick.gridLink.label}</TextLink>.
            </p>
          </BassListen>
          <Panel title={COPY.kick.cardsTitle} grow>
            <InfoGrid cards={KICK_BASS_CARDS} />
          </Panel>
        </Columns>
      ) : view === 'sounds' ? (
        <Columns
          guide={
            <Panel title={COPY.sounds.layerTitle} color="var(--color-violet)" grow>
              <GuideSteps steps={BASS_LAYER_STEPS} />
              <Callout label="On the Synths page">
                <TextLink href={COPY.sounds.synthsLink.href}>
                  {COPY.sounds.synthsLink.label}
                </TextLink>
              </Callout>
            </Panel>
          }
        >
          <BassSoundPanel title={COPY.sounds.hearTitle} intro={COPY.sounds.hearIntro}>
            <BassControls />
          </BassSoundPanel>
          <Panel title={COPY.sounds.cardsTitle} color="var(--color-violet)" grow>
            <InfoGrid cards={BASS_SOUND_CARDS} />
          </Panel>
        </Columns>
      ) : view === 'mix' ? (
        <Columns>
          <BassListen title={COPY.mix.listenTitle} intro={COPY.mix.listenIntro} />
          {/* The chain and the checks share one panel and one card size; cards keep the height
              of their text and any spare height stays at the bottom of the panel. */}
          <Panel title={COPY.mix.checklistTitle} color="var(--color-green)" grow>
            <p className="max-w-[80ch] text-[14px] leading-relaxed text-pretty text-dim">
              {COPY.mix.checklistIntro}
            </p>
            <Label>{COPY.mix.chainLabel}</Label>
            <StepCards
              steps={BASS_MIX_STEPS.slice(0, COPY.mix.chainLength)}
              layout="row"
              minColumn={190}
            />
            <Label>{COPY.mix.checksTitle}</Label>
            <StepCards
              steps={BASS_MIX_STEPS.slice(COPY.mix.chainLength)}
              layout="row"
              minColumn={190}
              start={COPY.mix.chainLength + 1}
            />
          </Panel>
        </Columns>
      ) : (
        <BuilderView />
      )}
    </>
  );
}
