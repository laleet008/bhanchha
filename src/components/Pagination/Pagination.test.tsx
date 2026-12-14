import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithRouter } from '@/test/render';
import { Pagination } from './Pagination';

const href = (page: number) => `/list?page=${page}`;

describe('Pagination', () => {
  it('renders nothing for a single page', () => {
    const { container } = renderWithRouter(
      <Pagination page={1} pageCount={1} hrefForPage={href} />,
    );
    expect(container.querySelector('nav')).toBeNull();
  });

  it('marks the current page and links to the others', () => {
    renderWithRouter(<Pagination page={3} pageCount={8} hrefForPage={href} />);
    const nav = screen.getByRole('navigation', { name: 'Pagination' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Page 3' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Page 8' })).toHaveAttribute(
      'href',
      '/list?page=8',
    );
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/list?page=2',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/list?page=4',
    );
  });

  it('disables previous on the first page and next on the last', () => {
    const { unmount } = renderWithRouter(
      <Pagination page={1} pageCount={3} hrefForPage={href} />,
    );
    expect(screen.queryByRole('link', { name: 'Previous' })).toBeNull();
    unmount();
    renderWithRouter(<Pagination page={3} pageCount={3} hrefForPage={href} />);
    expect(screen.queryByRole('link', { name: 'Next' })).toBeNull();
  });

  it('navigates and reports the chosen page', async () => {
    const onNavigate = vi.fn();
    const { user, router } = renderWithRouter(
      <Pagination
        page={1}
        pageCount={4}
        hrefForPage={href}
        onNavigate={onNavigate}
      />,
    );
    await user.click(screen.getByRole('link', { name: 'Page 2' }));
    expect(onNavigate).toHaveBeenCalledWith(2);
    expect(router.state.location.search).toBe('?page=2');
  });
});
