import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { toSearchParams } from '@shared/api/searchParams';
import type { SearchQuery } from '@shared/search/types';
import { api } from './api';

/**
 * Query definitions shared by every page, so the same data is cached once.
 * Each passes TanStack's abort signal to fetch: when the key changes (the
 * user typed another letter) the stale request is cancelled.
 */
export const queries = {
  search: (query: SearchQuery) =>
    queryOptions({
      queryKey: ['search', toSearchParams(query).toString()],
      queryFn: ({ signal }) => api.search(query, signal),
      placeholderData: keepPreviousData,
    }),

  recipe: (id: string) =>
    queryOptions({
      queryKey: ['recipe', id],
      queryFn: ({ signal }) => api.recipe(id, signal),
    }),

  recipes: (ids: readonly string[]) =>
    queryOptions({
      queryKey: ['recipes', [...ids].sort().join(',')],
      queryFn: ({ signal }) => api.recipes(ids, signal),
      enabled: ids.length > 0,
    }),

  suggest: (q: string) =>
    queryOptions({
      queryKey: ['suggest', q.trim().toLowerCase()],
      queryFn: ({ signal }) => api.suggest(q.trim(), signal),
      enabled: q.trim().length > 0,
      placeholderData: keepPreviousData,
      staleTime: Infinity,
    }),

  meta: () =>
    queryOptions({
      queryKey: ['meta'],
      queryFn: ({ signal }) => api.meta(signal),
      staleTime: Infinity,
    }),
};
