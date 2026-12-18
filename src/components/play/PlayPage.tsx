/**
 * @file src/components/play/PlayPage.tsx
 * @author Asifur Rahman
 * @description The Play page in the v3 layout: the page header with its views, then one screen
 * per view. Play: your instrument, its key, a held-notes monitor and the chords you played beside
 * the chord reader, the full piano and the chords of the key. Takes: your instrument with a held-notes monitor and
 * the take settings beside the take recorder. Into Live: tips for taking it into Live, over the same take, ready to download.
 * Exports PlayPage.
 */
'use client';

import { PageHeader } from '@/components/shell/PageHeader';
import { Columns, Panel } from '@/components/v3';
import { useView } from '@/hooks/useView';
import { PLAY_TIPS, PLAY_VIEW_COPY as V } from '@/content/play';
import { ChordLog } from './ChordLog';
import { ChordReader, KeyChords, KeyPicker } from './ChordReader';
import { InstrumentPanel } from './InstrumentPanel';
import { TakeSettings, Recorder } from './Recorder';
import { TipTiles } from './TipTiles';

export function PlayPage() {
  const view = useView();

  return (
    <>
      <PageHeader />
      {view === 'takes' ? (
        <Columns
          browser={
            <>
              {/* Take settings follow the instrument directly; spare height stays under them. */}
              <InstrumentPanel monitor />
              <TakeSettings grow />
            </>
          }
        >
          <Recorder />
        </Columns>
      ) : view === 'into-live' ? (
        // The tips sit over the same take as the Takes view, so its Download button is right there.
        <Columns>
          <Panel
            title={V.intoLive.title}
            color="var(--color-lime)"
            className="flex-none"
            scroll={false}
          >
            <p className="max-w-[80ch] text-[14px] leading-relaxed text-pretty text-dim">
              {V.intoLive.intro}
            </p>
            <TipTiles cards={PLAY_TIPS} />
          </Panel>
          <Recorder />
        </Columns>
      ) : (
        <Columns
          browser={
            <>
              {/* The instrument keeps its own height; the list of chords you played takes the
                  rest of the column and scrolls. */}
              <InstrumentPanel monitor>
                <KeyPicker />
              </InstrumentPanel>
              <ChordLog />
            </>
          }
        >
          <ChordReader />
          <KeyChords />
        </Columns>
      )}
    </>
  );
}
