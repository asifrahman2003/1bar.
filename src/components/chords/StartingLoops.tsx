/**
 * @file src/components/chords/StartingLoops.tsx
 * @author Asifur Rahman
 * @description The Loops view. `StartingLoops`: browse starting loops by style and mood; each row
 * auditions the progression in the current key and loads it into the shared loop builder.
 * `LoopNow`: the loop that plays, with Play, Drums, the .mid download and a link to the builder.
 */
'use client';

import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import {
  Button,
  GuideSteps,
  Label,
  Panel,
  PlayGlyph,
  Select,
  cx,
  evenColumns,
} from '@/components/v3';
import { CHORDS_GUIDE as COPY, CHORDS_SECTIONS, CHORD_LENGTH_TIPS } from '@/content/chords';
import { useChords } from '@/store/chords';
import { useTransport } from '@/store/transport';
import { previewSequence } from '@/audio/engine';
import { hasMajorThird } from '@/theory/scales';
import { loopChordNotes, sameDegrees } from '@/theory/loop';
import { loopBars } from '@/theory/progressions';
import { useKey, type KeyInfo } from './useKey';
import { useLoop } from './useLoop';
import { LoopButton } from './LoopBuilder';
import { MidiExport } from './MidiExport';
import { Arrow } from '@/components/v3/Arrow';

/** The chord-length tips about the loop itself: one chord a bar, 4 or 8 bars, two chords. */
const LOOP_TIPS = CHORD_LENGTH_TIPS.slice(0, 3).map((t) => ({ lead: `${t.title}.`, text: t.body }));

const LINK = 'text-amber-text underline underline-offset-2 hover:text-amber';

export function StartingLoops() {
  const k = useKey();
  const title = `${CHORDS_SECTIONS.loops.title} ${k.title}`;
  if (!k.progressions.length) {
    return (
      <Panel title={title} color="var(--color-orange)" grow>
        <p className="rounded border border-dashed border-line-strong p-3 text-[13.5px] text-pretty text-dim">
          Progressions need a seven-note scale. Pick a mode or choose a scale marked “7 notes,
          chords” in the{' '}
          <Link href="/chords?view=scales" className={LINK}>
            scale chart
          </Link>
          .
        </p>
      </Panel>
    );
  }
  // Major and minor have different style lists. Keep filters across transpositions,
  // but start fresh when switching to another catalogue.
  return <LoopList key={hasMajorThird(k.scale) ? 'major' : 'minor'} music={k} title={title} />;
}

function LoopList({ music: k, title }: { music: KeyInfo; title: string }) {
  const loop = useLoop();
  const running = useTransport((s) => s.mode === 'loop');
  const [style, setStyle] = useState('');
  const [mood, setMood] = useState('');
  const styles = [...new Set(k.progressions.map((p) => p.style))];
  const moods = [...new Set(k.progressions.map((p) => p.mood))].sort();
  // The store takes the index in the original list, even when only one row matches.
  const results = k.progressions
    .map((p, index) => ({ p, index }))
    .filter(({ p }) => (!style || p.style === style) && (!mood || p.mood === mood));
  const selected = k.progressions.find((p) => sameDegrees(loop.degrees, p.degrees));

  return (
    <Panel
      title={title}
      color="var(--color-orange)"
      meta={
        <span role="status">
          {results.length} of {k.progressions.length}
        </span>
      }
      grow
      scroll={false}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Select
          label="Progression style"
          options={[
            { value: '', label: 'All styles' },
            ...styles.map((s) => ({ value: s, label: s })),
          ]}
          value={style}
          onChange={setStyle}
          className="min-w-[180px] flex-[1_1_200px]"
        />
        <Select
          label="Progression mood"
          options={[
            { value: '', label: 'All moods' },
            ...moods.map((m) => ({ value: m, label: m })),
          ]}
          value={mood}
          onChange={setMood}
          className="min-w-[140px] flex-[1_1_160px]"
        />
        {style || mood ? (
          <Button
            variant="ghost"
            onClick={() => {
              setStyle('');
              setMood('');
            }}
          >
            Clear filters
          </Button>
        ) : null}
      </div>
      <p className="-mt-1 text-[13px] text-pretty text-faint">{CHORDS_SECTIONS.loops.intro}</p>
      <div className="v3-scroll @container -mx-1 min-h-0 flex-1 px-1">
        {results.length === 0 && (
          <p className="py-3 text-[13.5px] text-dim">
            No loops match both filters. Try another mood or style.
          </p>
        )}
        <ul className="grid grid-cols-1 gap-1 @min-[700px]:grid-cols-[repeat(2,minmax(0,1fr))]">
          {results.map(({ p, index }) => {
            const on = p === selected;
            // An eight-bar loop takes the full width, so all its chords sit on one line.
            const long = p.degrees.length > 4;
            return (
              <li key={p.title} className={long ? '@min-[700px]:col-span-2' : ''}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`Play ${p.title} and use it in the loop builder`}
                  aria-describedby={`progression-${index}`}
                  title={p.vibe}
                  onClick={() => {
                    useChords.getState().loadProgression(index);
                    // An active loop picks up the new sequence on its own.
                    if (!running)
                      previewSequence(
                        loopChordNotes(p.degrees, k.root, k.scale, useChords.getState()),
                        0.97,
                        0.95,
                      );
                  }}
                  className={cx(
                    'flex h-full w-full items-center gap-2 rounded border px-2 py-1.5 text-left transition-colors max-[479px]:flex-wrap',
                    on
                      ? 'border-amber-line bg-amber-tint'
                      : 'border-line bg-inset/60 hover:border-line-strong',
                  )}
                >
                  <span className="grid w-5 flex-none place-items-center text-amber-text">
                    <PlayGlyph size={10} />
                  </span>
                  <span className="flex min-w-[96px] flex-1 flex-col">
                    <span className="truncate text-[13.5px] leading-tight font-semibold text-ink">
                      {p.title}
                    </span>
                    <span className="truncate text-[12px] leading-tight text-faint">
                      {on ? (
                        <span className="font-mono text-[10px] font-medium text-amber-text">
                          IN THE LOOP
                        </span>
                      ) : (
                        p.style
                      )}{' '}
                      · {p.mood}
                    </span>
                  </span>
                  {/* The chords as one strip of same-size chips, ending on the row's right edge. An
                      eight-bar row only lets its chips shrink when the list is too narrow for them. */}
                  <span
                    id={`progression-${index}`}
                    className={cx(
                      'flex flex-none gap-1 max-[479px]:w-full max-[479px]:pl-7',
                      long &&
                        '@max-[559px]:min-w-0 @max-[559px]:flex-[2_1_0] max-[479px]:grid max-[479px]:grid-cols-4',
                    )}
                  >
                    {p.degrees.map((degree, i) => {
                      const c = k.chords[degree]!;
                      return (
                        <span
                          key={i}
                          className={cx(
                            'flex flex-col items-center justify-center rounded-[3px] bg-raised px-1 py-0.5 text-center leading-tight',
                            'min-w-10 max-[479px]:flex-1',
                            long && '@max-[559px]:min-w-0 @max-[559px]:flex-1',
                          )}
                        >
                          <span className="font-mono text-[10.5px] whitespace-nowrap text-orange">
                            {c.roman}
                          </span>
                          <span className="text-[13px] font-semibold whitespace-nowrap text-ink">
                            {c.name}
                          </span>
                        </span>
                      );
                    })}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Panel>
  );
}

/** The loop that plays: its name, its chords, Play and Drums, the .mid, and the builder link. */
export function LoopNow() {
  const k = useKey();
  const loop = useLoop();
  const running = useTransport((s) => s.mode === 'loop');
  const drumsInLoop = useChords((s) => s.drumsInLoop);
  const { degrees, changeEvery, hasChords } = loop;
  const selected = k.progressions.find((p) => sameDegrees(degrees, p.degrees));
  const bars = loopBars(degrees.length, changeEvery);
  const chords = hasChords ? degrees.flatMap((d) => (k.chords[d] ? [k.chords[d]] : [])) : [];

  return (
    <Panel
      title={COPY.loopNow}
      color="var(--color-orange)"
      meta={hasChords ? `Loop: ${bars} ${bars === 1 ? 'bar' : 'bars'}` : undefined}
      grow
      bodyClassName="[&>*]:flex-none"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-[15px] font-semibold text-balance text-ink">
          {selected?.title ?? COPY.loopNowNone}
        </h3>
        {selected ? (
          <>
            <span className="text-[12px] text-faint">
              {selected.style} · {selected.mood}
            </span>
            <p aria-live="polite" className="text-[13.5px] leading-relaxed text-pretty text-dim">
              {selected.vibe}.
            </p>
          </>
        ) : (
          <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{COPY.loopNowEdited}</p>
        )}
      </div>
      {chords.length ? (
        <div
          className="grid gap-1"
          style={
            {
              gridTemplateColumns: `repeat(${evenColumns(chords.length, 4)}, minmax(0, 1fr))`,
            } as CSSProperties
          }
        >
          {chords.map((c, i) => (
            <span
              key={i}
              className="flex min-w-0 flex-col rounded-[3px] bg-orange px-2 py-1.5 text-on-amber"
            >
              <span className="font-mono text-[10.5px] whitespace-nowrap">{c.roman}</span>
              <span className="text-[14px] leading-tight font-semibold whitespace-nowrap">
                {c.name}
              </span>
            </span>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          pressed={drumsInLoop}
          onClick={() => useChords.getState().set({ drumsInLoop: !drumsInLoop })}
        >
          Drums
        </Button>
        <LoopButton running={running} />
      </div>
      {hasChords ? <MidiExport what="loop" /> : null}
      <Link href="/chords?view=builder" scroll={false} className={`text-[13.5px] ${LINK}`}>
        {COPY.openBuilder} <Arrow />
      </Link>
      <div className="flex flex-col border-t border-line pt-3">
        <Label className="mb-1">{COPY.loopTips}</Label>
        <GuideSteps steps={LOOP_TIPS} />
      </div>
    </Panel>
  );
}
