import ingredientData from '../data/ingredients.json';
import substitutionData from '../data/substitutions.json';
import { recipeFiles } from './recipeFiles';
import { estimateNutrition } from './nutrition';
import { ingredientListSchema, type Ingredient } from './schema/ingredient';
import { rawRecipeSchema, type ParsedRecipe } from './schema/recipe';
import {
  substitutionListSchema,
  type Substitution,
} from './schema/substitution';
import type { Recipe, ResolvedIngredient } from './types/recipe';

export class CatalogueError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CatalogueError';
  }
}

export interface Catalogue {
  ingredients: readonly Ingredient[];
  ingredientById: ReadonlyMap<string, Ingredient>;
  recipes: readonly Recipe[];
  recipeById: ReadonlyMap<string, Recipe>;
  substitutions: ReadonlyMap<string, readonly Substitution[]>;
}

export function resolveRecipe(
  parsed: ParsedRecipe,
  ingredientById: ReadonlyMap<string, Ingredient>,
): Recipe {
  const ingredients: ResolvedIngredient[] = parsed.ingredients.map((line) => {
    const ingredient = ingredientById.get(line.id);
    if (!ingredient) {
      throw new CatalogueError(
        `Recipe "${parsed.id}" uses unknown ingredient "${line.id}"`,
      );
    }
    return {
      ...line,
      name: ingredient.name,
      category: ingredient.category,
      staple: ingredient.staple,
      allergens: ingredient.allergens,
    };
  });
  return {
    ...parsed,
    region: parsed.region,
    ingredients,
    totalMinutes: parsed.prep + parsed.cook,
    nutrition: estimateNutrition(
      parsed.ingredients,
      (id) => ingredientById.get(id),
      parsed.servings,
    ),
    source: 'catalogue',
  };
}

/** Validates raw JSON data and builds lookup tables. Throws on bad data. */
export function buildCatalogue(
  rawIngredients: unknown,
  rawRecipeFiles: readonly unknown[],
  rawSubstitutions: unknown = [],
): Catalogue {
  const ingredientsResult = ingredientListSchema.safeParse(rawIngredients);
  if (!ingredientsResult.success) {
    throw new CatalogueError(
      `Invalid ingredients: ${ingredientsResult.error.message}`,
    );
  }
  const ingredients = ingredientsResult.data;
  const ingredientById = new Map(ingredients.map((i) => [i.id, i]));

  const recipes: Recipe[] = [];
  const recipeById = new Map<string, Recipe>();
  const rawRecipes: unknown[] = rawRecipeFiles.flatMap((file): unknown[] =>
    Array.isArray(file) ? (file as unknown[]) : [file],
  );
  rawRecipes.forEach((raw, index) => {
    const result = rawRecipeSchema.safeParse(raw);
    if (!result.success) {
      const id =
        typeof raw === 'object' && raw !== null && 'id' in raw
          ? String(raw.id)
          : `#${index}`;
      throw new CatalogueError(
        `Invalid recipe ${id}: ${result.error.issues
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join('; ')}`,
      );
    }
    if (recipeById.has(result.data.id)) {
      throw new CatalogueError(`Duplicate recipe id "${result.data.id}"`);
    }
    const recipe = resolveRecipe(result.data, ingredientById);
    recipes.push(recipe);
    recipeById.set(recipe.id, recipe);
  });

  const substitutionResult = substitutionListSchema.safeParse(rawSubstitutions);
  if (!substitutionResult.success) {
    throw new CatalogueError(
      `Invalid substitutions: ${substitutionResult.error.message}`,
    );
  }
  const substitutions = new Map<string, Substitution[]>();
  for (const entry of substitutionResult.data) {
    for (const option of entry.options) {
      if (
        !ingredientById.has(entry.id) ||
        (option.id && !ingredientById.has(option.id))
      ) {
        throw new CatalogueError(
          `Substitution for "${entry.id}" refers to an unknown ingredient`,
        );
      }
    }
    substitutions.set(entry.id, entry.options);
  }

  return { ingredients, ingredientById, recipes, recipeById, substitutions };
}

let cached: Catalogue | undefined;

/** The validated built-in catalogue, built once per process. */
export function getCatalogue(): Catalogue {
  cached ??= buildCatalogue(ingredientData, recipeFiles, substitutionData);
  return cached;
}
