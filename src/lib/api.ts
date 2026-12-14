import { apiErrorBodySchema } from '@shared/api/errors';
import type {
  MetaResponse,
  PantryResponse,
  RecipeResponse,
  RecipesResponse,
  SearchResponse,
  SuggestResponse,
} from '@shared/api/responses';
import { toSearchParams } from '@shared/api/searchParams';
import type { SearchFilters, SearchQuery } from '@shared/search/types';
import { ApiError, isAbortError } from './apiError';

export const API_BASE = '/api';

/**
 * GETs JSON from the API. Network failures, error statuses and malformed
 * bodies all become an {@link ApiError}; aborts are rethrown untouched so
 * TanStack Query can recognise cancelled requests.
 */
export async function getJson<T>(
  path: string,
  params?: URLSearchParams,
  signal?: AbortSignal,
): Promise<T> {
  const url = new URL(`${API_BASE}/${path}`, window.location.origin);
  if (params) url.search = params.toString();
  let response: Response;
  try {
    response = await fetch(url, {
      signal: signal ?? null,
      headers: { accept: 'application/json' },
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(0, 'network', 'Network request failed', error);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(
      response.status,
      'bad_response',
      'The server sent an unreadable response',
    );
  }

  if (!response.ok) {
    const parsed = apiErrorBodySchema.safeParse(body);
    if (parsed.success) {
      const { code, message, issues } = parsed.data.error;
      throw new ApiError(response.status, code, message, issues);
    }
    throw new ApiError(
      response.status,
      response.status >= 500 ? 'internal' : 'bad_response',
      `Request failed with status ${response.status}`,
    );
  }
  return body as T;
}

export const api = {
  search(query: SearchQuery, signal?: AbortSignal) {
    return getJson<SearchResponse>('search', toSearchParams(query), signal);
  },

  recipe(id: string, signal?: AbortSignal) {
    return getJson<RecipeResponse>(
      'recipe',
      new URLSearchParams({ id }),
      signal,
    );
  },

  recipes(ids: readonly string[], signal?: AbortSignal) {
    return getJson<RecipesResponse>(
      'recipes',
      new URLSearchParams({ ids: ids.join(',') }),
      signal,
    );
  },

  suggest(q: string, signal?: AbortSignal) {
    return getJson<SuggestResponse>(
      'suggest',
      new URLSearchParams({ q }),
      signal,
    );
  },

  meta(signal?: AbortSignal) {
    return getJson<MetaResponse>('meta', undefined, signal);
  },

  pantry(
    have: readonly string[],
    options: {
      filters?: Partial<SearchFilters>;
      maxMissing?: number | undefined;
      page?: number;
      pageSize?: number;
    },
    signal?: AbortSignal,
  ) {
    const params = toSearchParams({ ...options.filters });
    params.set('have', have.join(','));
    if (options.maxMissing !== undefined) {
      params.set('maxMissing', String(options.maxMissing));
    }
    if (options.page && options.page > 1) {
      params.set('page', String(options.page));
    }
    if (options.pageSize) params.set('size', String(options.pageSize));
    return getJson<PantryResponse>('pantry', params, signal);
  },
};
