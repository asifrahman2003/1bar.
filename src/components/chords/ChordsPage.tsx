/**
 * @file src/components/chords/ChordsPage.tsx
 * @author Asifur Rahman
 * @description The Chords page in the v3 layout: the page header with its views, then one screen
 * per view. Finder: the key, the seven chords and the keyboard, with "Scale or chord?" beside them.
 * Loops: the starting loops and the loop that plays. Builder: the loop builder, with the four
 * chord rhythms and the chord-length tips. Circle: the circle of thirds. Melody: the melody sketch
 * and its guide. MIDI effects: the device cards, a chain, and the rest. Scales: every scale in Live.
 * Exports ChordsPage.
 */
'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, Panel, type GuideStep, type GuideTab } from '@/components/v3';
import { useView } from '@/hooks/useView';
import {
  CHORDS_GUIDE as G,
  CHORDS_OLD_ANCHORS,
  CHORDS_ON_GRID,
  CHORDS_SECTIONS,
  CHORD_LENGTH_TIPS,
  MELODY_TIPS,
  MIDI_FX_COPY,
  type Tip,
} from '@/content/chords';
import { TipCards } from '@/components/drums/TipCards';
import { SpareSlot, useSpareRoom } from './SpareRoom';
import { KeyPanel } from './KeyPanel';
import { TabbedGuide } from './TabbedGuide';
import { ChordsPanel, KeyboardPanel } from './ChordGrid';
import { ScaleOrChordPanel } from './ScaleOrChord';
import { LoopNow, StartingLoops } from './StartingLoops';
import { LoopBuilder } from './LoopBuilder';
import { ChordsOnGrid } from './ChordsOnGrid';
import { CircleOfThirds } from './CircleOfThirds';
import { MelodySketcher } from './MelodySketcher';
import { MelodyPrinciples } from './MelodyPrinciples';
import { MelodyTests } from './MelodyTests';
import { MelodyToTrack } from './MelodyToTrack';
import { MidiChain, MidiEffectCards, MidiFxComparisons, MidiFxRest } from './MidiEffects';
import { ScaleChart, ScaleGuide } from './ScaleChart';
import { useKey } from './useKey';

const steps = (tips: readonly Tip[]): GuideStep[] =>
  tips.map((t) => ({ lead: `${t.title}.`, text: t.body }));

/**
 * One view's columns, in a box with the view's id, so links and tests can find the view. From
 * 1180px the shell makes the box a flex column that fills the screen, like the Columns in it.
 */
function View({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} className="flex min-h-0 min-w-0 flex-1 flex-col">
      {children}
    </div>
  );
}

function FinderView() {
  return (
    <Columns guide={<ScaleOrChordPanel />}>
      <KeyPanel />
      <ChordsPanel />
      <KeyboardPanel />
    </Columns>
  );
}

/**
 * Under a view's main panel, a guide topic that needs at least this much spare height to show
 * (title bar, padding and about one card). With less, the topic stays a tab in the guide column.
 */
const ROOM_FOR_TOPIC = 170;

/** The guide's tabs, without the one that moved into the spare room. */
const without = (tabs: GuideTab[], id: string, moved: boolean) =>
  moved ? tabs.filter((t) => t.id !== id) : tabs;

/**
 * Builder: the loop builder, and the rhythm guide beside it. When the builder leaves room under
 * it (wide, tall screens), the chord-length tips move there as cards.
 */
function BuilderView() {
  const [slot, room] = useSpareRoom(ROOM_FOR_TOPIC);
  const tabs: GuideTab[] = [
    {
      id: 'rhythms',
      label: G.rhythmsTab,
      heading: CHORDS_ON_GRID.title,
      children: <ChordsOnGrid />,
    },
    {
      id: 'length',
      label: G.lengthTab,
      heading: CHORDS_SECTIONS.rhythm.tipsTitle,
      steps: steps(CHORD_LENGTH_TIPS),
    },
  ];
  return (
    <Columns
      guide={
        <TabbedGuide
          key={room ? 'moved' : 'all'}
          title={G.builder}
          tabs={without(tabs, 'length', room)}
        />
      }
    >
      <LoopBuilder />
      <SpareSlot slotRef={slot}>
        {room ? (
          <Panel title={CHORDS_SECTIONS.rhythm.tipsTitle} color="var(--color-orange)" grow>
            <TipCards
              label={CHORDS_SECTIONS.rhythm.tipsTitle}
              tips={CHORD_LENGTH_TIPS}
              columns={3}
            />
          </Panel>
        ) : null}
      </SpareSlot>
    </Columns>
  );
}

/** Melody: the sketch and its guide. With room under the sketch, the tips move there as cards. */
function MelodyView() {
  const k = useKey();
  const [slot, room] = useSpareRoom(ROOM_FOR_TOPIC);
  const tabs: GuideTab[] = [
    { id: 'notes', label: G.notesTab, children: <MelodyPrinciples /> },
    {
      id: 'tips',
      label: G.tipsTab,
      heading: CHORDS_SECTIONS.melody.tipsTitle,
      steps: steps(MELODY_TIPS),
    },
    { id: 'tests', label: G.testsTab, children: <MelodyTests /> },
    { id: 'live', label: G.liveTab, children: <MelodyToTrack keyTitle={k.title} /> },
  ];
  return (
    <Columns
      guide={
        <TabbedGuide
          key={room ? 'moved' : 'all'}
          title={G.melody}
          tabs={without(tabs, 'tips', room)}
        />
      }
    >
      <MelodySketcher />
      <SpareSlot slotRef={slot}>
        {room ? (
          <Panel title={G.melodyTipsPanel} color="var(--color-green)" grow>
            <TipCards label={G.melodyTipsPanel} tips={MELODY_TIPS} columns={3} />
          </Panel>
        ) : null}
      </SpareSlot>
    </Columns>
  );
}

/**
 * MIDI effects: the device cards and a chain, with the rest of the devices beside them. With room
 * under the chain, the owner's two comparisons move there, side by side.
 */
function MidiEffectsView() {
  const [slot, room] = useSpareRoom(ROOM_FOR_TOPIC);
  const tabs: GuideTab[] = [
    { id: 'rest', label: G.restTab, children: <MidiFxRest /> },
    { id: 'compare', label: G.compareTab, children: <MidiFxComparisons /> },
  ];
  return (
    <Columns
      guide={
        <TabbedGuide
          key={room ? 'moved' : 'all'}
          title={G.midiFx}
          tabs={without(tabs, 'compare', room)}
        />
      }
    >
      <MidiEffectCards />
      <MidiChain />
      <SpareSlot slotRef={slot}>
        {room ? (
          <Panel title={MIDI_FX_COPY.comparedTitle} color="var(--color-blue)" grow>
            <MidiFxComparisons />
          </Panel>
        ) : null}
      </SpareSlot>
    </Columns>
  );
}

export function ChordsPage() {
  const view = useView();
  const router = useRouter();

  // Old one-page anchors (/chords#melody) open the view that now holds that section. The hash
  // stays, pointing at the view's own box, so a link that expects to land on it still does.
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    const target = CHORDS_OLD_ANCHORS[hash];
    if (target && (target !== view || hash !== target))
      router.replace(`/chords?view=${target}#${target}`, { scroll: false });
  }, [view, router]);

  return (
    <>
      <PageHeader />
      <View id={view}>
        {view === 'loops' ? (
          <Columns guide={<LoopNow />}>
            <StartingLoops />
          </Columns>
        ) : view === 'builder' ? (
          <BuilderView />
        ) : view === 'circle' ? (
          <CircleOfThirds />
        ) : view === 'melody' ? (
          <MelodyView />
        ) : view === 'midi-effects' ? (
          <MidiEffectsView />
        ) : view === 'scales' ? (
          <Columns guide={<ScaleGuide />}>
            <ScaleChart />
          </Columns>
        ) : (
          <FinderView />
        )}
      </View>
    </>
  );
}
