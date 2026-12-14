import type { SearchFilters } from '@shared/search/types';

export type ListFilter = Exclude<
  {
    [K in keyof SearchFilters]: SearchFilters[K] extends readonly unknown[]
      ? K
      : never;
  }[keyof SearchFilters],
  undefined
>;

/** Adds or removes one value from a list filter, keeping others intact. */
export function toggleValue<T>(list: readonly T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function countActiveFilters(filters: SearchFilters): number {
  return (
    filters.cuisines.length +
    filters.regions.length +
    filters.diets.length +
    filters.courses.length +
    filters.festivals.length +
    filters.difficulties.length +
    filters.include.length +
    filters.exclude.length +
    (filters.maxTime === undefined ? 0 : 1) +
    (filters.maxSpice === undefined ? 0 : 1)
  );
}

export const CLEARED_FILTERS: SearchFilters = {
  cuisines: [],
  regions: [],
  diets: [],
  courses: [],
  festivals: [],
  difficulties: [],
  include: [],
  exclude: [],
  maxTime: undefined,
  maxSpice: undefined,
};
