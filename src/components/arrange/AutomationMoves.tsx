/**
 * @file src/components/arrange/AutomationMoves.tsx
 * @author Asifur Rahman
 * @description Cards for the Arrange page's automation moves: which shape to draw, on which
 * control, and why. Each card is tagged with its source (the owner's notes or added).
 */
import { MOVES, MOVE_LABELS, SOURCE_LABEL, type AutomationMove } from '@/content/arrange';

function MoveCard({ move }: { move: AutomationMove }) {
  return (
    <li className="flex min-w-0 flex-col gap-2.5 rounded-[4px] border border-line bg-panel p-5">
      <span
        className={`font-mono text-[12px] tracking-[0.1em] ${move.source === 'notes' ? 'text-amber' : 'text-blue'}`}
      >
        {SOURCE_LABEL[move.source]}
      </span>
      <h4 className="text-[19px]">{move.title}</h4>
      <dl className="flex flex-col gap-1 font-mono text-[13px]">
        <div className="flex gap-2">
          <dt className="w-[52px] shrink-0 tracking-[0.1em] text-dim">{MOVE_LABELS.shape}</dt>
          <dd className="min-w-0 text-amber">{move.shapes.join(' or ')}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-[52px] shrink-0 tracking-[0.1em] text-dim">{MOVE_LABELS.target}</dt>
          <dd className="min-w-0">{move.target}</dd>
        </div>
      </dl>
      <p className="text-[15px] text-dim">{move.body}</p>
    </li>
  );
}

/** Musical moves: a shape from the list above, drawn on one control. */
export function AutomationMoves({ label }: { label: string }) {
  return (
    <ul
      aria-label={label}
      className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]"
    >
      {MOVES.map((m) => (
        <MoveCard key={m.title} move={m} />
      ))}
    </ul>
  );
}
