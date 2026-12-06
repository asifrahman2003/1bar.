/**
 * @file src/components/play/FullPiano.tsx
 * @author Asifur Rahman
 * @description A full 88-key piano (A-1 to C7 in Live's numbering, MIDI 21 to 108) that lights the
 * notes you hold. It never moves or resizes as you play, so your hands always find the same
 * place. Exports FullPiano.
 *
 * Display only: the keys are not buttons. The role="img" label names every held note.
 */

import { midiLabel, octaveOf } from '@/theory/notes';

const LOWEST = 21;
const HIGHEST = 108;
const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

interface Key {
  midi: number;
  /** For white keys, their index from the left; for black keys, the white key below them. */
  white: number;
}

const WHITES: Key[] = [];
const BLACKS: Key[] = [];
for (let midi = LOWEST, w = 0; midi <= HIGHEST; midi++) {
  if (BLACK_PCS.has(midi % 12)) BLACKS.push({ midi, white: w - 1 });
  else WHITES.push({ midi, white: w++ });
}
const WHITE_WIDTH = 100 / WHITES.length;
/** A black key is about 0.6 of a white key wide. */
const BLACK_WIDTH = WHITE_WIDTH * 0.6;
const MIDDLE_C = 60;

interface FullPianoProps {
  /** Held MIDI notes → their names, spelled for the key ("B♭"). */
  held: ReadonlyMap<number, string>;
}

export function FullPiano({ held }: FullPianoProps) {
  const names = [...held.entries()].sort(([a], [b]) => a - b).map(([m, n]) => midiLabel(m, n));
  const label = `Full piano keyboard, ${midiLabel(LOWEST, 'A')} to ${midiLabel(HIGHEST, 'C')}, ${
    names.length ? `with ${names.join(' ')} held` : 'with no notes held'
  }`;

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="img"
        aria-label={label}
        className="relative flex h-[150px] overflow-hidden rounded-[3px] border border-line bg-[#E4E4E4] max-[820px]:h-[96px]"
      >
        {WHITES.map(({ midi }) => {
          const name = held.get(midi);
          return (
            <span
              key={midi}
              aria-hidden="true"
              data-held={name ? midi : undefined}
              className="relative flex min-w-0 flex-1 items-end justify-center border-r border-[#B8B8B8] pb-1.5 font-mono text-[10px] font-bold text-bg last:border-r-0"
              style={name ? { background: 'var(--color-amber)' } : undefined}
            >
              {/* Note names fit on the keys from tablet width up. */}
              <span className="max-[820px]:hidden">{name ?? ''}</span>
              {midi === MIDDLE_C && !name ? (
                <span className="absolute bottom-1.5 size-1.5 rounded-full bg-faint" />
              ) : null}
            </span>
          );
        })}
        {BLACKS.map(({ midi, white }) => {
          const name = held.get(midi);
          return (
            <span
              key={midi}
              aria-hidden="true"
              data-held={name ? midi : undefined}
              className="absolute top-0 h-[62%] rounded-b-[2px]"
              style={{
                left: `${(white + 1) * WHITE_WIDTH - BLACK_WIDTH / 2}%`,
                width: `${BLACK_WIDTH}%`,
                background: name ? 'var(--color-amber)' : '#111',
              }}
            />
          );
        })}
      </div>
      {/* Octave labels under each C; the dot on the keyboard marks middle C (C3 in Live). */}
      <div aria-hidden="true" className="relative h-4 font-mono text-[11px] text-dim">
        {WHITES.filter((k) => k.midi % 12 === 0).map(({ midi, white }) => (
          <span
            key={midi}
            // The top C is the last key: align it to the edge so it never pokes out.
            className={`absolute ${midi === HIGHEST ? 'right-0' : '-translate-x-1/2'}`}
            style={midi === HIGHEST ? undefined : { left: `${(white + 0.5) * WHITE_WIDTH}%` }}
          >
            C{octaveOf(midi)}
          </span>
        ))}
      </div>
    </div>
  );
}
