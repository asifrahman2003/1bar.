/**
 * @file src/components/home/PageCards.tsx
 * @author Asifur Rahman
 * @description The grid of page cards under the home hero, one device-panel style link per page.
 */
import Link from 'next/link';
import { PAGE_CARDS } from '@/content/home';

/** One device-panel card per page, under the hero. */
export function PageCards() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-2">
      {PAGE_CARDS.map((c) => (
        <li key={c.href} className="flex">
          <Link
            href={c.href}
            className="flex w-full flex-col overflow-hidden rounded-[6px] border border-line bg-panel transition-[border-color,transform] duration-150 hover:border-faint active:scale-[0.99]"
          >
            <span
              className="block px-3 py-1.5 font-mono text-[12px] font-bold tracking-[0.06em] text-bg"
              style={{ background: c.color }}
            >
              {c.label}
            </span>
            <span className="flex flex-col gap-1.5 px-4 pb-5 pt-4">
              <span className="font-display text-[22px] font-semibold tracking-[-0.01em]">
                {c.title}
              </span>
              <span className="text-[14px] text-dim">{c.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
