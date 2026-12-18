/**
 * @file src/components/drums/DrumStyles.tsx
 * @author Asifur Rahman
 * @description The drum styles on the Drums page: the Styles browser (one list row per style,
 * grouped by family) for tablets and desktops, the "Drum style" dropdown for phones, and
 * `chooseStyle`, which loads a style and its tempo. Exports DrumStyles, DrumStyleSelect and
 * chooseStyle.
 */
'use client';

import { ListRow, Panel, Select, cx } from '@/components/v3';
import { DRUM_FAMILIES, DRUM_PATTERNS } from '@/content/drumPatterns';
import { DRUMS_VIEW_COPY } from '@/content/drums';
import { useDrums } from '@/store/drums';
import { useTransport } from '@/store/transport';

const COPY = DRUMS_VIEW_COPY.patterns;

/** Load style `i` into the sequencer. Each style brings its own tempo, as in the prototype. */
export function chooseStyle(i: number) {
  useDrums.getState().selectPattern(i);
  useTransport.getState().setBpm(DRUM_PATTERNS[i]!.bpm);
}

const FAMILIES = DRUM_FAMILIES.map((family) => ({
  family,
  styles: DRUM_PATTERNS.flatMap((p, i) => (p.family === family ? [{ p, i }] : [])),
}));

/**
 * The browser column: every style as a list row under its family's label. Hidden under 760px,
 * where the sequencer shows the dropdown instead, so only one of the two is ever in the
 * accessibility tree. The families share any spare height in proportion to their size, so the
 * rows stay evenly spaced instead of leaving a block under the last one.
 */
export function DrumStyles() {
  const patternIndex = useDrums((s) => s.patternIndex);

  return (
    <Panel
      title={COPY.stylesTitle}
      color="var(--color-pink)"
      meta={`${DRUM_PATTERNS.length} styles`}
      grow
      className="max-[759px]:hidden"
    >
      <div role="group" aria-label={COPY.styleLabel} className="-m-3.5 flex flex-1 flex-col">
        {FAMILIES.map(({ family, styles }) => (
          <div
            key={family}
            role="group"
            aria-label={family}
            className="flex flex-col"
            style={{ flexGrow: styles.length }}
          >
            <div className="v3-label flex-none border-b border-line bg-head/60 px-3 py-1.5 whitespace-nowrap">
              {family}
            </div>
            {styles.map(({ p, i }) => (
              <div key={p.name} className="flex flex-1 [&>button]:items-center">
                <ListRow
                  selected={i === patternIndex}
                  onSelect={() => chooseStyle(i)}
                  title={<span className="whitespace-nowrap">{p.name}</span>}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </Panel>
  );
}

/** The phone dropdown, with one option group per family. `always` shows it at every width. */
export function DrumStyleSelect({ always = false }: { always?: boolean }) {
  const patternIndex = useDrums((s) => s.patternIndex);
  return (
    <Select
      label={COPY.styleLabel}
      className={cx(
        'w-[210px] max-[759px]:w-auto max-[759px]:flex-1',
        !always && 'min-[760px]:hidden',
      )}
      options={DRUM_PATTERNS.map((p, i) => ({ value: i, label: p.name, group: p.family }))}
      value={patternIndex}
      onChange={chooseStyle}
    />
  );
}
