/**
 * @file src/components/chords/KeyPanel.tsx
 * @author Asifur Rahman
 * @description The Key panel on the Chords page: root note and mode pickers, plus the current
 * scale's notes. Exports `KeyPanel`.
 */
'use client';

import { Panel } from '@/components/ui/Panel';
import { OptionButton } from '@/components/ui/OptionButton';
import { ROOT_NAMES } from '@/theory/notes';
import { SCALES } from '@/theory/scales';
import { useTransport } from '@/store/transport';
import { useChords } from '@/store/chords';
import { useKey } from './useKey';

/** Root and mode picker. Sets the key for the whole site (it is the same state as the transport). */
export function KeyPanel() {
  const k = useKey();
  // A new scale has a new chord row, so the selection goes back to the first chord.
  const pickScale = (i: number) => {
    useTransport.getState().setScale(i);
    useChords.getState().set({ degree: 0 });
  };

  return (
    <Panel
      title="Key"
      meta="Sets the whole page"
      bodyClassName="flex flex-col gap-[18px] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-2.5">
        <span className="label">Root note</span>
        <div className="flex flex-wrap gap-1">
          {ROOT_NAMES.map((n, pc) => (
            <OptionButton
              key={n}
              mono
              on={pc === k.root}
              onClick={() => useTransport.getState().setRoot(pc)}
            >
              {n}
            </OptionButton>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        <span className="label">Scale / mode</span>
        <div className="flex flex-wrap gap-1">
          {SCALES.slice(0, 7).map((s, i) => (
            <OptionButton key={s.name} on={i === k.scaleIndex} onClick={() => pickScale(i)}>
              {s.name}
            </OptionButton>
          ))}
          {k.scaleIndex > 6 ? (
            <OptionButton on onClick={() => {}}>
              {k.scale.name}
            </OptionButton>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-line pt-4">
        <span className="font-display text-[22px] font-medium">{k.title}</span>
        <span className="font-mono text-[15px] tracking-[0.08em] text-amber">
          {k.names.join(' ')}
        </span>
      </div>
    </Panel>
  );
}
