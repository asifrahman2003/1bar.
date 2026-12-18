/**
 * @file src/components/arrange/Cards.tsx
 * @author Asifur Rahman
 * @description Small shared parts of the Arrange page in the v3 look: `guideSteps` (the page's
 * steps as GuideSteps), `HearButton` (the play/stop toggle on every example), `SourceTag` ("My
 * notes" or "Added") and `Highlight` (a lesson's key line). None of them holds state.
 */
import type { ReactNode } from 'react';
import { Button, PlayGlyph, StopGlyph, cx, type GuideStep } from '@/components/v3';
import type { Source, Step } from '@/content/arrange';

/** The page's `{ lead, body }` steps in the shape GuideSteps takes. */
export const guideSteps = (steps: readonly Step[]): GuideStep[] =>
  steps.map((s) => ({ lead: s.lead, text: s.body }));

/**
 * A play/stop toggle for one example. `name` is what it plays, so screen readers hear
 * "Hear it: Riser" rather than a row of identical "Hear it" buttons. `primary` is the one big
 * action of a panel; the others are quiet toggles that turn amber while they play.
 */
export function HearButton({
  playing,
  onClick,
  play,
  stop,
  name,
  primary = false,
  className,
}: {
  playing: boolean;
  onClick: () => void;
  play: string;
  stop: string;
  name?: string;
  primary?: boolean;
  className?: string;
}) {
  const label = playing ? stop : play;
  return (
    <Button
      size={primary ? 'md' : 'sm'}
      variant={primary ? 'primary' : 'default'}
      pressed={playing}
      aria-label={name ? `${label}: ${name}` : undefined}
      onClick={onClick}
      className={cx('flex-none', className)}
    >
      {playing ? <StopGlyph size={9} /> : <PlayGlyph size={10} />}
      {label}
    </Button>
  );
}

/** "Notes" in amber or "Added" in grey: where a tip comes from. */
export function SourceTag({ source }: { source: Source }) {
  return (
    <span
      className={cx(
        'font-mono text-[10.5px] tracking-[0.1em] whitespace-nowrap uppercase',
        source === 'notes' ? 'text-amber-text' : 'text-faint',
      )}
    >
      {source === 'notes' ? 'Notes' : 'Added'}
    </span>
  );
}

/** The key line of a lesson or an example, in white over the dimmer body text. */
export function Highlight({ children }: { children: ReactNode }) {
  return <p className="text-[14px] leading-relaxed font-medium text-pretty text-ink">{children}</p>;
}

/** A short intro paragraph at the top of a panel. */
export function Intro({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[80ch] text-[14px] leading-relaxed text-pretty text-dim">{children}</p>
  );
}

/**
 * Holds a Guide in its column. The Guide's tab switch sits in a scrolling panel body and can be
 * squeezed to nothing when a tab is long (it hides its overflow, so it has no minimum height);
 * this keeps it at full height until the shared Guide does that itself.
 */
export function GuideColumn({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col [&_[role=radiogroup]]:shrink-0">{children}</div>
  );
}
