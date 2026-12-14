import type { IngredientOption } from '@shared/api/responses';
import { makeTerm } from '@shared/search/index';
import { matchQuality } from '@shared/search/match';
import { tokenize } from '@shared/text/normalize';

/**
 * Ingredients matching typed text in any language or spelling
 * ("aloo", "आलु" and "potato" all find potato), best matches first and,
 * among equals, the most used ingredients first.
 */
export function filterIngredients(
  options: readonly IngredientOption[],
  text: string,
  limit = 8,
): IngredientOption[] {
  const words = tokenize(text).map(makeTerm);
  if (words.length === 0) return [];
  return options
    .map((option) => {
      const tokens = [
        option.name.en,
        option.name.ne,
        option.name.hi,
        ...option.aliases,
      ]
        .flatMap(tokenize)
        .map(makeTerm);
      // Every typed word must match some word of the ingredient's names.
      const score = Math.min(
        ...words.map((word) =>
          Math.max(0, ...tokens.map((token) => matchQuality(word, token))),
        ),
      );
      return { option, score };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.option.recipes - a.option.recipes ||
        a.option.name.en.localeCompare(b.option.name.en),
    )
    .slice(0, limit)
    .map(({ option }) => option);
}
