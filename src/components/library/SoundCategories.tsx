/**
 * @file src/components/library/SoundCategories.tsx
 * @author Asifur Rahman
 * @description The eleven sound categories under Live's Sounds label, as a v3 reference table in
 * a Panel. Exports SoundCategories.
 */

import { Panel, RefTable, type RefTableData } from '@/components/v3';
import { LIBRARY_COPY, SOUND_CATEGORIES } from '@/content/library';

const COPY = LIBRARY_COPY.browser.categories;

const TABLE: RefTableData = {
  id: 'sound-categories-table',
  title: COPY.caption,
  columns: [COPY.columns.name, `${COPY.columns.sound} · ${COPY.columns.use}`],
  groups: [
    {
      rows: SOUND_CATEGORIES.map((c) => ({
        term: c.name,
        text: `${c.sound}. **${COPY.columns.use}:** ${c.use}.`,
      })),
    },
  ],
};

/** The eleven categories under Sounds. The Sounds label links here (#sound-categories). */
export function SoundCategories({ grow }: { grow?: boolean }) {
  return (
    <Panel title={COPY.title} color="var(--color-blue)" meta="Notes" grow={grow}>
      <div id="sound-categories" className="flex scroll-mt-2 flex-col gap-3">
        <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{COPY.intro}</p>
        <RefTable table={TABLE} termWidth={128} />
      </div>
    </Panel>
  );
}
