/**
 * @file src/components/landing/Landing.tsx
 * @author Asifur Rahman
 * @description The landing page's blocks: the framed hero with its exploded synth, the stages of
 * a track, every tool by group, "See it work", how it sits next to Live, the questions and the
 * closing call to action. Server components; the synth, the tabs, the search row, the questions
 * and the scroll reveals are client components. The hero's numbers are counted from the data
 * they describe. Exports Hero, StagesStrip, ToolGroups, SeeItWorkSection, FitsLive, Questions
 * and StartCta.
 */

import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { Icon } from '@/components/v3/Icon';
import { Arrow } from '@/components/v3/Arrow';
import { DEVICE_GUIDES } from '@/content/devices';
import { DRUM_PATTERNS } from '@/content/drumPatterns';
import {
  FITS_LIVE,
  HERO,
  QUESTIONS,
  SEE_IT_WORK,
  STAGES_STRIP,
  START_CTA,
  TOOL_GROUPS,
} from '@/content/landing';
import { NOTES } from '@/content/notes';
import { PROCESS } from '@/content/process';
import { NAV, NAV_ITEMS, type NavGroup } from '@/content/site';
import { diatonicChords } from '@/theory/chords';
import { SCALES, scaleIndexByName } from '@/theory/scales';
import { ExplodedSynth } from './ExplodedSynth';
import { Faq } from './Faq';
import { SearchRow } from './SearchRow';
import { SeeItWork } from './SeeItWork';
import css from './Landing.module.css';

function SectionHead({ id, title, aside }: { id: string; title: string; aside: string }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <h2 id={id} className="text-[30px] font-semibold tracking-[-0.02em] max-[759px]:text-[26px]">
        {title}
      </h2>
      <span className="text-[15px] text-dim">{aside}</span>
    </div>
  );
}

/*
 * The hero's and the closing section's links. v3-btn gives them the kit's hover and press. 44px
 * tall, as the design draws them; the owner's "small buttons" rule is for option and key buttons.
 */
const BIG = 'v3-btn inline-flex h-11 items-center rounded text-[15px]';
const PRIMARY = `${BIG} gap-2 bg-amber px-5 font-semibold text-on-amber`;
const SECONDARY = `${BIG} gap-2 border border-line-strong bg-raised px-[18px] font-medium text-ink`;

/** The facts under the hero's buttons, each counted from its own data. */
const STATS: [number, string][] = [
  [NAV_ITEMS.filter((p) => p.ready).length, HERO.stats.tools],
  [SCALES.length, HERO.stats.scales],
  [DRUM_PATTERNS.length, HERO.stats.drums],
  [NOTES.length, HERO.stats.notes],
  [DEVICE_GUIDES.length, HERO.stats.devices],
];

/** The hero copy's entrance: each line rises in after the one before it (Landing.module.css). */
const rise = (i: number): CSSProperties => ({ '--i': i }) as CSSProperties;

const PlayIcon = () => (
  <svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12">
    <path d="M2 1l9 5-9 5z" fill="currentColor" />
  </svg>
);

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className={`${css.frame} mt-6 grid items-center gap-x-10 gap-y-4 px-[clamp(20px,3.5vw,48px)] pt-14 pb-12 max-[759px]:mt-4 max-[759px]:pt-9 max-[759px]:pb-6 min-[961px]:grid-cols-[minmax(0,1fr)_clamp(340px,34vw,440px)]`}
    >
      {/* The v1 DAW grid and playhead, much quieter. The playhead stays still for reduced motion. */}
      <div aria-hidden="true" className={css.grid}>
        <span className="landing-scan absolute inset-y-0 left-0 w-full border-r border-amber/35" />
      </div>
      <div className="relative flex min-w-0 flex-col items-start gap-[22px]">
        <span
          className={`${css.rise} font-mono text-[12px] tracking-[0.12em] text-faint uppercase`}
          style={rise(0)}
        >
          {HERO.eyebrow}
        </span>
        <h1
          id="hero-title"
          className={`${css.rise} text-[clamp(40px,4.4vw,60px)] leading-[1.02] font-semibold tracking-[-0.035em] max-[479px]:text-[8vw]`}
          style={rise(1)}
        >
          {HERO.title.first}
          <br />
          {HERO.title.second} <span className="text-amber">{HERO.title.accent}</span>
        </h1>
        <p
          className={`${css.rise} max-w-[46ch] text-[18px] leading-[1.55] text-dim max-[759px]:text-[16px]`}
          style={rise(2)}
        >
          {HERO.intro}
        </p>
        <div className={`${css.rise} flex flex-wrap gap-2`} style={rise(3)}>
          <Link href={NAV_ITEMS[0]!.href} className={PRIMARY}>
            {HERO.studio}
            <Arrow />
          </Link>
          <Link href="/drums" className={SECONDARY}>
            <PlayIcon />
            {HERO.beat}
          </Link>
        </div>
        <ul
          aria-label={HERO.statsLabel}
          className={`${css.rise} mt-1.5 flex flex-wrap items-stretch gap-x-6 gap-y-3.5 border-t border-line pt-[18px] min-[1280px]:gap-x-2`}
          style={rise(4)}
        >
          {STATS.map(([n, label]) => (
            <li
              key={label}
              className="flex flex-col gap-0.5 border-line pr-2 first:border-l-0 first:pl-0 min-[1280px]:border-l min-[1280px]:pl-4"
            >
              <b className="font-mono text-[20px] leading-[1.2] font-semibold text-ink tabular-nums">
                {n}
              </b>{' '}
              <span className="text-[12.5px] text-faint">{label}</span>
            </li>
          ))}
          <li className="flex w-full items-center gap-2 text-[13.5px] text-dim">
            <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full bg-green" />
            {HERO.stats.browser}
          </li>
        </ul>
      </div>
      <div className="relative w-full min-w-0 max-w-[480px] justify-self-end min-[961px]:-mb-24 min-[961px]:-translate-y-10 max-[960px]:-mt-10 max-[960px]:-mb-10 max-[960px]:justify-self-center">
        <ExplodedSynth />
      </div>
    </section>
  );
}

/** The page a stage's tool link opens, by its path. */
const pageLabel = (href: string) =>
  NAV_ITEMS.find((p) => p.href === href.split(/[#?]/)[0])?.label ?? '';

export function StagesStrip() {
  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="flex flex-col gap-[18px] pt-14 pb-12"
    >
      <Reveal contents>
        <SectionHead
          id="process-title"
          title={STAGES_STRIP.title}
          aside={STAGES_STRIP.aside(PROCESS.length)}
        />
        {/* Nine across, or three rows of three: never a short last row. */}
        <ol className="grid grid-cols-3 gap-px overflow-hidden rounded border border-line bg-line min-[900px]:grid-cols-9">
          {PROCESS.map((s) => {
            const tool = s.links.find((l) => l.kind === 'tool') ?? s.links[0]!;
            const page = pageLabel(tool.href);
            return (
              <li key={s.n} className="flex">
                <Link
                  href={tool.href}
                  aria-label={`${s.n} ${s.name}: ${page}`}
                  className="flex w-full flex-col gap-1.5 bg-inset p-2.5 hover:bg-raised active:bg-head"
                >
                  <span
                    aria-hidden="true"
                    className="h-1 rounded-sm"
                    style={{ background: s.color }}
                  />
                  {/* The arrow rides on the number row, so a long page name never leaves it alone
                    on a second line (and never makes its cell taller than the rest). */}
                  <span className="flex items-baseline justify-between font-mono text-[11px] text-faint">
                    {String(s.n).padStart(2, '0')}
                    <Arrow className="text-[12.5px] text-dim" />
                  </span>
                  <b className="text-[15px] font-semibold">{s.name}</b>
                  <span className="text-[12.5px] text-dim">{page}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}

/*
 * A tool row, and the home page's Search row under Keep. In two columns every row is one line of
 * one fixed height, so the columns end level; in one column (phones) a long line may wrap.
 */
const ROW =
  'flex min-h-[58px] items-center gap-3 border-t border-line px-3.5 py-2 hover:bg-inset active:bg-raised min-[900px]:h-[58px] min-[900px]:py-0';
/** The row's name and line: one line each from 900px. */
const ROW_TEXT = 'min-[900px]:truncate';

function ToolGroup({ g }: { g: NavGroup }) {
  return (
    <section
      aria-labelledby={`tools-${g.id}`}
      className="overflow-hidden rounded border border-line bg-panel"
    >
      <div className="flex h-[34px] items-center gap-2 bg-head px-3.5">
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-[2px]"
          style={{ background: TOOL_GROUPS.colors[g.id] }}
        />
        <h3 id={`tools-${g.id}`} className="text-[13px] font-semibold tracking-normal">
          {g.label}
        </h3>
        <span aria-hidden="true" className="ml-auto font-mono text-[11px] text-faint">
          {g.items.length}
        </span>
      </div>
      <ul>
        {g.items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={ROW}>
              <span className="flex text-faint">
                <Icon name={item.icon} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <b className={`${ROW_TEXT} text-[14.5px] font-semibold`}>{item.label}</b>
                <span className={`${ROW_TEXT} text-[13px] text-dim`}>{item.description}</span>
              </span>
              {item.shortcut ? (
                <kbd className="font-mono text-[11px] text-faint">
                  <span className="sr-only">{TOOL_GROUPS.shortcut} </span>
                  {item.shortcut}
                </kbd>
              ) : null}
            </Link>
          </li>
        ))}
        {g.id === 'keep' ? <SearchRow className={ROW} /> : null}
      </ul>
    </section>
  );
}

/*
 * Two columns from 900px: Write and Build, then Finish and Keep. With the Search row under Keep,
 * each column holds two groups and seven rows of one fixed height, so they end on the same line.
 */
const TOOL_COLUMNS = [NAV.slice(0, 2), NAV.slice(2)];

export function ToolGroups() {
  return (
    <section
      aria-labelledby="tools-title"
      className="flex flex-col gap-[18px] border-t border-line py-12"
    >
      <Reveal contents>
        <SectionHead id="tools-title" title={TOOL_GROUPS.title} aside={TOOL_GROUPS.aside} />
        <div className="grid grid-cols-1 items-start gap-2.5 min-[900px]:grid-cols-2">
          {TOOL_COLUMNS.map((groups) => (
            <div key={groups[0]!.id} className="flex flex-col gap-2.5">
              {groups.map((g) => (
                <ToolGroup key={g.id} g={g} />
              ))}
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

const Section = ({ id, children }: { id: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="flex flex-col gap-[22px] border-t border-line py-12">
    <Reveal contents>{children}</Reveal>
  </section>
);

export function SeeItWorkSection() {
  return (
    <Section id="see-title">
      <SectionHead id="see-title" title={SEE_IT_WORK.title} aside={SEE_IT_WORK.aside} />
      <SeeItWork />
    </Section>
  );
}

export function FitsLive() {
  return (
    <Section id="fits-title">
      <SectionHead id="fits-title" title={FITS_LIVE.title} aside={FITS_LIVE.aside} />
      <ul className="grid grid-cols-3 gap-px overflow-hidden rounded border border-line bg-line max-[960px]:grid-cols-2 max-[600px]:grid-cols-1">
        {FITS_LIVE.items.map((f) => (
          <li key={f.title} className="flex min-w-0 flex-col gap-2 bg-panel p-[18px]">
            {/* Each icon in one of Live's track colours, on a faint tint of the same colour. */}
            <span
              aria-hidden="true"
              className="grid h-8 w-8 place-items-center rounded border"
              style={{
                color: f.color,
                background: `color-mix(in srgb, ${f.color} 14%, transparent)`,
                borderColor: `color-mix(in srgb, ${f.color} 30%, transparent)`,
              }}
            >
              <Icon name={f.icon} />
            </span>
            <h3 className="text-[15.5px] font-semibold tracking-normal">{f.title}</h3>
            <p className="text-[14px] leading-normal text-dim">{f.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Questions() {
  return (
    <section aria-labelledby="faq-title" className="border-t border-line py-12">
      <Reveal className="grid gap-x-14 gap-y-6 min-[961px]:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <SectionHead id="faq-title" title={QUESTIONS.title} aside={QUESTIONS.aside} />
        <Faq />
      </Reveal>
    </section>
  );
}

/** The closing loop's chords, from the theory: i ♭VI ♭III ♭VII in A minor. */
const CTA_CHORDS = (() => {
  const scale = SCALES[scaleIndexByName(START_CTA.loop.scale)]!;
  const chords = diatonicChords(START_CTA.loop.root, scale);
  return START_CTA.loop.degrees.map((d) => chords[d]!.name);
})();

export function StartCta() {
  return (
    <section aria-labelledby="cta-title" className="border-t border-line py-12">
      <Reveal contents>
        <div className="relative flex flex-col items-center gap-[18px] overflow-hidden rounded-lg border border-line-strong bg-panel px-7 pt-14 pb-10 text-center max-[759px]:px-4 max-[759px]:pt-10">
          <div
            aria-hidden="true"
            className={css.grid}
            style={{ maskImage: 'radial-gradient(ellipse at 50% 30%, #000, transparent 75%)' }}
          />
          <h2
            id="cta-title"
            className="relative text-[clamp(34px,4vw,52px)] leading-[1.05] font-semibold tracking-[-0.035em]"
          >
            {START_CTA.title.first} <span className="text-amber">{START_CTA.title.accent}</span>
          </h2>
          <p className="relative max-w-[44ch] text-[17px] leading-[1.55] text-dim">
            {START_CTA.text}
          </p>
          <div className="relative flex flex-wrap justify-center gap-2">
            <Link href={NAV_ITEMS[0]!.href} className={PRIMARY}>
              {HERO.studio}
              <Arrow />
            </Link>
            <Link href="/notes" className={SECONDARY}>
              {START_CTA.notes}
              <Arrow />
            </Link>
          </div>
          <div
            aria-hidden="true"
            className="relative mt-[18px] w-[min(560px,100%)] rounded border border-line bg-lcd p-2.5"
          >
            <div className="relative flex gap-[3px]">
              {CTA_CHORDS.map((n, i) => (
                <span
                  key={n}
                  className="flex h-[26px] flex-1 items-center rounded-[3px] px-2 text-[12px] font-bold text-on-amber"
                  style={{ background: START_CTA.clipColors[i] }}
                >
                  {n}
                </span>
              ))}
              <span className={css.ctaTrack} />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
