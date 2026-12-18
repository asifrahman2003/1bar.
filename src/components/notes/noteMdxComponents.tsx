/**
 * @file src/components/notes/noteMdxComponents.tsx
 * @author Asifur Rahman
 * @description How a note's Markdown renders: each `##` is a numbered section heading with an
 * anchor, a numbered list becomes lettered steps (a, b, c) and a bulleted list the same rows with
 * bullets. Exports `noteMdxComponents`, the MDX component map, which also makes every note figure
 * available to the MDX by name.
 *
 * Section numbers and step letters come from CSS counters (see "Notes" in globals.css) so the
 * Markdown can stay plain. Class names are prefixed `notes-` to keep them scoped.
 */

import type { MDXComponents } from 'mdx/types';
import { Children, isValidElement, type ReactNode } from 'react';
import { headingId } from '@/content/notes/meta';
import {
  HarmonicsDiagram,
  HeadroomDiagram,
  PanDiagram,
  PhaseDiagram,
  SampleRateDiagram,
  WaveDiagram,
} from './AudioDiagrams';
import {
  AltitudeDiagram,
  AmplitudeDiagram,
  EnvelopeShapes,
  FilterStrainer,
  FrequencyDiagram,
  KeyTrackingDiagram,
  LfoDiagram,
  LfoTargets,
  ModulationIcons,
  OscillatorVoices,
  TimbreDiagram,
} from './SynthConceptDiagrams';
import { ResonanceDiagram } from './ResonanceDiagram';
import { DrumRecipes } from './DrumRecipes';
import { FilterExplorer } from './FilterExplorer';
import {
  AttackReleaseDiagram,
  CompressorDiagram,
  EqShapesDiagram,
  HighPassGuideDiagram,
  MaskingDiagram,
  ParallelCompressionDiagram,
  PolarPatternsDiagram,
  PredelayDiagram,
  ReverbDelayDiagram,
  SaturationDiagram,
  SignalFlowDiagram,
} from './EngineeringDiagrams';
import {
  EqDisplayDiagram,
  EqEightMapDiagram,
  EqExamplesDiagram,
  EqTypeChooserDiagram,
  FrequencyBandsDiagram,
  QAndSlopeDiagram,
  SpectrumMapDiagram,
} from './EqDiagrams';
import {
  CorrelationDiagram,
  DrumRackDiagram,
  GenreGroovesDiagram,
  GenreStructuresDiagram,
  GenreTempoDiagram,
  LoudnessWindowsDiagram,
  MeterBarDiagram,
} from './GuideDiagrams';
import {
  DitherDiagram,
  EqualLoudnessDiagram,
  FaderRideDiagram,
  GainStagingDiagram,
  HeadroomScaleDiagram,
  TruePeakDiagram,
} from './LevelDiagrams';
import {
  CombFilterDiagram,
  MidSideDiagram,
  PhaseShiftDiagram,
  ProximityDiagram,
  ThreeToOneDiagram,
} from './MicPhaseDiagrams';
import { LayerBandsDiagram, LayerTimeDiagram } from './LayeringDiagrams';
import { Live13Cards, Live13Timeline } from './Live13Diagrams';
import {
  AnalogRoutingDiagram,
  CollisionStructureDiagram,
  CyclingEnvelopeDiagram,
  ExciterTypesDiagram,
  FmDepthDiagram,
  LiveSynthJobs,
  LiveSynthMap,
  MeldEnginesDiagram,
  OperatorAlgorithmsDiagram,
  ResonatorTypesDiagram,
  SynthFlow,
  WavetableRoutingDiagram,
  WavetableStackDiagram,
} from './LiveSynthDiagrams';
import { PackCards, PackMap } from './PackDiagrams';
import { PadEnvelopeDiagram, PadSpaceDiagram, PadVoicingDiagram } from './PadDiagrams';
import {
  CompingDiagram,
  ReampingDiagram,
  RingingOutDiagram,
  RoomToneDiagram,
  StudioTermsMap,
} from './SessionDiagrams';
import { PhrasePlacementDiagram, SpeechChainDiagram, TelephoneEqDiagram } from './SpeechDiagrams';
import { SuiteDeviceCards, SuiteMap } from './SuiteDiagrams';
import { Envelope, EnvelopeStage, SignalPath } from './SynthDiagrams';
import { StabDiagram } from './StabDiagram';
import { MonoPolyDiagram, PartGuideTable, UnisonDiagram } from './SynthWordsDiagrams';
import {
  AudioVsMidiDiagram,
  BufferSizeDiagram,
  FileSizeDiagram,
  IsolateWithEqDiagram,
  PhraseDiagram,
  SidechainDiagram,
  SpeakerTriangleDiagram,
} from './StudioDiagrams';
import {
  ArrangementDiagram,
  BassDiagram,
  BeatGridDiagram,
  HouseStackDiagram,
  MixMovesDiagram,
  SaveAndStemsDiagram,
  SimplerModesDiagram,
  VocalChainDiagram,
} from './TrackDiagrams';
import { BuildMapDiagram, GapDiagram, SnareRollDiagram, SpaceDiagram } from './TensionDiagrams';
import { VocoderDiagram } from './VocoderDiagram';
import { More } from './More';
import { Terms } from './Terms';
import { DeviceLink } from '@/components/devices/DeviceLink';

const list = 'notes-steps m-0 list-none p-0 [counter-reset:notes-step]';

/** The plain text of a heading's children, for its anchor id. */
function textOf(node: ReactNode): string {
  return Children.toArray(node)
    .map((c) =>
      typeof c === 'string' || typeof c === 'number'
        ? String(c)
        : isValidElement<{ children?: ReactNode }>(c)
          ? textOf(c.props.children)
          : '',
    )
    .join('');
}

export const noteMdxComponents: MDXComponents = {
  // The id matches the "On this page" outline, which reads the same heading from the source.
  h2: ({ children }) => (
    <h2 id={headingId(textOf(children))} className="notes-h2">
      {children}
    </h2>
  ),
  p: ({ children }) => (
    <p className="m-0 max-w-[80ch] text-[15px] leading-relaxed text-dim">{children}</p>
  ),
  ol: ({ children }) => (
    // role="list" keeps list semantics in Safari, which drops them with list-style: none.
    <ol role="list" className={`${list} [--notes-marker:counter(notes-step,lower-alpha)]`}>
      {children}
    </ol>
  ),
  ul: ({ children }) => (
    <ul role="list" className={`${list} [--notes-marker:'•']`}>
      {children}
    </ul>
  ),
  li: ({ children }) => (
    <li className="flex gap-3 border-t border-line py-2.5 text-[15px] leading-relaxed text-dim [counter-increment:notes-step] before:w-[22px] before:flex-none before:pt-0.5 before:font-mono before:text-[11px] before:text-faint before:content-(--notes-marker)">
      <span className="min-w-0 max-w-[90ch]">{children}</span>
    </li>
  ),
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
  a: ({ href, children }) => (
    <a href={href} className="text-amber underline-offset-2 hover:underline">
      {children}
    </a>
  ),
  // `<Hl>key phrase</Hl>`: the line to remember. `.hl` sets the mark's background and colour.
  Hl: ({ children }: { children?: ReactNode }) => <mark className="hl">{children}</mark>,
  // `<More title="…">…</More>`: reference detail folded away behind its title.
  More,
  // `<Terms label="…">` around a "**Term.** text" list: shows it as a term table.
  Terms,
  // `<DeviceLink device="analog" />`: a card linking to the device's guide on /devices.
  DeviceLink,
  SignalPath,
  VocoderDiagram,
  Envelope,
  EnvelopeStage,
  WaveDiagram,
  HarmonicsDiagram,
  HeadroomDiagram,
  SampleRateDiagram,
  PanDiagram,
  PhaseDiagram,
  AmplitudeDiagram,
  AltitudeDiagram,
  FrequencyDiagram,
  OscillatorVoices,
  FilterStrainer,
  TimbreDiagram,
  EnvelopeShapes,
  LfoDiagram,
  LfoTargets,
  ModulationIcons,
  KeyTrackingDiagram,
  BeatGridDiagram,
  HouseStackDiagram,
  BassDiagram,
  SimplerModesDiagram,
  ArrangementDiagram,
  VocalChainDiagram,
  MixMovesDiagram,
  SaveAndStemsDiagram,
  SidechainDiagram,
  PhraseDiagram,
  IsolateWithEqDiagram,
  FileSizeDiagram,
  AudioVsMidiDiagram,
  BufferSizeDiagram,
  SpeakerTriangleDiagram,
  MeterBarDiagram,
  LoudnessWindowsDiagram,
  CorrelationDiagram,
  DrumRecipes,
  DrumRackDiagram,
  GenreTempoDiagram,
  GenreGroovesDiagram,
  GenreStructuresDiagram,
  SuiteMap,
  SuiteDeviceCards,
  SignalFlowDiagram,
  EqShapesDiagram,
  FrequencyBandsDiagram,
  EqDisplayDiagram,
  QAndSlopeDiagram,
  SpectrumMapDiagram,
  EqEightMapDiagram,
  EqTypeChooserDiagram,
  EqExamplesDiagram,
  CompressorDiagram,
  ReverbDelayDiagram,
  SaturationDiagram,
  MaskingDiagram,
  PolarPatternsDiagram,
  HighPassGuideDiagram,
  AttackReleaseDiagram,
  ParallelCompressionDiagram,
  PredelayDiagram,
  GainStagingDiagram,
  HeadroomScaleDiagram,
  FaderRideDiagram,
  EqualLoudnessDiagram,
  TruePeakDiagram,
  DitherDiagram,
  PhaseShiftDiagram,
  CombFilterDiagram,
  ThreeToOneDiagram,
  ProximityDiagram,
  MidSideDiagram,
  CompingDiagram,
  RoomToneDiagram,
  ReampingDiagram,
  RingingOutDiagram,
  StudioTermsMap,
  PackMap,
  PackCards,
  Live13Timeline,
  Live13Cards,
  BuildMapDiagram,
  SnareRollDiagram,
  GapDiagram,
  SpaceDiagram,
  PadEnvelopeDiagram,
  PadVoicingDiagram,
  PadSpaceDiagram,
  SpeechChainDiagram,
  PhrasePlacementDiagram,
  TelephoneEqDiagram,
  LiveSynthMap,
  LiveSynthJobs,
  SynthFlow,
  AnalogRoutingDiagram,
  WavetableRoutingDiagram,
  CollisionStructureDiagram,
  CyclingEnvelopeDiagram,
  OperatorAlgorithmsDiagram,
  FmDepthDiagram,
  WavetableStackDiagram,
  MeldEnginesDiagram,
  ResonatorTypesDiagram,
  ExciterTypesDiagram,
  ResonanceDiagram,
  FilterExplorer,
  MonoPolyDiagram,
  UnisonDiagram,
  PartGuideTable,
  StabDiagram,
  LayerTimeDiagram,
  LayerBandsDiagram,
};
