import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { createTestQueryClient } from '@/test/render';
import { Layout } from './Layout';

function setup(path = '/') {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <Layout />,
        children: [
          { index: true, element: <p>Home content</p> },
          { path: 'search', element: <p>Search content</p> },
          { path: 'settings', element: <p>Settings content</p> },
          { path: 'about', element: <p>About content</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { router, user: userEvent.setup() };
}

beforeEach(() => {
  useSettingsStore.getState().reset();
});

describe('Layout', () => {
  it('has a skip link to main content and landmarks', () => {
    setup();
    expect(
      screen.getByRole('link', { name: 'Skip to content' }),
    ).toHaveAttribute('href', '#main');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('opens the menu and closes it after navigating', async () => {
    const { user, router } = setup();
    const toggle = screen.getByRole('button', { name: 'Menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const allPages = screen.getByRole('navigation', { name: 'All pages' });
    await user.click(
      Array.from(allPages.querySelectorAll('a')).find(
        (a) => a.textContent === 'About',
      )!,
    );
    expect(router.state.location.pathname).toBe('/about');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('marks the current page in navigation', () => {
    setup('/search');
    const primary = screen.getByRole('navigation', { name: 'Main' });
    expect(primary.querySelector('[aria-current="page"]')).toHaveTextContent(
      'Search',
    );
  });

  it('links to a new search with saved diets when asked to apply them', () => {
    useSettingsStore.setState({ diets: ['jain'], applyDietsToSearch: true });
    setup();
    const primary = screen.getByRole('navigation', { name: 'Main' });
    expect(
      Array.from(primary.querySelectorAll('a')).map((a) =>
        a.getAttribute('href'),
      ),
    ).toContain('/search?diet=jain');
    useSettingsStore.setState({ applyDietsToSearch: false });
  });

  it('toggles the theme and applies it to the document', async () => {
    const { user } = setup();
    await user.click(
      screen.getByRole('button', { name: 'Switch to dark theme' }),
    );
    expect(useSettingsStore.getState().theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('applies the interface language', async () => {
    setup();
    await act(async () => {
      useSettingsStore.getState().setLanguage('ne');
      await Promise.resolve();
    });
    expect(document.documentElement.lang).toBe('ne');
    expect(screen.getByRole('link', { name: 'सामग्रीमा जानुहोस्' })).toBeVisible();
    await act(async () => {
      useSettingsStore.getState().setLanguage('en');
      await Promise.resolve();
    });
  });

  it('shows an offline banner', () => {
    const onLine = Object.getOwnPropertyDescriptor(
      Navigator.prototype,
      'onLine',
    );
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    });
    setup();
    expect(screen.getByText(/you are offline/i)).toBeVisible();
    if (onLine) Object.defineProperty(navigator, 'onLine', onLine);
    Reflect.deleteProperty(navigator, 'onLine');
  });
});
