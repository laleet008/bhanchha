import type { Cuisine, Festival, IngredientCategory } from '../domain';
import type { PantryMatch } from '../search/pantry';
import type { Suggestion } from '../search/suggest';
import type { Substitution } from '../schema/substitution';
import type { LocalisedName, Recipe, RecipeSummary } from '../types/recipe';

export type { SearchResponse } from '../search/types';

/** A substitution with the replacement ingredient's names filled in. */
export type SubstitutionOption = Substitution & {
  name?: LocalisedName | undefined;
};

export interface RecipeResponse {
  recipe: Recipe;
  similar: RecipeSummary[];
  /** Substitution options keyed by ingredient id, for this recipe only. */
  substitutions: Record<string, SubstitutionOption[]>;
}

export interface RecipesResponse {
  recipes: Recipe[];
  /** Requested ids that do not exist (e.g. removed since being saved). */
  missing: string[];
}

export interface SuggestResponse {
  suggestions: Suggestion[];
}

export interface IngredientOption {
  id: string;
  name: LocalisedName;
  aliases: string[];
  category: IngredientCategory;
  staple: boolean;
  /** How many recipes use it. */
  recipes: number;
}

export interface MetaResponse {
  recipeCount: number;
  cuisines: Partial<Record<Cuisine, number>>;
  festivals: Partial<Record<Festival, number>>;
  regions: Record<string, number>;
  ingredients: IngredientOption[];
}

export interface PantryResponse {
  results: PantryMatch[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
}
