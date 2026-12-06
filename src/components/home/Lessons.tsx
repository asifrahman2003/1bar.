/**
 * @file src/components/home/Lessons.tsx
 * @author Asifur Rahman
 * @description Link cards to Ableton's free online lessons, each paired with the part of this site
 * it backs up.
 */
import { LESSONS } from '@/content/home';

/** Link cards to Ableton's free lessons, each paired with the part of this site it backs up. */
export function Lessons() {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {LESSONS.map((l) => (
        <li key={l.title} className="flex">
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full flex-col gap-1.5 rounded-[6px] border border-line bg-panel p-[18px] text-ink transition-colors duration-150 hover:border-faint"
          >
            <span className="font-mono text-[12px] text-amber">{l.kicker}</span>
            <span className="text-[18px] font-semibold leading-snug">{l.title}</span>
            <span className="text-[13px] text-dim">Pairs with: {l.pairs}</span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
