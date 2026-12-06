/**
 * @file src/components/chords/PlayIcon.tsx
 * @author Asifur Rahman
 * @description A shared SVG icon for the Chords page. Exports `PlayIcon`.
 */

/** The small play triangle used on the Chords page buttons. */
export function PlayIcon({ color = 'currentColor' }: { color?: string }) {
  return (
    <svg aria-hidden="true" width="12" height="14" viewBox="0 0 12 14" className="shrink-0">
      <path d="M0 0l12 7-12 7z" fill={color} />
    </svg>
  );
}
