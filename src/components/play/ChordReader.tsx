/**
 * @file src/components/play/ChordReader.tsx
 * @author Asifur Rahman
 * @description The Play page's reader: connect a MIDI instrument, then see the chord you hold
 * named in the transport's key, its roman numeral, whether it belongs to the key, the notes on a
 * keyboard, and the seven chords of the key with yours lit. Exports ChordReader.
 *
 * It reads held notes from the `useMidiInput` store, which the header's connection fills; the
 * naming is pure theory in `src/theory/chordDetect.ts`.
 */
'use client';

import { useSyncExternalStore } from 'react';
import { Panel } from '@/components/ui/Panel';
import { Keyboard, keyboardSpan } from '@/components/chords/Keyboard';
import { previewChord } from '@/audio/engine';
import { PLAY_COPY as C } from '@/content/play';
import { connectMidi, midiSupported } from '@/lib/midiConnection';
import { useMidiInput } from '@/store/midiInput';
import { useTransport } from '@/store/transport';
import { SCALES } from '@/theory/scales';
import { ROOT_NAMES, midiLabel, noteNameInKey, pc, scaleNoteNames } from '@/theory/notes';
import { diatonicChords } from '@/theory/chords';
import {
  chordInKey,
  chordNumeral,
  chordSymbol,
  detectChord,
  intervalName,
} from '@/theory/chordDetect';

const noSubscribe = () => () => {};

/** C2 to B3, the Chords page keyboard, until notes outside it are played. */
const HOME_RANGE = [48, 71];

export function ChordReader() {
  const supported = useSyncExternalStore(noSubscribe, midiSupported, () => true);
  const status = useMidiInput((s) => s.status);
  const deviceCount = useMidiInput((s) => s.devices.length);
  const held = useMidiInput((s) => s.held);
  const root = useTransport((s) => s.root);
  const scaleIndex = useTransport((s) => s.scaleIndex);
  const scale = SCALES[scaleIndex] ?? SCALES[0]!;
  // Written as on the Chords page: the key's own spelling of the root, then the scale.
  const keyName = `${scaleNoteNames(root, scale.intervals)[0] ?? ROOT_NAMES[root]} ${scale.name}`;
  const name = (n: number) => noteNameInKey(n, root, scale.intervals);

  if (!supported) {
    return (
      <Panel title="Your instrument" color="var(--color-lime)">
        <p className="text-[15px] text-dim">{C.unsupported}</p>
      </Panel>
    );
  }

  if (status !== 'ready') {
    return (
      <Panel title="Your instrument" color="var(--color-lime)">
        <div className="flex flex-col items-start gap-3">
          <p className="text-[15px] text-dim">{C.connectIntro}</p>
          <button
            type="button"
            className="btn-primary"
            disabled={status === 'asking'}
            onClick={() => void connectMidi()}
          >
            {C.connect}
          </button>
          {status === 'denied' ? (
            <p className="text-[14px] text-orange">
              Your browser blocked MIDI. Allow it in this site&apos;s settings (the icon left of the
              address), then try again.
            </p>
          ) : null}
        </div>
      </Panel>
    );
  }

  const chord = detectChord(held);
  const inKey = chord ? chordInKey(held, root, scale.intervals) : false;
  const keyChords = scale.intervals.length === 7 ? diatonicChords(root, scale) : [];
  const span = keyboardSpan([...HOME_RANGE, ...held]);
  const highlight = new Map(held.map((n) => [n, name(n)]));

  let headline: string = C.waiting;
  let sub: string | null = null;
  if (chord) {
    headline = chordSymbol(chord, name);
    sub = chordNumeral(chord, root);
  } else if (held.length === 1) {
    headline = midiLabel(held[0]!, name(held[0]!));
    sub = C.oneNote;
  } else if (held.length === 2 && pc(held[1]! - held[0]!) !== 0) {
    headline = intervalName(held[0]!, held[1]!);
    sub = C.twoNotes;
  } else if (held.length > 0) {
    headline = held.map((n) => name(n)).join(' ');
    sub = null;
  }

  return (
    <div className="flex flex-col gap-5">
      <Panel
        title="What you are playing"
        color="var(--color-lime)"
        meta={deviceCount === 0 ? null : keyName}
      >
        {deviceCount === 0 ? (
          <p className="text-[15px] text-dim">{C.noDevices}</p>
        ) : (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
              <p
                aria-live="polite"
                data-testid="play-chord"
                className={`font-display text-[44px] leading-none font-medium tracking-[-0.02em] sm:text-[64px] ${
                  held.length === 0 ? 'text-faint' : 'text-ink'
                }`}
              >
                {headline}
              </p>
              {sub ? (
                <p data-testid="play-numeral" className="pb-1 font-mono text-[20px] text-amber">
                  {sub}
                </p>
              ) : null}
            </div>
            {chord ? (
              <p data-testid="play-fit" className="text-[15px] text-dim">
                {inKey ? C.inKey(keyName) : C.borrowed(keyName)}
                {chord.noFifth ? ` ${C.noFifth}` : ''}
              </p>
            ) : held.length > 2 ? (
              <p className="text-[15px] text-dim">{C.noName}</p>
            ) : null}
            <Keyboard from={span.from} octaves={span.octaves} highlight={highlight} />
          </div>
        )}
      </Panel>

      <Panel title={C.keyChords(keyName)} color="var(--color-green)">
        {keyChords.length === 0 ? (
          <p className="text-[15px] text-dim">{C.notSevenNotes}</p>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-[14px] text-dim">{C.keyChordsNote}</p>
            <ul className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4 min-[960px]:grid-cols-7">
              {keyChords.map((k, degree) => {
                const lit =
                  chord !== null && inKey && pc(root + scale.intervals[degree]!) === chord.root;
                return (
                  <li key={k.roman}>
                    <button
                      type="button"
                      data-lit={lit || undefined}
                      aria-current={lit ? 'true' : undefined}
                      onClick={() => previewChord(k.midi)}
                      className={`flex w-full flex-col items-start gap-0.5 rounded-[4px] border px-3 py-2 text-left transition-colors ${
                        lit
                          ? 'border-amber bg-amber/15'
                          : 'border-line bg-raised hover:border-faint'
                      }`}
                    >
                      <span className="font-mono text-[13px] text-amber">{k.roman}</span>
                      <span className="text-[15px] font-medium text-ink">{k.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Panel>
    </div>
  );
}
