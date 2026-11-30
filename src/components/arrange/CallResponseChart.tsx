import { CALL_RESPONSE } from '@/content/arrange';

const EMPTY = '#2B2B2B';

function Row({
  name,
  text,
  color,
  first,
}: {
  name: string;
  text: string;
  color: string;
  /** Plays in bars 1–2 (the call) rather than 3–4 (the response). */
  first: boolean;
}) {
  const filled = (
    <div
      className="col-span-2 flex h-[34px] min-w-0 items-center truncate rounded-[3px] px-2.5 text-[13px] font-semibold text-bg"
      style={{ background: color }}
    >
      {text}
    </div>
  );
  const empty = <div className="col-span-2 h-[34px] rounded-[3px]" style={{ background: EMPTY }} />;
  return (
    // Below 768px the name sits above its row, so the four bars use the full width.
    <div className="flex flex-col gap-1 md:flex-row md:items-center md:gap-2.5">
      <span className="text-[12px] leading-tight font-semibold md:hidden" style={{ color }}>
        {name}
      </span>
      <div
        className="hidden h-[34px] w-[92px] flex-none items-center rounded-[3px] px-2 text-[13px] font-semibold text-bg md:flex"
        style={{ background: color }}
      >
        {name}
      </div>
      <div className="grid min-w-0 grid-cols-4 gap-[3px] md:flex-1">
        {first ? filled : empty}
        {first ? empty : filled}
      </div>
    </div>
  );
}

/** Four bars: the call in bars 1–2, the response in bars 3–4. */
export function CallResponseChart() {
  const C = CALL_RESPONSE;
  return (
    <div className="min-w-0 rounded-[4px] border border-line bg-panel p-3 md:p-5">
      <div role="img" aria-label={C.ariaLabel} className="flex flex-col gap-1">
        <div className="flex gap-2.5">
          <div className="hidden w-[92px] flex-none md:block" />
          <div className="grid min-w-0 flex-1 grid-cols-4 font-mono text-[12px] text-dim">
            {C.bars.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
        <Row {...C.call} first />
        <Row {...C.response} first={false} />
      </div>
    </div>
  );
}
