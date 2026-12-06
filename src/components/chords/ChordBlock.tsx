/**
 * @file src/components/chords/ChordBlock.tsx
 * @author Asifur Rahman
 * @description The orange chord block (roman numeral over chord name) used in the loop builder and
 * the starting-loop cards. Exports `ChordBlock`.
 */

interface ChordBlockProps {
  roman: string;
  name: string;
  /** Lit while the chord is sounding in the loop. */
  lit?: boolean;
  className?: string;
}

/** An orange chord block: the roman numeral over the chord name. */
export function ChordBlock({ roman, name, lit = false, className = '' }: ChordBlockProps) {
  return (
    <span
      className={`flex flex-col gap-0.5 rounded-[3px] px-2.5 py-2 text-bg transition-colors duration-100 ${className}`}
      style={{ background: lit ? '#FFFFFF' : 'var(--color-orange)' }}
    >
      <span className="font-mono text-[12px] font-medium">{roman}</span>
      <span className="font-display text-[18px] leading-tight font-semibold tracking-[-0.01em]">
        {name}
      </span>
    </span>
  );
}
