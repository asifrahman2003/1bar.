/**
 * @file src/components/v3/cx.ts
 * @author Asifur Rahman
 * @description `cx`: joins class names, skipping falsy ones. `evenColumns`: a column count that
 * fills whole rows.
 */

/** Joins class names, skipping falsy ones. */
export const cx = (...parts: (string | false | null | undefined)[]): string =>
  parts.filter(Boolean).join(' ');

/**
 * How many columns to lay `n` equal tiles out in, at most `max`, so every row is full: 4 tiles
 * go 4 or 2 across, 6 go 3, never 3 and an orphan. Falls back to half (rounded up) when nothing
 * divides evenly.
 */
export function evenColumns(n: number, max: number): number {
  if (n <= max) return Math.max(1, n);
  for (let c = max; c >= 2; c--) if (n % c === 0) return c;
  return Math.min(max, Math.ceil(n / 2));
}
