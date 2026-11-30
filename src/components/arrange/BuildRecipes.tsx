import { Panel } from '@/components/ui/Panel';
import { RECIPES } from '@/content/arrange';
import { StepList } from './Cards';

/** Breakdown, build-up and drop as three device panels with the moves in order. */
export function BuildRecipes() {
  return (
    <div className="grid items-start gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
      {RECIPES.map((r) => (
        <Panel key={r.title} title={r.title} color={r.color} meta={r.meta}>
          <StepList steps={r.steps} />
        </Panel>
      ))}
    </div>
  );
}
