/**
 * @file src/components/landing/SeeItWork.tsx
 * @author Asifur Rahman
 * @description "See it work" on the landing page: three tools (Chords, Bass, Reference) as tabs,
 * each with a still preview of how it looks in the studio, what it does and a link to it. The
 * chords, the bass pattern and the bands come from the real theory and content. Exports SeeItWork.
 */
'use client';

import Link from 'next/link';
import { useState, type KeyboardEvent } from 'react';
import { Lcd } from '@/components/v3/Lcd';
import { Arrow } from '@/components/v3/Arrow';
import { SEE_IT_WORK as COPY, START_CTA } from '@/content/landing';
import { FREQ_BANDS } from '@/content/synths';
import { diatonicChords } from '@/theory/chords';
import { BASS_PATTERNS } from '@/theory/bass';
import { ROOT_NAMES } from '@/theory/notes';
import { SCALES, scaleIndexByName } from '@/theory/scales';

/** The previews show the same loop as the closing call to action: A minor, i ♭VI ♭III ♭VII. */
const ROOT = START_CTA.loop.root;
const SCALE = SCALES[scaleIndexByName(START_CTA.loop.scale)]!;
const CHORDS = diatonicChords(ROOT, SCALE);
const LOOP = START_CTA.loop.degrees.map((d) => CHORDS[d]!);
/** The Bass page opens on this preset: Off-beat house. */
const BASS = BASS_PATTERNS[1]!;
/** Four on the floor, as the Bass page's kick row draws it. */
const KICK = [0, 4, 8, 12];

function PanelHead({ title, color, meta }: { title: string; color: string; meta: string }) {
  return (
    <div className="flex h-8 items-center gap-2 border-b border-line bg-head px-3 text-[12.5px] font-semibold">
      <span aria-hidden="true" className="h-2 w-2 rounded-[2px]" style={{ background: color }} />
      {title}
      <span className="ml-auto font-mono text-[11px] font-normal tracking-[0.06em] text-faint uppercase">
        {meta}
      </span>
    </div>
  );
}

const WHITE_STEPS = [0, 2, 4, 5, 7, 9, 11];
const WHITE_NAMES = 'CDEFGAB';

function ChordsPreview() {
  const first = CHORDS[0]!;
  // Two octaves of white keys from the C below the chord, with the chord's notes lit.
  const base = Math.floor(first.midi[0]! / 12) * 12;
  const whites = Array.from(
    { length: 14 },
    (_, i) => base + 12 * Math.floor(i / 7) + WHITE_STEPS[i % 7]!,
  );
  return (
    <div className="flex flex-col gap-3.5 p-4">
      <div className="flex gap-1">
        <Lcd label={COPY.chords.readouts.key} value={ROOT_NAMES[ROOT]} accent />
        <Lcd label={COPY.chords.readouts.scale} value={SCALE.name} accent />
        <Lcd label={COPY.chords.readouts.chord} value={first.name} />
      </div>
      <div className="flex gap-[5px]">
        {CHORDS.map((c, i) => (
          <span
            key={c.name}
            className={`flex min-w-0 flex-1 flex-col gap-1 rounded border p-2.5 max-[559px]:px-1 ${i === 0 ? 'border-amber bg-amber-tint' : 'border-line-strong bg-inset'}`}
          >
            <span className={`font-mono text-[11px] ${i === 0 ? 'text-amber-text' : 'text-faint'}`}>
              {c.roman}
            </span>
            <b className="text-[17px] font-semibold max-[559px]:text-[12.5px]">{c.name}</b>
          </span>
        ))}
      </div>
      <div className="relative flex overflow-hidden rounded border border-line-strong">
        {whites.map((m, i) => {
          const lit = first.midi.includes(m);
          return (
            <span
              key={m}
              className="flex h-[86px] flex-1 items-end justify-center border-r border-faint pb-1 font-mono text-[10px] text-on-amber"
              style={{ background: lit ? 'var(--color-amber)' : '#e6e6e9' }}
            >
              {lit ? WHITE_NAMES[i % 7] : ''}
            </span>
          );
        })}
        {whites
          .map((_, i) => i)
          .filter((i) => [0, 1, 3, 4, 5].includes(i % 7))
          .map((i) => (
            <span
              key={`b${i}`}
              className="absolute top-0 h-[52px] w-[4.8%] rounded-b-[2px] bg-bg"
              style={{ left: `calc(${((i + 1) * 100) / 14}% - 2.4%)` }}
            />
          ))}
      </div>
      <span className="text-[13px] text-faint">{COPY.chords.caption}</span>
    </div>
  );
}

function Lane({
  name,
  hits,
  color,
  mark = '',
}: {
  name: string;
  hits: readonly number[];
  color: string;
  mark?: string;
}) {
  return (
    <div
      className="grid items-center gap-[3px]"
      style={{ gridTemplateColumns: '44px repeat(16, minmax(0, 1fr))' }}
    >
      <span className="text-[12.5px] text-dim">{name}</span>
      {Array.from({ length: 16 }, (_, s) => (
        <span
          key={s}
          className="grid h-[30px] place-items-center rounded-[2px] font-mono text-[10px] font-bold text-on-amber"
          style={{
            background: hits.includes(s)
              ? color
              : Math.floor(s / 4) % 2 === 0
                ? 'var(--color-raised)'
                : '#26262a',
          }}
        >
          {hits.includes(s) ? mark : ''}
        </span>
      ))}
    </div>
  );
}

function BassPreview() {
  return (
    <div className="flex flex-col gap-3.5 p-4">
      <div className="flex flex-wrap gap-[5px]">
        {BASS_PATTERNS.slice(0, 5).map((p) => (
          <span
            key={p.name}
            className={`whitespace-nowrap rounded border px-2.5 py-[5px] text-[12.5px] ${
              p === BASS
                ? 'border-amber bg-amber-tint text-amber-text'
                : 'border-line-strong bg-raised text-dim'
            }`}
          >
            {p.name}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1 rounded border border-line bg-lcd p-3">
        <div
          className="grid font-mono text-[10.5px] text-faint"
          style={{ gridTemplateColumns: '44px repeat(4, minmax(0, 1fr))' }}
        >
          <span />
          <span>1</span>
          <span>2</span>
          <span>3</span>
          <span>4</span>
        </div>
        <Lane name={COPY.bass.kick} hits={KICK} color="var(--color-amber)" />
        <Lane
          name={COPY.bass.bass}
          hits={BASS.hits.map((h) => h.step)}
          color="var(--color-orange)"
          mark={BASS.hits[0]?.role}
        />
      </div>
      <div className="flex flex-wrap gap-1">
        {LOOP.map((c, i) => (
          <Lcd key={i} label={COPY.bass.readout(i + 1)} value={COPY.bass.value(c.root)} />
        ))}
      </div>
      <span className="text-[13px] text-faint">
        <b className="font-semibold text-ink">{BASS.name}.</b> {COPY.bass.caption}
      </span>
    </div>
  );
}

/** Two illustrative curves on the frequency map: the reference, and a mix with dull highs. */
const REF_PTS = [
  [0, 150],
  [40, 70],
  [90, 52],
  [150, 64],
  [230, 80],
  [320, 92],
  [420, 100],
  [520, 112],
  [580, 140],
  [600, 170],
];
const YOU_PTS = [
  [0, 150],
  [40, 92],
  [90, 60],
  [150, 58],
  [230, 76],
  [320, 96],
  [420, 112],
  [520, 138],
  [580, 168],
  [600, 180],
];
const path = (pts: number[][]) => 'M' + pts.map(([x, y]) => `${x},${y}`).join(' L');

function ReferencePreview() {
  return (
    <div className="flex flex-col gap-3.5 p-4">
      <div className="flex flex-wrap gap-1">
        {COPY.reference.readouts.map((r) => (
          <Lcd key={r.label} label={r.label} value={r.value} accent={'accent' in r && r.accent} />
        ))}
      </div>
      <div className="relative rounded border border-line bg-lcd p-2.5">
        <svg viewBox="0 0 600 180" preserveAspectRatio="none" className="block h-[170px] w-full">
          {[86, 172, 258, 344, 430, 516].map((x) => (
            <line
              key={x}
              x1={x}
              y1="0"
              x2={x}
              y2="180"
              stroke="var(--color-line)"
              strokeWidth="1"
            />
          ))}
          <path d={`${path(REF_PTS)} L600,180 L0,180 Z`} fill="rgb(116 184 230 / 0.14)" />
          <path d={path(REF_PTS)} fill="none" stroke="var(--color-blue)" strokeWidth="2" />
          <path d={path(YOU_PTS)} fill="none" stroke="var(--color-amber)" strokeWidth="2" />
        </svg>
        <div className="mt-1.5 grid grid-cols-7 gap-1 font-mono text-[10.5px] text-faint">
          {FREQ_BANDS.map((b) => (
            <span key={b.name} className="truncate">
              {b.name}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-3.5 text-[13px] text-faint">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3.5 bg-amber" />
          {COPY.reference.yours}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3.5 bg-blue" />
          {COPY.reference.theirs}
        </span>
        <span>{COPY.reference.caption}</span>
      </div>
    </div>
  );
}

const TABS = [
  {
    id: 'chords',
    ...COPY.chords,
    color: 'var(--color-amber)',
    meta: `${ROOT_NAMES[ROOT]} ${SCALE.name}`,
    Preview: ChordsPreview,
  },
  {
    id: 'bass',
    ...COPY.bass,
    bullets: COPY.bass.bullets(BASS_PATTERNS.length),
    color: 'var(--color-orange)',
    Preview: BassPreview,
  },
  { id: 'reference', ...COPY.reference, color: 'var(--color-blue)', Preview: ReferencePreview },
];

export function SeeItWork() {
  const [tab, setTab] = useState(0);
  const cur = TABS[tab]!;
  const onKeyDown = (e: KeyboardEvent) => {
    const d =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const next = (tab + d + TABS.length) % TABS.length;
    setTab(next);
    document.getElementById(`see-tab-${next}`)?.focus();
  };
  return (
    <div className="grid items-start gap-5 min-[961px]:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
      <div
        role="tablist"
        aria-label={COPY.tabsLabel}
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        className="flex flex-col gap-1.5"
      >
        {TABS.map((t, i) => {
          const on = i === tab;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`see-tab-${i}`}
              aria-controls="see-panel"
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => setTab(i)}
              className={`v3-btn flex flex-col gap-1.5 rounded border px-4 py-3.5 text-left ${on ? 'border-amber bg-inset' : 'border-line bg-panel hover:bg-inset'}`}
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-[2px]"
                  style={{ background: t.color }}
                />
                <b className="text-[16px] font-semibold text-ink">{t.name}</b>
              </span>
              <span className="text-[13.5px] leading-normal text-dim">{t.text}</span>
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id="see-panel"
        aria-labelledby={`see-tab-${tab}`}
        className="flex min-w-0 flex-col gap-3.5"
      >
        {/* A still picture of the tool: the real one is a link away. */}
        <div
          aria-hidden="true"
          className="overflow-hidden rounded-md border border-line bg-panel shadow-[0_24px_60px_rgb(0_0_0/0.4)]"
        >
          <PanelHead title={cur.panel} color={cur.color} meta={cur.meta} />
          <cur.Preview />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
          <ul className="flex flex-col gap-1.5">
            {cur.bullets.map((b) => (
              <li key={b} className="flex gap-2 text-[14px] text-dim">
                <span aria-hidden="true" style={{ color: cur.color }}>
                  ●
                </span>
                {b}
              </li>
            ))}
          </ul>
          <Link
            href={cur.href}
            className="v3-btn inline-flex h-9 items-center gap-2 rounded border border-line-strong bg-raised px-3.5 text-[14px] font-medium text-ink max-[820px]:h-11"
          >
            {COPY.open(cur.name)}
            <Arrow />
          </Link>
        </div>
      </div>
    </div>
  );
}
