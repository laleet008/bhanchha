import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { renderWithRouter } from '@/test/render';
import AboutPage from './AboutPage';
import HomePage from './HomePage';
import NotFoundPage from './NotFoundPage';

describe('NotFoundPage', () => {
  it('names the missing path and offers ways out', () => {
    renderWithRouter(<NotFoundPage />, { path: '/nowhere/at-all' });
    expect(screen.getByText(/nothing at \/nowhere\/at-all/i)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(document.title).toBe('Page not found · Bhanchha');
  });
});

describe('AboutPage', () => {
  it('explains how diet labels are derived', () => {
    renderWithRouter(<AboutPage />);
    expect(
      screen.getByRole('heading', {
        name: 'How diet and allergen labels work',
      }),
    ).toBeVisible();
    expect(document.title).toBe('About Bhanchha · Bhanchha');
  });
});

describe('HomePage', () => {
  it('introduces the app with a single h1', () => {
    renderWithRouter(<HomePage />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(document.title).toBe('Bhanchha');
  });
});

describe('HomePage search', () => {
  it('starts a search on Enter, applying saved diets', async () => {
    useSettingsStore.setState({ diets: ['vegan'], applyDietsToSearch: true });
    const { router, user } = renderWithRouter(<HomePage />, {
      extraRoutes: [{ path: '/search', element: <p>Search page</p> }],
    });
    await user.type(
      screen.getByRole('combobox', { name: 'Search recipes' }),
      'dal{Enter}',
    );
    expect(router.state.location.pathname).toBe('/search');
    expect(router.state.location.search).toBe('?q=dal&diet=vegan');
  });

  it('links to popular searches', () => {
    renderWithRouter(<HomePage />);
    expect(screen.getByRole('link', { name: 'momo' })).toHaveAttribute(
      'href',
      '/search?q=momo',
    );
  });
});
