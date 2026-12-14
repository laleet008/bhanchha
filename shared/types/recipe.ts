import type {
  Allergen,
  Course,
  Cuisine,
  Diet,
  Difficulty,
  Festival,
  IngredientCategory,
  SpiceLevel,
} from '../domain';
import type { Nutrition } from '../nutrition';
import type { RecipeArt, RecipeIngredient, RecipeStep } from '../schema/recipe';

export interface LocalisedName {
  en: string;
  ne: string;
  hi: string;
}

/** A recipe ingredient line with catalogue facts attached. */
export interface ResolvedIngredient extends RecipeIngredient {
  name: LocalisedName;
  category: IngredientCategory;
  staple: boolean;
  allergens: Allergen[];
}

export interface RecipeName {
  en: string;
  native: string;
  lang: string;
}

/** The full recipe as served by the API. */
export interface Recipe {
  id: string;
  name: RecipeName;
  aka: string[];
  cuisine: Cuisine;
  region: string;
  course: Course[];
  festivals: Festival[];
  description: string;
  prep: number;
  cook: number;
  rest: number;
  totalMinutes: number;
  servings: number;
  difficulty: Difficulty;
  spice: SpiceLevel;
  diet: Diet[];
  allergens: Allergen[];
  ingredients: ResolvedIngredient[];
  steps: RecipeStep[];
  tips: string[];
  art: RecipeArt;
  tags: string[];
  nutrition: Nutrition;
  /** Present on recipes created by the user rather than the catalogue. */
  source?: 'catalogue' | 'user';
}

/** Compact form used in search results and lists. */
export type RecipeSummary = Pick<
  Recipe,
  | 'id'
  | 'name'
  | 'cuisine'
  | 'region'
  | 'course'
  | 'festivals'
  | 'description'
  | 'totalMinutes'
  | 'servings'
  | 'difficulty'
  | 'spice'
  | 'diet'
  | 'allergens'
  | 'art'
  | 'nutrition'
> & { ingredientCount: number };

export function toSummary(recipe: Recipe): RecipeSummary {
  return {
    id: recipe.id,
    name: recipe.name,
    cuisine: recipe.cuisine,
    region: recipe.region,
    course: recipe.course,
    festivals: recipe.festivals,
    description: recipe.description,
    totalMinutes: recipe.totalMinutes,
    servings: recipe.servings,
    difficulty: recipe.difficulty,
    spice: recipe.spice,
    diet: recipe.diet,
    allergens: recipe.allergens,
    art: recipe.art,
    nutrition: recipe.nutrition,
    ingredientCount: recipe.ingredients.length,
  };
}
