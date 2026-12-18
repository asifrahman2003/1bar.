/**
 * @file src/components/sampling/Acapella.tsx
 * @author Asifur Rahman
 * @description Acapella content for the Sampling page: where acapellas come from (tiles with what
 * you may do with each), and the hook-chopping lesson and what the vocal does in each section as
 * guide tabs. Exports AcapellaSources and AcapellaGuide.
 */
'use client';

import { Guide, GuideSteps } from '@/components/v3';
import { TileGrid } from '@/components/v3/TileGrid';
import {
  ACAPELLA_SOURCES,
  HOOK_LESSON,
  HOOK_MOVES,
  SAMPLING_VIEW_COPY,
  TRACK_PLACES,
} from '@/content/sampling';
import { LinkedText } from './LinkedText';

const COPY = SAMPLING_VIEW_COPY.acapella;

/** Where acapellas come from, with what you are allowed to do with each. */
export function AcapellaSources() {
  return (
    // 340px tiles: four across only when each card is wide enough for its text to sit in a few
    // lines, so a 2 x 2 at desktop widths keeps the cards short and the Rights rules level per row.
    <TileGrid count={ACAPELLA_SOURCES.length} max={4} minTile={340}>
      {ACAPELLA_SOURCES.map((s) => (
        <article
          key={s.title}
          className="flex min-w-0 flex-col overflow-hidden rounded border border-line bg-inset/60"
        >
          <span aria-hidden="true" className="h-1" style={{ background: s.color }} />
          <span className="flex flex-1 flex-col gap-1.5 px-3.5 py-3">
            <h3 className="text-[14px] leading-snug font-semibold text-balance text-ink">
              {s.title}
            </h3>
            <p className="flex-1 text-[13.5px] leading-relaxed text-pretty text-dim">
              <LinkedText text={s.body} link={s.link} />
            </p>
            <p className="border-t border-line pt-1.5 text-[13px] leading-relaxed text-pretty text-dim">
              <strong className="font-semibold text-ink">{COPY.rights}</strong> {s.rights}
            </p>
          </span>
        </article>
      ))}
    </TileGrid>
  );
}

/** The seven-step lesson from acapella to hook, and where the vocal goes in the track. */
export function AcapellaGuide() {
  return (
    <Guide
      title={COPY.guideTitle}
      color="var(--color-blue)"
      tabs={[
        {
          id: 'hook',
          label: COPY.tabs.hook,
          heading: HOOK_LESSON.title,
          intro: <span className="font-medium text-ink">{HOOK_LESSON.key}</span>,
          children: (
            <>
              <span className="v3-label">{HOOK_LESSON.meta}</span>
              <GuideSteps
                steps={HOOK_MOVES.map((m) => ({
                  lead: m.title,
                  text: <LinkedText text={m.body} link={m.link} />,
                }))}
              />
            </>
          ),
        },
        {
          id: 'places',
          label: COPY.tabs.places,
          heading: COPY.placesTitle,
          steps: TRACK_PLACES.map((p) => ({ lead: `${p.section}.`, text: p.body })),
        },
      ]}
    />
  );
}
