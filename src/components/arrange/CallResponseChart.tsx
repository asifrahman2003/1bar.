/**
 * @file src/components/arrange/CallResponseChart.tsx
 * @author Asifur Rahman
 * @description The call-and-response chart on the Arrange page: a phrase at 4, 8 or 16 bars drawn
 * as lanes, a "Hear it" button, and the notes each half ends on, spelled for the current key in
 * Live's octave numbers.
 */
'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Label, Panel, Segmented } from '@/components/v3';
import {
  ANSWER_OCTAVE,
  callResponsePlaying,
  leadTonicMidi,
  stopCallResponse,
  subscribeCallResponse,
  toggleCallResponse,
} from '@/audio/callResponseDemo';
import { CALL_RESPONSE, PHRASES, PHRASE_VIEWS } from '@/content/arrange';
import { useTransport } from '@/store/transport';
import { midiLabel, scaleNoteNames } from '@/theory/notes';
import {
  degreeMidi,
  notesIn,
  phraseMelody,
  phraseParts,
  type PhraseSize,
  type Span,
} from '@/theory/phrase';
import { SCALES } from '@/theory/scales';
import { HearButton, SourceTag } from './Cards';
import { LaneChart, usePlayhead } from './LaneChart';

/** The notes the call and the response end on, spelled for the page key, in Live's octaves. */
function Endings({ size }: { size: PhraseSize }) {
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const scale = SCALES[scaleIndex];
  if (!scale) return null;
  const names = scaleNoteNames(root, scale.intervals);
  const melody = phraseMelody(size);
  const [call, response] = phraseParts(size);
  if (!call || !response) return null;
  // The last note of a span, named for the key, in the octave of the sound that plays it.
  const ending = (span: Span): string => {
    const last = notesIn(melody, span).at(-1);
    if (!last) return '';
    const base = leadTonicMidi(root) + (last.role === 'response' ? ANSWER_OCTAVE : 0);
    const name = names[last.degree % names.length] ?? '';
    return midiLabel(degreeMidi(base, scale.intervals, last.degree), name);
  };
  return (
    <p className="text-[13px] leading-relaxed text-pretty text-dim">
      {PHRASES.key} {names[0]} {scale.name}: the first half ends on{' '}
      <span className="font-mono font-semibold whitespace-nowrap text-pink">{ending(call)}</span>,
      the second half ends on{' '}
      <span className="font-mono font-semibold whitespace-nowrap text-blue">
        {ending(response)}
      </span>
      , the root.
    </p>
  );
}

/**
 * Call and response at three sizes: 4 bars (2 + 2), 8 bars (4 + 4) and 16 bars (8 + 8, each 8
 * a call and a response of its own). "Hear it" plays the phrase that is drawn.
 */
export function CallResponseChart({ className }: { className?: string }) {
  const [size, setSize] = useState<PhraseSize>(4);
  const now = useSyncExternalStore(subscribeCallResponse, callResponsePlaying, () => null);
  const chart = useRef<HTMLDivElement>(null);
  const playing = now === size;
  const view = PHRASE_VIEWS.find((v) => v.size === size) ?? PHRASE_VIEWS[0]!;

  // Leaving the page stops the sound.
  useEffect(() => stopCallResponse, []);
  usePlayhead(chart, playing);

  const pick = (next: PhraseSize) => {
    // Changing the length stops the sound: the chart must match what you hear.
    if (now !== null && now !== 'combined') stopCallResponse();
    setSize(next);
  };

  return (
    <Panel
      title={CALL_RESPONSE.title}
      color="var(--color-pink)"
      meta={view.split}
      className={className}
      scroll={false}
    >
      <p className="max-w-[80ch] text-[14px] leading-relaxed text-pretty text-dim">
        {CALL_RESPONSE.intro}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
        <div className="flex items-center gap-2.5">
          <Label>{PHRASES.pick}</Label>
          <Segmented
            label={PHRASES.pick}
            size="sm"
            items={PHRASE_VIEWS.map((v) => ({ value: v.size, label: v.label }))}
            value={size}
            onChange={pick}
          />
        </div>
        <HearButton
          primary
          playing={playing}
          onClick={() => toggleCallResponse(size)}
          play={PHRASES.hear}
          stop={PHRASES.stop}
          name={view.label}
        />
      </div>

      <LaneChart bars={view.size} lanes={view.lanes} label={view.ariaLabel} chartRef={chart} />

      <div className="flex flex-col gap-1.5 border-t border-line pt-3">
        <SourceTag source="added" />
        <ul className="flex list-disc flex-col gap-1 pl-5 text-[13.5px] leading-relaxed text-pretty text-dim marker:text-faint">
          {view.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
          <li>{PHRASES.heard}</li>
        </ul>
        <Endings size={size} />
      </div>
    </Panel>
  );
}
