import ingredientData from '../../data/ingredients.json';
import { buildCatalogue, type Catalogue } from '../catalogue';
import type { Recipe } from '../types/recipe';

export interface FixtureRecipe {
  id: string;
  name?: { en: string; native: string; lang: string };
  aka?: string[];
  cuisine?: string;
  region?: string;
  course?: string[];
  festivals?: string[];
  description?: string;
  prep?: number;
  cook?: number;
  servings?: number;
  difficulty?: string;
  spice?: number;
  diet?: string[];
  allergens?: string[];
  ingredients?: {
    id: string;
    qty?: number;
    unit?: string;
    optional?: boolean;
  }[];
  steps?: string[];
  tags?: string[];
}

/** A valid raw recipe with sensible defaults, for tests. */
export function rawFixture(recipe: FixtureRecipe) {
  const title = recipe.id
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return {
    name: { en: title, native: title, lang: 'ne' },
    cuisine: 'nepali',
    region: 'hills',
    course: ['main'],
    description: `${title} is a dish made up for the search engine tests.`,
    prep: 10,
    cook: 20,
    servings: 2,
    difficulty: 'easy',
    spice: 1,
    ingredients: [{ id: 'rice', qty: 100, unit: 'g' }, { id: 'salt' }],
    steps: ['Cook it.', 'Serve it.'],
    art: { dish: 'rice-plate', colour: '#ffffff' },
    ...recipe,
  };
}

export function fixtureCatalogue(recipes: readonly FixtureRecipe[]): Catalogue {
  return buildCatalogue(ingredientData, [recipes.map(rawFixture)]);
}

export function fixtureRecipes(recipes: readonly FixtureRecipe[]): Recipe[] {
  return [...fixtureCatalogue(recipes).recipes];
}
