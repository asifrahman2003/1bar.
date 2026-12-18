/**
 * @file src/components/bass/BassNoteToolbar.tsx
 * @author Asifur Rahman
 * @description The toolbar for the selected bass note: role, octave, accent, length and delete.
 */
'use client';

import { Button } from '@/components/v3';
import { BASS_ROLES } from '@/theory/bass';
import { ROLE_CYCLE, ROLE_NAMES, lengthName, maxLength, type BassNote } from '@/theory/bassline';
import { positionName } from '@/theory/grid';
import { BASSLINE_COPY as COPY } from '@/content/bassline';
import { useBass } from '@/store/bass';

const LABEL = 'v3-label whitespace-nowrap';

interface BassNoteToolbarProps {
  /** The selected step, or -1. */
  step: number;
  /** Called after a change, to let you hear it. */
  onChange: (step: number) => void;
}

/** Role, octave, accent, length and delete for the selected bass note. */
export function BassNoteToolbar({ step, onChange }: BassNoteToolbarProps) {
  const line = useBass((s) => s.line);
  const n: BassNote | null = step >= 0 ? (line[step] ?? null) : null;
  const b = useBass.getState;

  if (!n) return <p className="text-[13px] text-faint">{COPY.noneSelected}</p>;

  const change = (patch: Partial<BassNote>) => {
    b().updateNote(step, patch);
    onChange(step);
  };
  const max = maxLength(line, step);

  return (
    <div
      role="group"
      aria-label={`${COPY.selected}, ${positionName(step)}`}
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded border border-line bg-inset/60 px-3 py-2"
    >
      <span className="flex items-center gap-2 font-mono text-[12px] whitespace-nowrap text-ink">
        <span className={LABEL}>{COPY.selected}</span> {positionName(step)} · {lengthName(n.length)}
      </span>
      <div role="group" aria-label={COPY.role} className="flex flex-wrap items-center gap-1">
        {ROLE_CYCLE.map((r) => (
          <Button
            key={r}
            size="sm"
            pressed={n.role === r}
            aria-label={ROLE_NAMES[r]}
            className="min-w-8 !px-2 font-mono"
            onClick={() => change({ role: r })}
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-[2px]"
              style={{ background: BASS_ROLES[r].color }}
            />
            {BASS_ROLES[r].mark}
          </Button>
        ))}
      </div>
      <div role="group" aria-label={COPY.octave} className="flex flex-wrap items-center gap-1">
        <span aria-hidden="true" className={`${LABEL} pr-1`}>
          {COPY.octave}
        </span>
        {COPY.octaves.map((o) => (
          <Button
            key={o.value}
            size="sm"
            pressed={n.octave === o.value}
            aria-label={`Octave ${o.label.toLowerCase()}`}
            onClick={() => change({ octave: o.value })}
          >
            {o.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <Button size="sm" pressed={n.accent} onClick={() => change({ accent: !n.accent })}>
          {COPY.accent}
        </Button>
        <Button
          size="sm"
          className="aria-disabled:opacity-40"
          aria-disabled={n.length <= 1}
          onClick={() => {
            if (n.length <= 1) return;
            b().nudgeLength(step, -1);
            onChange(step);
          }}
        >
          {COPY.shorter}
        </Button>
        <Button
          size="sm"
          className="aria-disabled:opacity-40"
          aria-disabled={n.length >= max}
          onClick={() => {
            if (n.length >= max) return;
            b().nudgeLength(step, 1);
            onChange(step);
          }}
        >
          {COPY.longer}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => b().remove(step)}>
          {COPY.delete}
        </Button>
      </div>
    </div>
  );
}
