/**
 * @file src/components/ui/SelectChevron.tsx
 * @author Asifur Rahman
 * @description The small down-arrow drawn over a native <select> whose own arrow is hidden
 * (`appearance-none`), so every dropdown on the site has the same arrow in the same place.
 * Exports SelectChevron. Put it inside a `relative` wrapper next to the select.
 */

export function SelectChevron({ className = 'right-3 text-dim' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="12"
      height="12"
      viewBox="0 0 10 10"
      className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${className}`}
    >
      <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
