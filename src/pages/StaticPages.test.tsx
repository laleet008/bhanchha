import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
