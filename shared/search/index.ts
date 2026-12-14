import {
  COURSE_WORDS,
  CUISINE_WORDS,
  DIET_WORDS,
  FESTIVAL_WORDS,
} from './synonyms';
import { hasDevanagari, tokenize } from '../text/normalize';
import { phoneticKey } from '../text/phonetic';
import { transliterate } from '../text/transliterate';
import type { Recipe } from '../types/recipe';

/** How much a match in each part of a recipe counts. */
export const FIELD_WEIGHTS = {
  name: 10,
  aka: 8,
  ingredient: 5,
  category: 4,
  tag: 3,
  description: 1,
} as const;

export type Field = keyof typeof FIELD_WEIGHTS;

export interface Term {
  /** Normalised token as it appears in the data. */
  text: string;
  /** Latin phonetic key, for script- and spelling-independent matching. */
  key: string;
}

export interface VocabularyTerm extends Term {
  /** Highest field weight this term has anywhere in the catalogue. */
  weight: number;
}

export interface IndexedRecipe {
  recipe: Recipe;
  /** Highest field weight for each term text in this recipe. */
  weights: Map<string, number>;
}

export interface SearchIndex {
  recipes: IndexedRecipe[];
  vocabulary: Map<string, VocabularyTerm>;
}

/** Ingredient aliases in every language, looked up by ingredient id. */
export type AliasLookup = (ingredientId: string) => readonly string[];

export function makeTerm(text: string): Term {
  const latin = hasDevanagari(text) ? transliterate(text) : text;
  return { text, key: phoneticKey(latin) };
}

/** Single Latin letters are noise; a single Devanagari letter is a word. */
function isIndexable(token: string): boolean {
  return token.length >= 2 || hasDevanagari(token);
}

export function buildSearchIndex(
  recipes: readonly Recipe[],
  aliasesFor: AliasLookup = () => [],
): SearchIndex {
  const vocabulary = new Map<string, VocabularyTerm>();

  const indexed = recipes.map((recipe) => {
    const weights = new Map<string, number>();
    const add = (text: string, field: Field) => {
      const weight = FIELD_WEIGHTS[field];
      for (const token of tokenize(text)) {
        if (!isIndexable(token)) continue;
        weights.set(token, Math.max(weights.get(token) ?? 0, weight));
        const known = vocabulary.get(token);
        if (known) known.weight = Math.max(known.weight, weight);
        else vocabulary.set(token, { ...makeTerm(token), weight });
      }
    };

    add(recipe.name.en, 'name');
    add(recipe.name.native, 'name');
    recipe.aka.forEach((alias) => add(alias, 'aka'));
    for (const line of recipe.ingredients) {
      add(line.name.en, 'ingredient');
      add(line.name.ne, 'ingredient');
      add(line.name.hi, 'ingredient');
      aliasesFor(line.id).forEach((alias) => add(alias, 'ingredient'));
    }
    CUISINE_WORDS[recipe.cuisine].forEach((word) => add(word, 'category'));
    add(recipe.region.replace(/-/g, ' '), 'category');
    for (const course of recipe.course) {
      COURSE_WORDS[course].forEach((word) => add(word, 'category'));
    }
    for (const festival of recipe.festivals) {
      FESTIVAL_WORDS[festival].forEach((word) => add(word, 'category'));
    }
    for (const diet of recipe.diet) {
      DIET_WORDS[diet].forEach((word) => add(word, 'tag'));
    }
    recipe.tags.forEach((tag) => add(tag, 'tag'));
    add(recipe.description, 'description');
    return { recipe, weights };
  });

  return { recipes: indexed, vocabulary };
}
