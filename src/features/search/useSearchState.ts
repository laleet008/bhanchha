import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { parseSearchParams, toSearchParams } from '@shared/api/searchParams';
import type { SearchQuery } from '@shared/search/types';

export interface UpdateOptions {
  /** Replace the history entry instead of adding one (used while typing). */
  replace?: boolean;
}

/** Builds a /search link for a query. */
export function searchHref(query: Partial<SearchQuery>): string {
  const params = toSearchParams(query).toString();
  return params ? `/search?${params}` : '/search';
}

/**
 * The search query lives in the URL, so links can be shared and back and
 * forward replay searches. Invalid parameters are dropped and the URL is
 * rewritten to the cleaned version without adding a history entry. Any
 * change other than the page itself returns to page 1.
 */
export function useSearchState() {
  const [params, setParams] = useSearchParams();
  const { query, issues } = useMemo(() => parseSearchParams(params), [params]);
  const hasIssues = issues.length > 0;

  useEffect(() => {
    if (hasIssues) setParams(toSearchParams(query), { replace: true });
  }, [hasIssues, query, setParams]);

  const update = useCallback(
    (patch: Partial<SearchQuery>, options: UpdateOptions = {}) => {
      const next: SearchQuery = { ...query, ...patch };
      if (!('page' in patch)) next.page = 1;
      setParams(toSearchParams(next), {
        replace: options.replace ?? false,
      });
    },
    [query, setParams],
  );

  const hrefFor = useCallback(
    (patch: Partial<SearchQuery>) => searchHref({ ...query, ...patch }),
    [query],
  );

  return { query, update, hrefFor };
}
