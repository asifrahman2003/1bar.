/**
 * @file src/components/bass/BassPatterns.tsx
 * @author Asifur Rahman
 * @description The Patterns browser on the Bass page: every one-bar preset as a list row with a
 * mini picture of where its notes fall. Picking one loads it into the builder. Exports
 * BassPatterns.
 */
'use client';

import { List, ListRow, Panel } from '@/components/v3';
import { BASS_PATTERNS, BASS_ROLES, bassCells } from '@/theory/bass';
import { useBass } from '@/store/bass';
import { HELD } from './bassRows';

/** One bar of a preset as 16 thin marks: role colours for notes, brown while a note rings. */
function MiniPattern({ index }: { index: number }) {
  const cells = bassCells(BASS_PATTERNS[index]!);
  return (
    <span aria-hidden="true" className="grid grid-cols-16 gap-px">
      {cells.map((c, i) => (
        <span
          key={i}
          className="h-1.5 rounded-[1px]"
          style={{
            background:
              c.kind === 'hit'
                ? BASS_ROLES[c.role].color
                : c.kind === 'held'
                  ? HELD
                  : i % 4 === 0
                    ? 'var(--color-line-strong)'
                    : 'var(--color-raised)',
          }}
        />
      ))}
    </span>
  );
}

/** The presets as a list. None is selected once the line is edited. */
export function BassPatterns({ onPick }: { onPick?: () => void }) {
  const patternIndex = useBass((s) => s.patternIndex);
  const edited = useBass((s) => s.edited);

  return (
    <Panel
      title="Patterns"
      color="var(--color-orange)"
      meta={`${BASS_PATTERNS.length} styles`}
      className="flex-none"
      scroll={false}
    >
      <List label="Bass patterns" fill>
        {BASS_PATTERNS.map((p, i) => (
          <ListRow
            key={p.name}
            selected={!edited && i === patternIndex}
            onSelect={() => {
              useBass.getState().loadPattern(i);
              onPick?.();
            }}
            title={<span className="whitespace-nowrap">{p.name}</span>}
          >
            <MiniPattern index={i} />
          </ListRow>
        ))}
      </List>
    </Panel>
  );
}
