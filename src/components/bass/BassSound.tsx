/**
 * @file src/components/bass/BassSound.tsx
 * @author Asifur Rahman
 * @description The bass sound picker: five sounds in one segmented control, a preview on change
 * and a line on each. Exports BassSound (the controls) and BassSoundPanel (them in a Panel).
 */
'use client';

import type { ReactNode } from 'react';
import { BASS_SOUNDS } from '@/audio/bassVoice';
import { previewBass } from '@/audio/engine';
import { Panel, Segmented } from '@/components/v3';
import { BASS_SOUND_SHORT } from '@/content/bass';
import { useBass } from '@/store/bass';
import { useTransport } from '@/store/transport';

/** The sound picker and the note on the chosen sound. */
export function BassSound() {
  const soundIndex = useBass((s) => s.soundIndex);
  return (
    <>
      <Segmented
        label="Bass sound"
        grow
        // Full width on phones for touch; capped on desktop so five short labels stay small buttons.
        className="min-[760px]:max-w-[440px]"
        value={soundIndex}
        onChange={(i) => {
          useBass.getState().set({ soundIndex: i });
          // While the bassline plays you hear the new sound in it; a preview would clash.
          if (useTransport.getState().mode !== 'bass') previewBass(i);
        }}
        items={BASS_SOUNDS.map((s, i) => ({
          value: i,
          label: BASS_SOUND_SHORT[s.name] ?? s.name,
          ariaLabel: s.name,
        }))}
      />
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim" aria-live="polite">
        {BASS_SOUNDS[soundIndex]!.note}
      </p>
    </>
  );
}

/** The sound picker in its own Panel, with anything else under it. */
export function BassSoundPanel({
  title = 'Sound',
  intro,
  children,
}: {
  title?: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <Panel title={title} color="var(--color-violet)" className="flex-none" scroll={false}>
      {intro ? (
        <p className="max-w-[72ch] text-[14px] leading-relaxed text-pretty text-dim">{intro}</p>
      ) : null}
      <BassSound />
      {children}
    </Panel>
  );
}
