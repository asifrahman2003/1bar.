/**
 * @file src/components/arrange/BuildRecipes.tsx
 * @author Asifur Rahman
 * @description Breakdown, build-up and drop recipes from the Arrange page content, as the guide
 * column of the Tension and drops view: one tab per recipe, the moves in order.
 */
import { Guide } from '@/components/v3';
import { RECIPES, RECIPES_TITLE } from '@/content/arrange';
import { guideSteps } from './Cards';

/** Breakdown, build-up and drop as guide tabs with the moves in order. */
export function BuildRecipes() {
  return (
    <Guide
      title={RECIPES_TITLE}
      color="var(--color-violet)"
      tabs={RECIPES.map((r) => ({
        id: r.title.toLowerCase(),
        label: r.title,
        // The meta is a shouted label (TAKE ENERGY AWAY); as a heading it reads in sentence case.
        heading: r.meta.charAt(0) + r.meta.slice(1).toLowerCase(),
        steps: guideSteps(r.steps),
      }))}
    />
  );
}
