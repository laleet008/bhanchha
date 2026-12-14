import { COURSES, CUISINES, DIETS, DIFFICULTIES, FESTIVALS } from '../domain';
import type { Sort } from '../domain';
import { toSummary, type Recipe } from '../types/recipe';
import { matchesFilters, type FacetDimension } from './filters';
import { highlightRanges } from './highlight';
import type { SearchIndex } from './index';
import {
  closestTerm,
  queryWords,
  resolveQuery,
  scoreWeights,
  type QueryWord,
} from './match';
import { normalizeText } from '../text/normalize';
import type {
  FacetCounts,
  SearchFacets,
  SearchHit,
  SearchQuery,
  SearchResponse,
} from './types';

interface Scored {
  recipe: Recipe;
  score: number;
}

/** Extra score when the whole query is (the start of) a recipe's name. */
const NAME_EXACT_BONUS = 30;
const NAME_PREFIX_BONUS = 12;

function nameBonus(recipe: Recipe, query: string): number {
  const names = [recipe.name.en, recipe.name.native, ...recipe.aka].map(
    normalizeText,
  );
  if (names.includes(query)) return NAME_EXACT_BONUS;
  if (names.some((name) => name.startsWith(query))) return NAME_PREFIX_BONUS;
  return 0;
}

/** Recipes matching the text query, with scores. No text means all match. */
export function matchText(
  index: SearchIndex,
  q: string,
): { matched: Scored[]; words: QueryWord[] } {
  const words = resolveQuery(q, index.vocabulary);
  if (words.length === 0) {
    return {
      matched: index.recipes.map(({ recipe }) => ({ recipe, score: 0 })),
      words,
    };
  }
  const normalized = normalizeText(q);
  const matched: Scored[] = [];
  for (const entry of index.recipes) {
    const score = scoreWeights(words, entry.weights);
    if (score > 0) {
      matched.push({
        recipe: entry.recipe,
        score: score + nameBonus(entry.recipe, normalized),
      });
    }
  }
  return { matched, words };
}

const byName = (a: Recipe, b: Recipe) => a.name.en.localeCompare(b.name.en);

const COMPARATORS: Record<Sort, (a: Scored, b: Scored) => number> = {
  relevance: (a, b) => b.score - a.score,
  name: (a, b) => byName(a.recipe, b.recipe),
  'time-asc': (a, b) => a.recipe.totalMinutes - b.recipe.totalMinutes,
  'time-desc': (a, b) => b.recipe.totalMinutes - a.recipe.totalMinutes,
  'spice-asc': (a, b) => a.recipe.spice - b.recipe.spice,
  'spice-desc': (a, b) => b.recipe.spice - a.recipe.spice,
  'calories-asc': (a, b) =>
    a.recipe.nutrition.calories - b.recipe.nutrition.calories,
};

/**
 * Sorts by the chosen order, then by relevance, keeping the catalogue
 * order as the final tie-break so results are stable between requests.
 */
export function sortResults(results: readonly Scored[], sort: Sort): Scored[] {
  const position = new Map(results.map((r, i) => [r.recipe.id, i]));
  const primary = COMPARATORS[sort];
  return [...results].sort(
    (a, b) =>
      primary(a, b) ||
      b.score - a.score ||
      (position.get(a.recipe.id) ?? 0) - (position.get(b.recipe.id) ?? 0),
  );
}

export interface Page<T> {
  items: T[];
  page: number;
  pageCount: number;
}

/** Slices one page, clamping the page number into range. */
export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): Page<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page)), pageCount);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    pageCount,
  };
}

function countBy<K extends string>(
  recipes: readonly Recipe[],
  keys: readonly K[],
  valuesOf: (recipe: Recipe) => readonly K[],
): FacetCounts<K> {
  const counts: FacetCounts<K> = {};
  for (const recipe of recipes) {
    for (const value of valuesOf(recipe)) {
      if (keys.includes(value)) counts[value] = (counts[value] ?? 0) + 1;
    }
  }
  return counts;
}

/**
 * Counts per filter option. A dimension's counts ignore that dimension's
 * own selection, so picking "Nepali" still shows how many Indian recipes
 * adding "Indian" would bring in.
 */
export function computeFacets(
  candidates: readonly Recipe[],
  query: SearchQuery,
): SearchFacets {
  const without = (dimension: FacetDimension) =>
    candidates.filter((recipe) => matchesFilters(recipe, query, dimension));
  const filtered = candidates.filter((recipe) => matchesFilters(recipe, query));
  return {
    cuisines: countBy(without('cuisines'), CUISINES, (r) => [r.cuisine]),
    courses: countBy(without('courses'), COURSES, (r) => r.course),
    difficulties: countBy(without('difficulties'), DIFFICULTIES, (r) => [
      r.difficulty,
    ]),
    festivals: countBy(without('festivals'), FESTIVALS, (r) => r.festivals),
    diets: countBy(filtered, DIETS, (r) => r.diet),
  };
}

/** Respellings of a query that found nothing, built from known words. */
export function suggestSpellings(index: SearchIndex, q: string): string[] {
  const words = queryWords(q);
  if (words.length === 0) return [];
  const resolved = resolveQuery(q, index.vocabulary);
  const replaced = words.map((word, i) => {
    if ((resolved[i]?.matches.size ?? 0) > 0) return word;
    return closestTerm(word, index.vocabulary, 3)?.text ?? word;
  });
  const suggestion = replaced.join(' ');
  if (suggestion === normalizeText(q)) return [];
  const { matched } = matchText(index, suggestion);
  return matched.length > 0 ? [suggestion] : [];
}

function toHit(scored: Scored, words: readonly QueryWord[]): SearchHit {
  return {
    ...toSummary(scored.recipe),
    score: Math.round(scored.score * 100) / 100,
    highlights: {
      en: highlightRanges(scored.recipe.name.en, words),
      native: highlightRanges(scored.recipe.name.native, words),
    },
  };
}

export function search(index: SearchIndex, query: SearchQuery): SearchResponse {
  const { matched, words } = matchText(index, query.q);
  const facets = computeFacets(
    matched.map((m) => m.recipe),
    query,
  );
  const filtered = matched.filter((m) => matchesFilters(m.recipe, query));
  const sorted = sortResults(filtered, query.sort);
  const page = paginate(sorted, query.page, query.pageSize);
  return {
    results: page.items.map((item) => toHit(item, words)),
    total: filtered.length,
    page: page.page,
    pageSize: query.pageSize,
    pageCount: page.pageCount,
    facets,
    didYouMean:
      matched.length === 0 && query.q.trim() !== ''
        ? suggestSpellings(index, query.q)
        : [],
  };
}
