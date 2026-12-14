import type { Recipe } from '@shared/types/recipe';
import { SITE_URL } from '@/lib/site';

const isoMinutes = (minutes: number) => `PT${String(minutes)}M`;

/** schema.org Recipe data, so search engines can show rich results. */
export function recipeJsonLd(recipe: Recipe) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.name.en,
    alternateName: [recipe.name.native, ...recipe.aka],
    description: recipe.description,
    url: `${SITE_URL}/recipe/${recipe.id}`,
    recipeCuisine: recipe.cuisine,
    recipeCategory: recipe.course,
    keywords: [...recipe.tags, ...recipe.festivals].join(', '),
    prepTime: isoMinutes(recipe.prep),
    cookTime: isoMinutes(recipe.cook),
    totalTime: isoMinutes(recipe.totalMinutes),
    recipeYield: String(recipe.servings),
    recipeIngredient: recipe.ingredients.map((line) =>
      [line.qty, line.unit, line.name.en].filter(Boolean).join(' '),
    ),
    recipeInstructions: recipe.steps.map((step) => ({
      '@type': 'HowToStep',
      text: step.text,
    })),
    nutrition: {
      '@type': 'NutritionInformation',
      calories: `${String(recipe.nutrition.calories)} kcal`,
      proteinContent: `${String(recipe.nutrition.protein)} g`,
      carbohydrateContent: `${String(recipe.nutrition.carbs)} g`,
      fatContent: `${String(recipe.nutrition.fat)} g`,
      fiberContent: `${String(recipe.nutrition.fiber)} g`,
    },
  };
}
