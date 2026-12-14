import type { Recipe } from '@shared/types/recipe';
import { recipeJsonLd } from './structuredData';

export function RecipeJsonLd({ recipe }: { recipe: Recipe }) {
  // "<" is escaped so recipe text can never close the script element.
  const json = JSON.stringify(recipeJsonLd(recipe)).replace(/</g, '\\u003c');
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
