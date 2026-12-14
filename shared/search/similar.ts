import { familyRoot } from '../ingredients/families';
import type { Recipe } from '../types/recipe';

/** Ingredients that say something about a dish (not salt, water, oil…). */
function signature(recipe: Recipe): Set<string> {
  return new Set(
    recipe.ingredients
      .filter((line) => !line.staple && !line.optional)
      .map((line) => familyRoot(line.id)),
  );
}

function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let shared = 0;
  for (const value of a) if (b.has(value)) shared++;
  return shared / (a.size + b.size - shared);
}

export function similarity(a: Recipe, b: Recipe): number {
  let score = jaccard(signature(a), signature(b));
  if (a.cuisine === b.cuisine) score += 0.15;
  if (a.region === b.region) score += 0.05;
  if (a.course.some((course) => b.course.includes(course))) score += 0.1;
  if (a.festivals.some((festival) => b.festivals.includes(festival))) {
    score += 0.05;
  }
  return score;
}

/** The recipes most like `target`, best first. */
export function similarRecipes(
  target: Recipe,
  recipes: readonly Recipe[],
  limit = 4,
): Recipe[] {
  return recipes
    .filter((recipe) => recipe.id !== target.id)
    .map((recipe) => ({ recipe, score: similarity(target, recipe) }))
    .sort(
      (a, b) =>
        b.score - a.score || a.recipe.name.en.localeCompare(b.recipe.name.en),
    )
    .slice(0, limit)
    .map(({ recipe }) => recipe);
}
