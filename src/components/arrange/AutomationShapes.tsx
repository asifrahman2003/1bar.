import { SHAPES } from '@/content/arrange';

/** The five automation shapes, each drawn as a small automation lane. */
export function AutomationShapes() {
  return (
    <ul className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))]">
      {SHAPES.map((s) => (
        <li
          key={s.name}
          className="flex flex-col gap-2 rounded-[4px] border border-line bg-panel p-3.5"
        >
          <div className="rounded-[3px] bg-well p-1.5">
            <svg
              role="img"
              aria-label={s.ariaLabel}
              viewBox="0 0 200 60"
              preserveAspectRatio="none"
              className="block h-[60px] w-full"
            >
              <path
                d={s.path}
                fill="none"
                stroke="var(--color-amber)"
                strokeWidth={2.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <span className="text-[16px] font-semibold">{s.name}</span>
          <span className="text-[14px] text-dim">{s.body}</span>
        </li>
      ))}
    </ul>
  );
}
