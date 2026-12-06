/**
 * @file src/components/bass/BassNoteToolbar.tsx
 * @author Asifur Rahman
 * @description The toolbar for the selected bass note: role, octave, accent, length and delete.
 */
'use client';

import { OptionButton } from '@/components/ui/OptionButton';
import { BASS_ROLES } from '@/theory/bass';
import { ROLE_CYCLE, ROLE_NAMES, lengthName, maxLength, type BassNote } from '@/theory/bassline';
import { positionName } from '@/theory/grid';
import { BASSLINE_COPY as COPY } from '@/content/bassline';
import { useBass } from '@/store/bass';

const LABEL = 'font-mono text-[11px] uppercase tracking-[0.1em] text-dim';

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

  if (!n) return <p className="text-[13px] text-dim">{COPY.noneSelected}</p>;

  const change = (patch: Partial<BassNote>) => {
    b().updateNote(step, patch);
    onChange(step);
  };
  const max = maxLength(line, step);

  return (
    <div
      role="group"
      aria-label={`${COPY.selected}, ${positionName(step)}`}
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[4px] border border-line bg-inset px-3 py-2"
    >
      <span className="font-mono text-[12px] text-ink">
        <span className={LABEL}>{COPY.selected}</span> {positionName(step)} · {lengthName(n.length)}
      </span>
      <div role="group" aria-label={COPY.role} className="flex flex-wrap items-center gap-1">
        {ROLE_CYCLE.map((r) => (
          <OptionButton
            key={r}
            mono
            on={n.role === r}
            color={BASS_ROLES[r].color}
            label={ROLE_NAMES[r]}
            onClick={() => change({ role: r })}
          >
            {BASS_ROLES[r].mark}
          </OptionButton>
        ))}
      </div>
      <div role="group" aria-label={COPY.octave} className="flex flex-wrap items-center gap-1">
        <span aria-hidden="true" className={`${LABEL} pr-1`}>
          {COPY.octave}
        </span>
        {COPY.octaves.map((o) => (
          <OptionButton
            key={o.value}
            on={n.octave === o.value}
            color="var(--color-orange)"
            label={`Octave ${o.label.toLowerCase()}`}
            onClick={() => change({ octave: o.value })}
          >
            {o.label}
          </OptionButton>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <OptionButton
          on={n.accent}
          color="var(--color-orange)"
          onClick={() => change({ accent: !n.accent })}
        >
          {COPY.accent}
        </OptionButton>
        <button
          type="button"
          className="opt aria-disabled:opacity-40"
          aria-disabled={n.length <= 1}
          onClick={() => {
            if (n.length <= 1) return;
            b().nudgeLength(step, -1);
            onChange(step);
          }}
        >
          {COPY.shorter}
        </button>
        <button
          type="button"
          className="opt aria-disabled:opacity-40"
          aria-disabled={n.length >= max}
          onClick={() => {
            if (n.length >= max) return;
            b().nudgeLength(step, 1);
            onChange(step);
          }}
        >
          {COPY.longer}
        </button>
        <button type="button" className="opt opt-ghost" onClick={() => b().remove(step)}>
          {COPY.delete}
        </button>
      </div>
    </div>
  );
}
