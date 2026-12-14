import type { Ingredient } from './schema/ingredient';
import type { RecipeIngredient } from './schema/recipe';
import { toGrams } from './units/grams';

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

/** Share of deep-frying oil that ends up in the food. */
export const FRYING_ABSORPTION = 0.1;

const EMPTY: Nutrition = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  fiber: 0,
};

const round = (value: number, places = 0) => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

/**
 * Estimates nutrition per serving from typical per-100 g values. Ingredients
 * without a quantity ("to taste") and optional extras are left out.
 */
export function estimateNutrition(
  items: readonly RecipeIngredient[],
  lookup: (id: string) => Ingredient | undefined,
  servings: number,
): Nutrition {
  const total = { ...EMPTY };
  for (const item of items) {
    if (item.qty === undefined || item.optional) continue;
    const ingredient = lookup(item.id);
    if (!ingredient) continue;
    const grams = toGrams(item.qty, item.unit, ingredient);
    if (grams === undefined) continue;
    const factor = (grams / 100) * (item.frying ? FRYING_ABSORPTION : 1);
    total.calories += ingredient.per100g.calories * factor;
    total.protein += ingredient.per100g.protein * factor;
    total.carbs += ingredient.per100g.carbs * factor;
    total.fat += ingredient.per100g.fat * factor;
    total.fiber += ingredient.per100g.fiber * factor;
  }
  const per = Math.max(1, servings);
  return {
    calories: round(total.calories / per),
    protein: round(total.protein / per, 1),
    carbs: round(total.carbs / per, 1),
    fat: round(total.fat / per, 1),
    fiber: round(total.fiber / per, 1),
  };
}
