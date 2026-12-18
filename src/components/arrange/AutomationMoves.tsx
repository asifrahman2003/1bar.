/**
 * @file src/components/arrange/AutomationMoves.tsx
 * @author Asifur Rahman
 * @description Cards for the Arrange page's automation moves: which shape to draw, on which
 * control, and why. Each card is tagged with its source (the owner's notes or added). The cards
 * pack into balanced columns, so they fit the narrow guide column and a wide panel alike.
 */
import { MOVES, MOVE_LABELS, type AutomationMove } from '@/content/arrange';
import { SourceTag } from './Cards';

function MoveCard({ move }: { move: AutomationMove }) {
  return (
    <li className="mb-2 flex break-inside-avoid flex-col gap-1.5 rounded border border-line bg-inset/60 px-3.5 py-3">
      <SourceTag source={move.source} />
      <h4 className="text-[14px] leading-snug font-semibold text-balance text-ink">{move.title}</h4>
      <dl className="flex flex-col gap-0.5 text-[12.5px]">
        <div className="flex gap-2">
          <dt className="v3-label w-[44px] flex-none text-[10.5px] leading-[18px]">
            {MOVE_LABELS.shape}
          </dt>
          <dd className="min-w-0 font-medium text-amber-text">{move.shapes.join(' or ')}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="v3-label w-[44px] flex-none text-[10.5px] leading-[18px]">
            {MOVE_LABELS.target}
          </dt>
          <dd className="min-w-0 text-ink">{move.target}</dd>
        </div>
      </dl>
      <p className="text-[13.5px] leading-relaxed text-pretty text-dim">{move.body}</p>
    </li>
  );
}

/** Musical moves: a shape from the gallery, drawn on one control. */
export function AutomationMoves({ label }: { label: string }) {
  return (
    <ul aria-label={label} style={{ columns: '3 240px', columnGap: 8 }}>
      {MOVES.map((m) => (
        <MoveCard key={m.title} move={m} />
      ))}
    </ul>
  );
}
