import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { PAGE_SIZES, SORTS, type PageSize, type Sort } from '@shared/domain';
import { Button } from '@/components/Button/Button';
import { Dialog } from '@/components/Dialog/Dialog';
import { SelectField } from '@/components/Field/Field';
import { PageMeta } from '@/components/PageMeta/PageMeta';
import { Pagination } from '@/components/Pagination/Pagination';
import { RecipeCard } from '@/components/RecipeCard/RecipeCard';
import {
  RecipeGrid,
  RecipeGridSkeleton,
} from '@/components/RecipeGrid/RecipeGrid';
import {
  EmptyState,
  ErrorState,
  OfflineState,
} from '@/components/States/States';
import { ActiveFilters } from '@/features/search/ActiveFilters';
import { FilterPanel } from '@/features/search/FilterPanel';
import {
  CLEARED_FILTERS,
  countActiveFilters,
} from '@/features/search/filterState';
import { useRecentSearches } from '@/features/search/recentSearches';
import { SearchBox } from '@/features/search/SearchBox';
import { suggestionTarget } from '@/features/search/suggestionTarget';
import { useSearchDraft } from '@/features/search/useSearchDraft';
import { useSearchState } from '@/features/search/useSearchState';
import { queries } from '@/lib/queries';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { useOnlineStatus } from '@/lib/useOnlineStatus';
import page from './Page.module.css';
import styles from './SearchPage.module.css';

export const WIDE_LAYOUT = '(min-width: 64rem)';

export default function SearchPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const online = useOnlineStatus();
  const wide = useMediaQuery(WIDE_LAYOUT);
  const { query, update, hrefFor } = useSearchState();
  const results = useQuery(queries.search(query));
  const meta = useQuery(queries.meta());
  const addRecent = useRecentSearches((state) => state.add);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const [draft, setDraft] = useSearchDraft(query.q, (q) => {
    update({ q }, { replace: true });
  });

  const data = results.data;
  const ingredients = meta.data?.ingredients ?? [];
  const activeCount = countActiveFilters(query);

  // The server clamps out-of-range pages; mirror that in the URL.
  const clampedPage =
    data && !results.isPlaceholderData && data.page !== query.page
      ? data.page
      : undefined;
  useEffect(() => {
    if (clampedPage !== undefined) {
      update({ page: clampedPage }, { replace: true });
    }
  }, [clampedPage, update]);

  const focusResults = () => {
    resultsHeading.current?.focus({ preventScroll: true });
    resultsHeading.current?.scrollIntoView({ block: 'start' });
  };

  const summary = data
    ? query.q
      ? t('search.resultsFor', { count: data.total, query: query.q })
      : t('search.results', { count: data.total })
    : '';

  const filterPanel = (
    <FilterPanel
      query={query}
      facets={data?.facets}
      ingredients={ingredients}
      onChange={(patch) => {
        update(patch);
      }}
    />
  );

  return (
    <div className={`container ${page.page}`}>
      <PageMeta
        title={
          query.q ? t('search.titleFor', { query: query.q }) : t('search.title')
        }
        description={t('search.description')}
        path="/search"
      />
      <header className={page.header}>
        <h1 className={page.title}>{t('search.heading')}</h1>
        <SearchBox
          value={draft}
          onValueChange={setDraft}
          onSubmit={(q) => {
            if (q !== query.q) update({ q });
          }}
          onPickSuggestion={(suggestion) => {
            void navigate(suggestionTarget(suggestion, query));
          }}
        />
      </header>

      <div className={styles.layout}>
        {wide && (
          <aside className={styles.sidebar} aria-labelledby="filters-heading">
            <h2 id="filters-heading" className={styles.sidebarTitle}>
              {t('filters.title')}
            </h2>
            {filterPanel}
          </aside>
        )}

        <section className={styles.results} aria-labelledby="results-heading">
          <div className={styles.toolbar}>
            <h2
              id="results-heading"
              ref={resultsHeading}
              tabIndex={-1}
              className={styles.resultsHeading}
            >
              {data ? summary : t('search.resultsLoading')}
            </h2>
            <div className={styles.controls}>
              {!wide && (
                <Button
                  variant="secondary"
                  icon="filter"
                  onClick={() => {
                    setFiltersOpen(true);
                  }}
                >
                  {activeCount > 0
                    ? t('filters.buttonActive', { count: activeCount })
                    : t('filters.title')}
                </Button>
              )}
              <SelectField
                label={t('search.sortBy')}
                className={styles.select}
                value={query.sort}
                onChange={(event) => {
                  update({ sort: event.target.value as Sort });
                }}
                options={SORTS.map((sort) => ({
                  value: sort,
                  label: t(`sort.${sort}`),
                }))}
              />
              <SelectField
                label={t('search.pageSize')}
                className={styles.select}
                value={String(query.pageSize)}
                onChange={(event) => {
                  update({ pageSize: Number(event.target.value) as PageSize });
                }}
                options={PAGE_SIZES.map((size) => ({
                  value: String(size),
                  label: String(size),
                }))}
              />
            </div>
          </div>

          <ActiveFilters
            query={query}
            ingredients={ingredients}
            onChange={(patch) => {
              update(patch);
            }}
          />

          <p role="status" className="visually-hidden">
            {results.isFetching ? '' : summary}
          </p>

          {data ? (
            data.total === 0 ? (
              <EmptyState
                icon="search"
                title={t('search.empty.title')}
                message={
                  data.didYouMean.length > 0 ? (
                    <>
                      {t('search.empty.didYouMean')}{' '}
                      {data.didYouMean.map((suggestion) => (
                        <Link
                          key={suggestion}
                          to={hrefFor({ q: suggestion, page: 1 })}
                        >
                          {suggestion}
                        </Link>
                      ))}
                    </>
                  ) : activeCount > 0 ? (
                    t('search.empty.withFilters')
                  ) : (
                    t('search.empty.message')
                  )
                }
                actions={
                  activeCount > 0 ? (
                    <Button
                      variant="secondary"
                      onClick={() => {
                        update(CLEARED_FILTERS);
                      }}
                    >
                      {t('filters.clearAll')}
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <>
                <p className={styles.range}>
                  {t('search.showing', {
                    from: (data.page - 1) * data.pageSize + 1,
                    to: (data.page - 1) * data.pageSize + data.results.length,
                    total: data.total,
                  })}
                </p>
                {/* Opening a result counts the search as a recent one. */}
                <div
                  onClickCapture={() => {
                    if (query.q) addRecent(query.q);
                  }}
                >
                  <RecipeGrid
                    busy={results.isPlaceholderData}
                    label={t('search.resultsLabel')}
                  >
                    {data.results.map((hit) => (
                      <RecipeCard
                        key={hit.id}
                        recipe={hit}
                        highlights={hit.highlights}
                      />
                    ))}
                  </RecipeGrid>
                </div>
                <Pagination
                  page={data.page}
                  pageCount={data.pageCount}
                  hrefForPage={(target) => hrefFor({ page: target })}
                  onNavigate={focusResults}
                />
              </>
            )
          ) : results.isError ? (
            online ? (
              <ErrorState
                error={results.error}
                onRetry={() => void results.refetch()}
              />
            ) : (
              <OfflineState />
            )
          ) : (
            <RecipeGridSkeleton count={Math.min(query.pageSize, 12)} />
          )}
        </section>
      </div>

      {!wide && (
        <Dialog
          open={filtersOpen}
          onClose={() => {
            setFiltersOpen(false);
          }}
          title={t('filters.title')}
          footer={
            <Button
              block
              onClick={() => {
                setFiltersOpen(false);
              }}
            >
              {data
                ? t('filters.showResults', { count: data.total })
                : t('action.close')}
            </Button>
          }
        >
          {filterPanel}
        </Dialog>
      )}
    </div>
  );
}
