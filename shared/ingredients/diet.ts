import {
  ALLERGENS,
  DIETS,
  type Allergen,
  type Diet,
  type Trait,
} from '../domain';
import type { Ingredient } from '../schema/ingredient';

/** Traits that each diet rules out. */
export const DIET_EXCLUDES: Record<Diet, readonly Trait[]> = {
  vegetarian: ['meat', 'poultry', 'fish', 'shellfish', 'egg'],
  vegan: ['meat', 'poultry', 'fish', 'shellfish', 'egg', 'dairy', 'honey'],
  jain: [
    'meat',
    'poultry',
    'fish',
    'shellfish',
    'egg',
    'honey',
    'root',
    'allium',
    'fungus',
  ],
  'gluten-free': [],
  'dairy-free': ['dairy'],
  'nut-free': [],
};

/** Allergens that each diet rules out. */
export const DIET_EXCLUDES_ALLERGENS: Record<Diet, readonly Allergen[]> = {
  vegetarian: [],
  vegan: [],
  jain: [],
  'gluten-free': ['gluten'],
  'dairy-free': ['dairy'],
  'nut-free': ['tree-nuts', 'peanuts'],
};

type IngredientFacts = Pick<Ingredient, 'traits' | 'allergens'>;

export function ingredientFitsDiet(
  ingredient: IngredientFacts,
  diet: Diet,
): boolean {
  return (
    !ingredient.traits.some((t) => DIET_EXCLUDES[diet].includes(t)) &&
    !ingredient.allergens.some((a) => DIET_EXCLUDES_ALLERGENS[diet].includes(a))
  );
}

/** Diets every listed ingredient is compatible with, in canonical order. */
export function deriveDiets(ingredients: readonly IngredientFacts[]): Diet[] {
  return DIETS.filter((diet) =>
    ingredients.every((ingredient) => ingredientFitsDiet(ingredient, diet)),
  );
}

/** Union of all allergens across ingredients, in canonical order. */
export function deriveAllergens(
  ingredients: readonly IngredientFacts[],
): Allergen[] {
  const present = new Set(ingredients.flatMap((i) => i.allergens));
  return ALLERGENS.filter((allergen) => present.has(allergen));
}

/** Which listed ingredients break a diet, for "why not vegan?" hints. */
export function conflictsForDiet<T extends IngredientFacts>(
  ingredients: readonly T[],
  diet: Diet,
): T[] {
  return ingredients.filter((i) => !ingredientFitsDiet(i, diet));
}
