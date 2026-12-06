/**
 * @file src/components/arrange/CallResponseChart.tsx
 * @author Asifur Rahman
 * @description The call-and-response chart on the Arrange page: a phrase at 4, 8 or 16 bars drawn
 * as lanes, a "Hear it" button, and the notes each half ends on, spelled for the current key in
 * Live's octave numbers.
 */
'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { OptionButton } from '@/components/ui/OptionButton';
import {
  ANSWER_OCTAVE,
  callResponsePlaying,
  leadTonicMidi,
  stopCallResponse,
  subscribeCallResponse,
  toggleCallResponse,
} from '@/audio/callResponseDemo';
import { PHRASES, PHRASE_VIEWS, SOURCE_LABEL } from '@/content/arrange';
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
    <p className="m-0 font-mono text-[13px] text-dim">
      {PHRASES.key} {names[0]} {scale.name}: the first half ends on{' '}
      <span className="text-pink">{ending(call)}</span>, the second half ends on{' '}
      <span className="text-blue">{ending(response)}</span>, the root.
    </p>
  );
}

/**
 * Call and response at three sizes: 4 bars (2 + 2), 8 bars (4 + 4) and 16 bars (8 + 8, each 8
 * a call and a response of its own). "Hear it" plays the phrase that is drawn.
 */
export function CallResponseChart() {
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
    <div className="flex min-w-0 flex-col gap-4 rounded-[4px] border border-line bg-panel p-3 md:p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
        <div role="group" aria-label={PHRASES.pick} className="flex flex-wrap items-center gap-1.5">
          {PHRASE_VIEWS.map((v) => (
            <OptionButton key={v.size} on={v.size === size} onClick={() => pick(v.size)}>
              {v.label}
            </OptionButton>
          ))}
        </div>
        <span className="font-mono text-[12px] text-dim">{view.split}</span>
        <button
          type="button"
          aria-pressed={playing}
          aria-label={`${playing ? PHRASES.stop : PHRASES.hear}: ${view.label}`}
          onClick={() => toggleCallResponse(size)}
          className="opt ml-auto border-amber bg-transparent font-semibold whitespace-nowrap text-amber hover:border-amber"
        >
          {playing ? PHRASES.stop : PHRASES.hear}
        </button>
      </div>

      <LaneChart bars={view.size} lanes={view.lanes} label={view.ariaLabel} chartRef={chart} />

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <span className="font-mono text-[12px] tracking-[0.1em] text-blue">
          {SOURCE_LABEL.added}
        </span>
        <ul className="m-0 flex list-disc flex-col gap-1.5 p-0 pl-5 text-[15px] text-dim">
          {view.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
          <li>{PHRASES.heard}</li>
        </ul>
        <Endings size={size} />
      </div>
    </div>
  );
}
