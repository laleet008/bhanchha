import type { SearchQuery } from '@shared/search/types';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { searchHref } from './useSearchState';

/**
 * Starting point for a fresh search: the user's diets when they asked for
 * them to be applied automatically. Kept in the URL like any filter, so
 * removing one is just removing a filter.
 */
export function useNewSearchBase(): Partial<SearchQuery> {
  const diets = useSettingsStore((state) => state.diets);
  const apply = useSettingsStore((state) => state.applyDietsToSearch);
  return apply && diets.length > 0 ? { diets } : {};
}

export function useNewSearchHref(patch: Partial<SearchQuery> = {}): string {
  return searchHref({ ...useNewSearchBase(), ...patch });
}
