/**
 * @file src/components/chords/MelodyToTrack.tsx
 * @author Asifur Rahman
 * @description The "In Live" tab of the melody guide: how to take the sketch into a track in Live.
 * Exports `MelodyToTrack`.
 */
'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { MELODY_TO_TRACK as T } from '@/content/chords';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { MidiExport } from './MidiExport';

const Step = ({ title, children }: { title: string; children: ReactNode }) => (
  <li className="flex min-w-0 flex-col gap-1.5 border-t border-line py-2.5">
    <strong className="text-[14px] font-semibold text-ink">{title}</strong>
    {children}
  </li>
);

/**
 * Under the melody grid: how to take the sketch into a track in Live. Export, a sound
 * for it, where it goes in the arrangement, and how to write the second half.
 */
export function MelodyToTrack({ keyTitle }: { keyTitle: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap text-faint uppercase">
        Added
      </span>
      <h3 className="-mt-1 text-[15px] font-semibold text-balance text-ink">{T.title}</h3>
      <ol className="flex flex-col">
        <Step title={T.exportTitle}>
          <MidiExport what="melody" />
          <p className="text-[13.5px] text-pretty text-dim">{T.exportBody(keyTitle)}</p>
        </Step>
        <Step title={T.soundTitle}>
          <ul className="flex flex-col gap-1.5 text-[13.5px] text-pretty text-dim">
            {T.sounds.map((s) => (
              <li key={s.role}>
                <span className="font-semibold text-ink">{s.role}:</span>{' '}
                <WithSuiteTags text={s.text} />
              </li>
            ))}
          </ul>
        </Step>
        <Step title={T.placeTitle}>
          <p className="text-[13.5px] text-pretty text-dim">{T.placeBody}</p>
          <ul className="flex flex-col gap-1 text-[13.5px]">
            {T.placeLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-amber-text underline underline-offset-2 hover:text-amber"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Step>
        <Step title={T.variationTitle}>
          <p className="text-[13.5px] text-pretty text-dim">{T.variationBody}</p>
        </Step>
      </ol>
    </div>
  );
}
