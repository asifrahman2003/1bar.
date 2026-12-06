/**
 * @file src/components/notes/noteMdxComponents.tsx
 * @author Asifur Rahman
 * @description How a note's Markdown renders. A numbered list becomes the numbered step panel; a
 * bulleted list becomes the same panel with bullets. Exports `noteMdxComponents`, the MDX
 * component map, which also makes every note figure available to the MDX by name.
 *
 * Numbers come from a CSS counter so the Markdown can stay plain. Class names are prefixed `notes-`
 * to keep them scoped.
 */

import type { MDXComponents } from 'mdx/types';
import type { ReactNode } from 'react';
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
import { DeviceMap, ResonanceDiagram } from './DeviceMapDiagrams';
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
  EqExampleDiagram,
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

const list =
  'notes-steps m-0 list-none overflow-hidden rounded-[4px] border border-line bg-panel p-0 [counter-reset:notes-step]';

export const noteMdxComponents: MDXComponents = {
  h2: ({ children }) => <h2 className="mt-6 text-[24px] first:mt-0">{children}</h2>,
  p: ({ children }) => <p className="m-0 max-w-[62ch] text-[16px] text-dim">{children}</p>,
  ol: ({ children }) => (
    // role="list" keeps list semantics in Safari, which drops them with list-style: none.
    <ol role="list" className={`${list} [--notes-marker:counter(notes-step)]`}>
      {children}
    </ol>
  ),
  ul: ({ children }) => (
    <ul role="list" className={`${list} [--notes-marker:'•']`}>
      {children}
    </ul>
  ),
  li: ({ children }) => (
    <li className="flex gap-3.5 border-b border-line px-4 py-3 text-dim [counter-increment:notes-step] last:border-b-0 before:min-w-[2ch] before:flex-none before:font-mono before:font-bold before:text-amber before:content-(--notes-marker)">
      <span className="min-w-0">{children}</span>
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
  EqExampleDiagram,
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
  DeviceMap,
  ResonanceDiagram,
  FilterExplorer,
  MonoPolyDiagram,
  UnisonDiagram,
  PartGuideTable,
  StabDiagram,
};
