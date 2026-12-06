/**
 * @file src/components/library/SoundCategories.tsx
 * @author Asifur Rahman
 * @description The eleven sound categories under Live's Sounds label, as a table from 768px and as
 * cards on phones. Exports SoundCategories, a server component.
 */

import { LIBRARY_COPY, SOUND_CATEGORIES } from '@/content/library';

const COPY = LIBRARY_COPY.browser.categories;
const HEAD = 'px-4 py-3 font-normal';

/** The eleven categories under Sounds. A table from 768px, cards below. */
export function SoundCategories() {
  return (
    <section
      id="sound-categories"
      aria-labelledby="sound-categories-title"
      className="flex scroll-mt-[calc(var(--header-h,0px)+16px)] flex-col gap-3"
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3
          id="sound-categories-title"
          className="font-sans text-[20px] font-semibold tracking-normal"
        >
          {COPY.title}
        </h3>
        <span className="font-mono text-[11px] tracking-[0.08em] text-amber uppercase">
          My notes
        </span>
      </div>
      <p className="max-w-[62ch] text-[15px] text-dim">{COPY.intro}</p>

      <div className="hidden overflow-hidden rounded-[4px] border border-line bg-panel md:block">
        <table className="w-full table-fixed border-collapse text-left">
          <caption className="sr-only">{COPY.caption}</caption>
          <colgroup>
            <col className="w-[24%]" />
            <col className="w-[40%]" />
            <col className="w-[36%]" />
          </colgroup>
          <thead>
            <tr className="font-mono text-[12px] tracking-[0.1em] text-dim uppercase">
              <th scope="col" className={HEAD}>
                {COPY.columns.name}
              </th>
              <th scope="col" className={HEAD}>
                {COPY.columns.sound}
              </th>
              <th scope="col" className={HEAD}>
                {COPY.columns.use}
              </th>
            </tr>
          </thead>
          <tbody>
            {SOUND_CATEGORIES.map((c) => (
              <tr key={c.name} className="border-t border-line align-top">
                <th scope="row" className="px-4 py-3 text-[15px] font-semibold">
                  {c.name}
                </th>
                <td className="px-4 py-3 text-[14px] text-dim">{c.sound}</td>
                <td className="px-4 py-3 text-[14px]">{c.use}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul aria-label={COPY.caption} className="flex flex-col gap-1.5 md:hidden">
        {SOUND_CATEGORIES.map((c) => (
          <li
            key={c.name}
            className="flex flex-col gap-1 rounded-[4px] border border-line bg-panel px-4 py-3"
          >
            <h4 className="font-sans text-[16px] font-semibold tracking-normal">{c.name}</h4>
            <p className="text-[14px] text-dim">{c.sound}</p>
            <p className="text-[14px]">
              <span className="label mr-1.5 text-[11px]">{COPY.columns.use}</span>
              {c.use}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
