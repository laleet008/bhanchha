import { act, renderHook } from '@testing-library/react';
import { DEFAULT_QUERY } from '@shared/api/searchParams';
import { filterIngredients } from '@/features/ingredients/filterIngredients';
import {
  CLEARED_FILTERS,
  countActiveFilters,
  toggleValue,
} from './filterState';
import { MAX_RECENT, useRecentSearches } from './recentSearches';
import { suggestionTarget } from './suggestionTarget';
import { useSearchDraft } from './useSearchDraft';
import { searchHref } from './useSearchState';
import type { IngredientOption } from '@shared/api/responses';

describe('filterState', () => {
  it('toggles values in a list', () => {
    expect(toggleValue(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleValue(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('counts each active choice', () => {
    expect(countActiveFilters(CLEARED_FILTERS)).toBe(0);
    expect(
      countActiveFilters({
        ...CLEARED_FILTERS,
        diets: ['vegan', 'jain'],
        include: ['rice'],
        maxTime: 30,
        maxSpice: 0,
      }),
    ).toBe(5);
  });
});

describe('searchHref', () => {
  it('omits defaults', () => {
    expect(searchHref(DEFAULT_QUERY)).toBe('/search');
    expect(searchHref({ q: 'momo', page: 2 })).toBe('/search?q=momo&page=2');
  });
});

describe('suggestionTarget', () => {
  const base = { ...DEFAULT_QUERY, q: 'pot', diets: ['vegan' as const] };

  it('opens recipes', () => {
    expect(
      suggestionTarget(
        {
          type: 'recipe',
          id: 'aloo-tama',
          label: '',
          native: '',
          highlights: [],
        },
        base,
      ),
    ).toBe('/recipe/aloo-tama');
  });

  it('turns an ingredient into an include filter and drops the text', () => {
    expect(
      suggestionTarget(
        { type: 'ingredient', id: 'potato', label: 'Potato', highlights: [] },
        { ...base, exclude: ['potato', 'onion'] },
      ),
    ).toBe('/search?diet=vegan&with=potato&without=onion');
  });

  it('adds cuisines and festivals without duplicating them', () => {
    expect(suggestionTarget({ type: 'cuisine', id: 'nepali' }, base)).toBe(
      '/search?cuisine=nepali&diet=vegan',
    );
    expect(
      suggestionTarget(
        { type: 'festival', id: 'tihar' },
        { festivals: ['tihar'] },
      ),
    ).toBe('/search?festival=tihar');
  });
});

describe('recent searches', () => {
  beforeEach(() => {
    useRecentSearches.getState().clear();
  });

  it('keeps the newest first, unique regardless of case', () => {
    const { add } = useRecentSearches.getState();
    add('momo');
    add(' dal   bhat ');
    add('MOMO');
    expect(useRecentSearches.getState().items).toEqual(['MOMO', 'dal bhat']);
  });

  it('ignores blank searches and caps the list', () => {
    const { add } = useRecentSearches.getState();
    add('   ');
    for (let i = 0; i < MAX_RECENT + 3; i++) add(`q${i}`);
    const { items } = useRecentSearches.getState();
    expect(items).toHaveLength(MAX_RECENT);
    expect(items[0]).toBe(`q${MAX_RECENT + 2}`);
  });

  it('removes one or all entries', () => {
    const { add, remove, clear } = useRecentSearches.getState();
    add('a');
    add('b');
    remove('a');
    expect(useRecentSearches.getState().items).toEqual(['b']);
    clear();
    expect(useRecentSearches.getState().items).toEqual([]);
  });

  it('discards corrupt stored data', async () => {
    localStorage.setItem(
      'bhanchha:recent-searches',
      JSON.stringify({ state: { items: 'oops' }, version: 1 }),
    );
    await useRecentSearches.persist.rehydrate();
    expect(useRecentSearches.getState().items).toEqual([]);
  });
});

describe('useSearchDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('commits trimmed text once typing pauses', () => {
    const commit = vi.fn();
    const { result } = renderHook(() => useSearchDraft('', commit, 300));
    act(() => {
      result.current[1]('m');
    });
    act(() => {
      vi.advanceTimersByTime(200);
      result.current[1]('momo ');
    });
    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(commit).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(commit).toHaveBeenCalledOnce();
    expect(commit).toHaveBeenCalledWith('momo');
  });

  it('follows the committed value when it changes elsewhere', () => {
    const commit = vi.fn();
    const { result, rerender } = renderHook(
      ({ committed }) => useSearchDraft(committed, commit, 300),
      { initialProps: { committed: 'momo' } },
    );
    act(() => {
      result.current[1]('mom');
    });
    rerender({ committed: 'dal' });
    expect(result.current[0]).toBe('dal');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(commit).not.toHaveBeenCalled();
  });
});

describe('filterIngredients', () => {
  const option = (
    id: string,
    en: string,
    aliases: string[],
    recipes: number,
    ne = en,
  ): IngredientOption => ({
    id,
    name: { en, ne, hi: en },
    aliases,
    category: 'vegetable',
    staple: false,
    recipes,
  });
  const options = [
    option('potato', 'Potato', ['aloo'], 40, 'आलु'),
    option('sweet-potato', 'Sweet potato', ['shakarkand'], 3),
    option('pumpkin', 'Pumpkin', ['pharsi'], 5),
  ];

  it('matches names and aliases in any language and spelling', () => {
    expect(filterIngredients(options, 'alu').map((o) => o.id)).toEqual([
      'potato',
    ]);
    expect(filterIngredients(options, 'आलु').map((o) => o.id)).toEqual([
      'potato',
    ]);
  });

  it('ranks better matches first, then the more used', () => {
    expect(filterIngredients(options, 'potato').map((o) => o.id)).toEqual([
      'potato',
      'sweet-potato',
    ]);
    expect(filterIngredients(options, 'p').map((o) => o.id)).toEqual([]);
    expect(filterIngredients(options, 'pu').map((o) => o.id)).toEqual([
      'pumpkin',
    ]);
  });

  it('requires every typed word and respects the limit', () => {
    expect(filterIngredients(options, 'sweet potato')).toHaveLength(1);
    expect(filterIngredients(options, 'po', 1)).toHaveLength(1);
    expect(filterIngredients(options, '  ')).toEqual([]);
  });
});
