import { TENSION, TENSION_ROWS } from '@/content/arrange';

/** A small mark for the techniques the build-and-drop demo plays, naming its lane. */
function DemoMark({ lane }: { lane: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 self-start rounded-[3px] border border-line px-1.5 py-0.5 font-mono text-[11px] leading-tight text-blue">
      <svg aria-hidden="true" width="8" height="8" viewBox="0 0 12 12">
        <path d="M3 1.5v9l7.5-4.5z" fill="currentColor" />
      </svg>
      {TENSION.demoHint}: {lane}
    </span>
  );
}

/** The owner's "What creates tension" table. A table from 768px, cards below. */
export function TensionTable() {
  return (
    <div className="flex flex-col gap-3 rounded-[4px] border border-line bg-panel p-4 md:p-5">
      <span className="font-mono text-[12px] tracking-[0.1em] text-amber">{TENSION.kicker}</span>

      <table className="hidden w-full table-fixed border-collapse text-left md:table">
        <caption className="sr-only">{TENSION.title}</caption>
        <colgroup>
          <col className="w-[28%]" />
          <col className="w-[40%]" />
          <col className="w-[32%]" />
        </colgroup>
        <thead>
          <tr className="font-mono text-[12px] tracking-[0.1em] text-dim">
            {TENSION.head.map((h) => (
              <th key={h} scope="col" className="py-2 pr-4 font-normal">
                {h}
              </th>
            ))}
            <th scope="col" className="py-2 font-normal">
              <span className="sr-only">In the demo</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {TENSION_ROWS.map((r) => (
            <tr key={r.technique} className="border-t border-line align-top">
              <th scope="row" className="py-3 pr-4 font-semibold">
                {r.technique}
              </th>
              <td className="py-3 pr-4 text-[14px] text-dim">{r.what}</td>
              <td className="py-3">{r.demoLane ? <DemoMark lane={r.demoLane} /> : null}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul aria-label={TENSION.title} className="flex flex-col md:hidden">
        {TENSION_ROWS.map((r) => (
          <li key={r.technique} className="flex flex-col gap-1.5 border-t border-line py-3">
            <h4 className="font-sans text-[16px] font-semibold tracking-normal">{r.technique}</h4>
            <p className="text-[14px] text-dim">{r.what}</p>
            {r.demoLane ? <DemoMark lane={r.demoLane} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
