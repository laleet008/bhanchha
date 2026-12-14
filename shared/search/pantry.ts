import { covers } from '../ingredients/families';
import { toSummary, type Recipe, type RecipeSummary } from '../types/recipe';

export interface PantryMatch {
  recipe: RecipeSummary;
  /** Ingredients needed, excluding staples and optional extras. */
  needed: number;
  have: string[];
  missing: string[];
  /** Share of needed ingredients in the pantry, 0–1. */
  coverage: number;
}

export interface PantryOptions {
  /** Hide recipes missing more than this many ingredients. */
  maxMissing?: number | undefined;
}

/** Ingredients a recipe needs that a cook must actually go and get. */
export function neededIngredients(recipe: Recipe): string[] {
  const ids = recipe.ingredients
    .filter((line) => !line.staple && !line.optional)
    .map((line) => line.id);
  return [...new Set(ids)];
}

export function matchPantry(
  recipe: Recipe,
  pantry: readonly string[],
): PantryMatch {
  const needed = neededIngredients(recipe);
  const have: string[] = [];
  const missing: string[] = [];
  for (const id of needed) {
    if (pantry.some((owned) => covers(owned, id))) have.push(id);
    else missing.push(id);
  }
  return {
    recipe: toSummary(recipe),
    needed: needed.length,
    have,
    missing,
    coverage: needed.length === 0 ? 1 : have.length / needed.length,
  };
}

/** Worth of each pantry ingredient a recipe uses, on top of coverage. */
export const USE_BONUS = 0.1;

/**
 * How good a pantry match is: mostly coverage (can I make it?), plus a
 * little for every ingredient on hand it uses, so a dish using three of
 * the cook's ingredients beats a short one using a single one.
 */
export function pantryScore(match: PantryMatch): number {
  return match.coverage + USE_BONUS * match.have.length;
}

/**
 * Ranks recipes by pantry score, then fewest missing ingredients. Recipes
 * that use nothing from the pantry are left out.
 */
export function rankByPantry(
  recipes: readonly Recipe[],
  pantry: readonly string[],
  options: PantryOptions = {},
): PantryMatch[] {
  if (pantry.length === 0) return [];
  return recipes
    .map((recipe) => matchPantry(recipe, pantry))
    .filter(
      (match) =>
        match.have.length > 0 &&
        (options.maxMissing === undefined ||
          match.missing.length <= options.maxMissing),
    )
    .sort(
      (a, b) =>
        pantryScore(b) - pantryScore(a) ||
        a.missing.length - b.missing.length ||
        a.recipe.name.en.localeCompare(b.recipe.name.en),
    );
}
