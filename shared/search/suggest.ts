import { CUISINES, FESTIVALS, type Cuisine, type Festival } from '../domain';
import type { Ingredient } from '../schema/ingredient';
import { normalizeText } from '../text/normalize';
import { FIELD_WEIGHTS, type SearchIndex } from './index';
import { highlightRanges } from './highlight';
import { resolveQuery, scoreWeights, type QueryWord } from './match';
import { CUISINE_WORDS, FESTIVAL_WORDS } from './synonyms';
import type { Range } from './types';

export type Suggestion =
  | {
      type: 'recipe';
      id: string;
      label: string;
      native: string;
      highlights: Range[];
    }
  | { type: 'ingredient'; id: string; label: string; highlights: Range[] }
  | { type: 'cuisine'; id: Cuisine }
  | { type: 'festival'; id: Festival };

export interface SuggestOptions {
  recipes?: number;
  ingredients?: number;
  categories?: number;
}

/** Name-like fields only, so suggestions read as names, not descriptions. */
const NAME_WEIGHT = FIELD_WEIGHTS.aka;

/**
 * How well every query word matches some word of a phrase: the weakest
 * word's best match quality, or 0 when any word matches nothing.
 */
function phraseScore(words: readonly QueryWord[], phrase: string): number {
  const tokens = normalizeText(phrase).split(' ');
  return Math.min(
    ...words.map((word) =>
      Math.max(0, ...tokens.map((token) => word.matches.get(token) ?? 0)),
    ),
  );
}

function bestPhraseScore(
  words: readonly QueryWord[],
  phrases: readonly string[],
): number {
  return Math.max(0, ...phrases.map((phrase) => phraseScore(words, phrase)));
}

/** Autocomplete entries for a partly typed query. */
export function suggest(
  index: SearchIndex,
  ingredients: readonly Ingredient[],
  q: string,
  options: SuggestOptions = {},
): Suggestion[] {
  const {
    recipes = 6,
    ingredients: ingredientLimit = 3,
    categories = 2,
  } = options;
  const words = resolveQuery(q, index.vocabulary);
  if (words.length === 0) return [];

  const recipeSuggestions = index.recipes
    .map((entry) => {
      const nameWeights = new Map(
        [...entry.weights].filter(([, weight]) => weight >= NAME_WEIGHT),
      );
      return { recipe: entry.recipe, score: scoreWeights(words, nameWeights) };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.recipe.name.en.localeCompare(b.recipe.name.en),
    )
    .slice(0, recipes)
    .map(({ recipe }): Suggestion => ({
      type: 'recipe',
      id: recipe.id,
      label: recipe.name.en,
      native: recipe.name.native,
      highlights: highlightRanges(recipe.name.en, words),
    }));

  const ingredientSuggestions = ingredients
    .map((ingredient) => ({
      ingredient,
      // The English name counts slightly more than aliases.
      score: Math.max(
        bestPhraseScore(words, [ingredient.name.en]) * 1.1,
        bestPhraseScore(words, [
          ingredient.name.ne,
          ingredient.name.hi,
          ...ingredient.aliases,
        ]),
      ),
    }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.ingredient.name.en.length - b.ingredient.name.en.length,
    )
    .slice(0, ingredientLimit)
    .map(({ ingredient }): Suggestion => ({
      type: 'ingredient',
      id: ingredient.id,
      label: ingredient.name.en,
      highlights: highlightRanges(ingredient.name.en, words),
    }));

  const cuisineSuggestions = CUISINES.filter(
    (cuisine) => bestPhraseScore(words, CUISINE_WORDS[cuisine]) > 0,
  ).map((id): Suggestion => ({ type: 'cuisine', id }));
  const festivalSuggestions = FESTIVALS.filter(
    (festival) => bestPhraseScore(words, FESTIVAL_WORDS[festival]) > 0,
  ).map((id): Suggestion => ({ type: 'festival', id }));

  return [
    ...recipeSuggestions,
    ...ingredientSuggestions,
    ...[...cuisineSuggestions, ...festivalSuggestions].slice(0, categories),
  ];
}
