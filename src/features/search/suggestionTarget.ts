import type { Suggestion } from '@shared/search/suggest';
import type { SearchQuery } from '@shared/search/types';
import { searchHref } from './useSearchState';

/**
 * Where choosing a suggestion leads: a recipe opens it; an ingredient,
 * cuisine or festival becomes a filter on top of `base` (with the typed
 * text cleared, since it was only used to find the filter).
 */
export function suggestionTarget(
  suggestion: Suggestion,
  base: Partial<SearchQuery>,
): string {
  const without = { ...base, q: '', page: 1 };
  const add = <T extends string>(list: readonly T[] | undefined, id: T) =>
    list?.includes(id) ? [...list] : [...(list ?? []), id];
  switch (suggestion.type) {
    case 'recipe':
      return `/recipe/${suggestion.id}`;
    case 'ingredient':
      return searchHref({
        ...without,
        include: add(base.include, suggestion.id),
        exclude: (base.exclude ?? []).filter((id) => id !== suggestion.id),
      });
    case 'cuisine':
      return searchHref({
        ...without,
        cuisines: add(base.cuisines, suggestion.id),
      });
    case 'festival':
      return searchHref({
        ...without,
        festivals: add(base.festivals, suggestion.id),
      });
  }
}
