import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/server';
import { renderWithRouter } from '@/test/render';
import { useRecentSearches } from '@/features/search/recentSearches';
import SearchPage from './SearchPage';

function renderSearch(url = '/search') {
  return renderWithRouter(<SearchPage />, {
    initialEntries: [url],
    extraRoutes: [{ path: '/recipe/:id', element: <p>Recipe page</p> }],
  });
}

const resultsList = () => screen.findByRole('list', { name: 'Search results' });
const resultTitles = async () =>
  within(await resultsList())
    .getAllByRole('heading')
    .map((heading) => heading.textContent);
const search = (router: { state: { location: { search: string } } }) =>
  new URLSearchParams(router.state.location.search);

function setWide(wide: boolean) {
  const list: Partial<MediaQueryList> = {
    matches: wide,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  window.matchMedia = vi.fn(() => list as MediaQueryList);
}

describe('SearchPage', () => {
  beforeEach(() => {
    setWide(true);
    useRecentSearches.getState().clear();
  });

  it('shows skeletons, then results for the query in the URL', async () => {
    renderSearch('/search?q=momo');
    expect(
      screen.getByRole('status', { name: 'Loading…' }),
    ).toBeInTheDocument();
    expect(await resultTitles()).toContain('Chicken Momo');
    expect(
      screen.getByRole('heading', { level: 2, name: /recipes? for “momo”/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'Search recipes' }),
    ).toHaveValue('momo');
    expect(document.querySelectorAll('mark').length).toBeGreaterThan(0);
  });

  it('finds the same dish from Nepali script', async () => {
    renderSearch('/search?q=%E0%A4%86%E0%A4%B2%E0%A5%81');
    expect(await resultTitles()).toContain('Aloo Tama');
  });

  it('updates the URL after typing pauses, replacing history', async () => {
    const { router, user } = renderSearch('/search');
    await resultsList();
    const before = router.state.historyAction;
    await user.type(
      screen.getByRole('combobox', { name: 'Search recipes' }),
      'sel roti',
    );
    await waitFor(() => {
      expect(search(router).get('q')).toBe('sel roti');
    });
    expect(router.state.historyAction).toBe('REPLACE');
    expect(before).toBe('POP');
    await waitFor(async () => {
      expect((await resultTitles())[0]).toBe('Sel Roti');
    });
  });

  it('applies filters to the URL and resets the page', async () => {
    const { router, user } = renderSearch('/search?page=2');
    await resultsList();
    const filters = screen.getByRole('complementary', { name: 'Filters' });
    await user.click(within(filters).getByRole('checkbox', { name: /vegan/i }));
    await waitFor(() => {
      expect(search(router).get('diet')).toBe('vegan');
    });
    expect(search(router).get('page')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Remove filter: Vegan' }),
    ).toBeInTheDocument();
  });

  it('shows region choices once a cuisine is chosen, and drops stale ones', async () => {
    const { router, user } = renderSearch(
      '/search?cuisine=indian&region=south',
    );
    await resultsList();
    const filters = screen.getByRole('complementary', { name: 'Filters' });
    expect(
      within(filters).getByRole('checkbox', { name: 'South India' }),
    ).toBeChecked();
    await user.click(
      within(filters).getByRole('checkbox', { name: /indian/i }),
    );
    await waitFor(() => {
      expect(search(router).get('cuisine')).toBeNull();
    });
    expect(search(router).get('region')).toBeNull();
  });

  it('removes chips one at a time or all at once', async () => {
    const { router, user } = renderSearch(
      '/search?diet=vegan&cuisine=nepali&time=60',
    );
    await resultsList();
    await user.click(
      screen.getByRole('button', { name: 'Remove filter: Nepali' }),
    );
    await waitFor(() => {
      expect(search(router).get('cuisine')).toBeNull();
    });
    expect(search(router).get('diet')).toBe('vegan');
    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    await waitFor(() => {
      expect(router.state.location.search).toBe('');
    });
  });

  it('adds ingredients to include and exclude', async () => {
    const { router, user } = renderSearch('/search');
    await resultsList();
    const filters = screen.getByRole('complementary', { name: 'Filters' });
    await user.click(
      within(filters).getByText('Ingredients', { selector: 'summary' }),
    );
    const include = within(filters).getByRole('combobox', {
      name: 'Must include',
    });
    await user.type(include, 'aloo');
    await user.click(await screen.findByRole('option', { name: /^Potato/ }));
    await waitFor(() => {
      expect(search(router).get('with')).toBe('potato');
    });
    const exclude = within(filters).getByRole('combobox', {
      name: 'Leave out',
    });
    await user.type(exclude, 'onion{Enter}');
    await waitFor(() => {
      expect(search(router).get('without')).toBe('onion');
    });
  });

  it('changes sort order and page size', async () => {
    const { router, user } = renderSearch('/search?page=3');
    await resultsList();
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Sort by' }),
      'time-asc',
    );
    await waitFor(() => {
      expect(search(router).get('sort')).toBe('time-asc');
    });
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Per page' }),
      '48',
    );
    await waitFor(() => {
      expect(search(router).get('size')).toBe('48');
    });
    await waitFor(async () => {
      expect(within(await resultsList()).getAllByRole('article')).toHaveLength(
        48,
      );
    });
  });

  it('paginates with links that keep the other parameters', async () => {
    const { router, user } = renderSearch('/search?cuisine=indian');
    await resultsList();
    const pagination = screen.getByRole('navigation', { name: 'Pagination' });
    await user.click(within(pagination).getByRole('link', { name: 'Page 2' }));
    await waitFor(() => {
      expect(search(router).get('page')).toBe('2');
    });
    expect(search(router).get('cuisine')).toBe('indian');
    expect(await screen.findByText(/Showing 13–24 of/)).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 2, name: /recipes/ }),
      ).toHaveFocus();
    });
  });

  it('repairs invalid parameters and out-of-range pages in the URL', async () => {
    const { router } = renderSearch(
      '/search?cuisine=martian,nepali&sort=random&page=999',
    );
    await waitFor(() => {
      expect(search(router).get('cuisine')).toBe('nepali');
    });
    expect(search(router).get('sort')).toBeNull();
    await waitFor(() => {
      expect(search(router).get('page')).toBe('5');
    });
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('suggests a respelling when nothing matches', async () => {
    const { router, user } = renderSearch('/search?q=dak%20bhat');
    expect(
      await screen.findByRole('heading', { name: 'No recipes found' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'dal bhat' }));
    await waitFor(() => {
      expect(search(router).get('q')).toBe('dal bhat');
    });
  });

  it('offers to clear filters when they exclude everything', async () => {
    const { router, user } = renderSearch('/search?q=chicken&diet=vegan');
    expect(
      await screen.findByText(/No recipe matches all of these filters/),
    ).toBeInTheDocument();
    const empty = screen.getByRole('heading', {
      name: 'No recipes found',
    }).parentElement!;
    await user.click(
      within(empty).getByRole('button', { name: 'Clear all filters' }),
    );
    await waitFor(() => {
      expect(search(router).get('diet')).toBeNull();
    });
    expect(search(router).get('q')).toBe('chicken');
  });

  it('shows an error with retry when the API fails', async () => {
    let fail = true;
    server.use(
      http.get('*/api/search', () =>
        fail
          ? HttpResponse.json(
              { error: { code: 'internal', message: 'boom' } },
              { status: 500 },
            )
          : undefined,
      ),
    );
    const { user } = renderSearch('/search?q=momo');
    const retry = await screen.findByRole('button', { name: 'Try again' });
    fail = false;
    await user.click(retry);
    expect(await resultTitles()).toContain('Chicken Momo');
  });

  it('opens a recipe from a suggestion and remembers the search', async () => {
    const { router, user } = renderSearch('/search');
    await resultsList();
    await user.type(
      screen.getByRole('combobox', { name: 'Search recipes' }),
      'yomar',
    );
    await user.click(
      (await screen.findAllByRole('option', { name: /Yomari.*Recipe/ }))[0]!,
    );
    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/recipe/yomari');
    });
    expect(useRecentSearches.getState().items).toEqual(['yomar']);
  });

  it('offers recent searches when the box is empty', async () => {
    useRecentSearches.getState().add('kwati');
    const { router, user } = renderSearch('/search');
    await resultsList();
    await user.click(screen.getByRole('combobox', { name: 'Search recipes' }));
    expect(
      screen.getByRole('listbox', { name: 'Recent searches' }),
    ).toBeVisible();
    await user.click(screen.getByRole('option', { name: 'kwati' }));
    await waitFor(() => {
      expect(search(router).get('q')).toBe('kwati');
    });
    expect(router.state.historyAction).toBe('PUSH');
  });

  it('puts filters in a dialog on narrow screens', async () => {
    setWide(false);
    const { router, user } = renderSearch('/search?diet=vegan');
    await resultsList();
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filters (1)' }));
    const dialog = screen.getByRole('dialog', { name: 'Filters' });
    await user.click(within(dialog).getByRole('checkbox', { name: /^Jain/ }));
    await waitFor(() => {
      expect(search(router).get('diet')).toBe('vegan,jain');
    });
    await user.click(
      within(dialog).getByRole('button', { name: /^Show \d+ recipes?$/ }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('follows back and forward navigation', async () => {
    const { router } = renderSearch('/search?q=momo');
    await resultsList();
    await router.navigate('/search?q=dosa');
    await waitFor(() => {
      expect(
        screen.getByRole('combobox', { name: 'Search recipes' }),
      ).toHaveValue('dosa');
    });
    await router.navigate(-1);
    await waitFor(() => {
      expect(
        screen.getByRole('combobox', { name: 'Search recipes' }),
      ).toHaveValue('momo');
    });
    expect(await resultTitles()).toContain('Chicken Momo');
  });
});
