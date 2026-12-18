/**
 * @file src/components/v3/Arrow.tsx
 * @author Asifur Rahman
 * @description The site's link arrow: a bold stroked SVG sized to the text around it (1.15em), in
 * the text's colour. Exports Arrow.
 *
 * A forward arrow rests at ↗ and turns level to → when its link or button is hovered or focused;
 * a back arrow rests at ↖ and turns to ←. The motion lives in v3.css (.v3-arw). Touch screens
 * have no hover, so there it stays diagonal; reduced motion turns it without animating.
 */

export function Arrow({
  dir = 'right',
  className,
}: {
  /** "right" for forward and for links that leave the site, "left" for back. */
  dir?: 'right' | 'left';
  className?: string;
}) {
  const back = dir === 'left';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={['v3-arw', back ? 'v3-arw--back' : 'v3-arw--fwd', className]
        .filter(Boolean)
        .join(' ')}
    >
      <path d={back ? 'M20 12H5M11 6l-6 6 6 6' : 'M4 12h15M13 6l6 6-6 6'} />
    </svg>
  );
}
