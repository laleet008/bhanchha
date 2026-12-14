import { covers } from '../ingredients/families';
import type { Recipe } from '../types/recipe';
import type { SearchFilters } from './types';

export type FacetDimension =
  'cuisines' | 'courses' | 'difficulties' | 'festivals';

export const EMPTY_FILTERS: SearchFilters = {
  cuisines: [],
  regions: [],
  diets: [],
  courses: [],
  festivals: [],
  difficulties: [],
  include: [],
  exclude: [],
};

function anyOf<T>(selected: readonly T[], values: readonly T[]): boolean {
  return selected.length === 0 || selected.some((v) => values.includes(v));
}

function uses(recipe: Recipe, chosen: string): boolean {
  return recipe.ingredients.some((line) => covers(chosen, line.id));
}

/**
 * True when a recipe passes the filters. Choices within one dimension are
 * alternatives (OR); dimensions combine with AND. Diets are requirements,
 * so every chosen diet must hold. `ignore` skips one dimension, which is
 * how facet counts stay useful while that dimension is filtered.
 */
export function matchesFilters(
  recipe: Recipe,
  filters: SearchFilters,
  ignore?: FacetDimension,
): boolean {
  if (ignore !== 'cuisines' && !anyOf(filters.cuisines, [recipe.cuisine])) {
    return false;
  }
  if (!anyOf(filters.regions, [recipe.region])) return false;
  if (ignore !== 'courses' && !anyOf(filters.courses, recipe.course)) {
    return false;
  }
  if (ignore !== 'festivals' && !anyOf(filters.festivals, recipe.festivals)) {
    return false;
  }
  if (
    ignore !== 'difficulties' &&
    !anyOf(filters.difficulties, [recipe.difficulty])
  ) {
    return false;
  }
  if (!filters.diets.every((diet) => recipe.diet.includes(diet))) return false;
  if (filters.maxTime !== undefined && recipe.totalMinutes > filters.maxTime) {
    return false;
  }
  if (filters.maxSpice !== undefined && recipe.spice > filters.maxSpice) {
    return false;
  }
  if (!filters.include.every((id) => uses(recipe, id))) return false;
  if (filters.exclude.some((id) => uses(recipe, id))) return false;
  return true;
}

export function hasActiveFilters(filters: SearchFilters): boolean {
  return (
    filters.cuisines.length > 0 ||
    filters.regions.length > 0 ||
    filters.diets.length > 0 ||
    filters.courses.length > 0 ||
    filters.festivals.length > 0 ||
    filters.difficulties.length > 0 ||
    filters.include.length > 0 ||
    filters.exclude.length > 0 ||
    filters.maxTime !== undefined ||
    filters.maxSpice !== undefined
  );
}
