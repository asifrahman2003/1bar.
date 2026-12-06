/**
 * @file src/components/chords/MelodyToTrack.tsx
 * @author Asifur Rahman
 * @description The steps under the melody grid for taking the sketch into a track in Live. Exports
 * `MelodyToTrack`.
 */
'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { MELODY_TO_TRACK as T } from '@/content/chords';
import { WithSuiteTags } from '@/components/ui/SuiteTag';
import { MidiExport } from './MidiExport';

const Step = ({ title, children }: { title: string; children: ReactNode }) => (
  <li className="flex min-w-0 flex-col gap-2 rounded-[4px] bg-inset p-3.5">
    <strong className="text-[15px] font-semibold">{title}</strong>
    {children}
  </li>
);

/**
 * Under the melody grid: how to take the sketch into a track in Live. Export, a sound
 * for it, where it goes in the arrangement, and how to write the second half.
 */
export function MelodyToTrack({ keyTitle }: { keyTitle: string }) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <div className="flex flex-col gap-1">
        <span className="font-mono text-[12px] tracking-[0.1em] text-blue uppercase">Added</span>
        <h3 className="font-sans text-[18px] font-semibold tracking-normal">{T.title}</h3>
      </div>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-2">
        <Step title={T.exportTitle}>
          <div>
            <MidiExport what="melody" />
          </div>
          <p className="text-[14px] text-dim">{T.exportBody(keyTitle)}</p>
        </Step>
        <Step title={T.soundTitle}>
          <ul className="flex flex-col gap-1.5 text-[14px] text-dim">
            {T.sounds.map((s) => (
              <li key={s.role}>
                <span className="font-semibold text-ink">{s.role}:</span>{' '}
                <WithSuiteTags text={s.text} />
              </li>
            ))}
          </ul>
        </Step>
        <Step title={T.placeTitle}>
          <p className="text-[14px] text-dim">{T.placeBody}</p>
          <ul className="flex flex-col gap-1 text-[14px]">
            {T.placeLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-amber underline underline-offset-2 hover:text-[#FFD27A]"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Step>
        <Step title={T.variationTitle}>
          <p className="text-[14px] text-dim">{T.variationBody}</p>
        </Step>
      </ol>
    </div>
  );
}
