import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Rating, RatingDisplay } from './Rating';

describe('Rating', () => {
  it('exposes five labelled radios and reports changes', async () => {
    const onChange = vi.fn();
    render(<Rating value={2} onChange={onChange} label="Your rating" />);
    expect(screen.getByRole('group', { name: 'Your rating' })).toBeVisible();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(5);
    expect(screen.getByRole('radio', { name: '2 stars' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: '4 stars' }));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('fills stars up to the current value', () => {
    render(<Rating value={3} onChange={vi.fn()} label="Rate" />);
    const filled = screen
      .getAllByRole('radio')
      .map((radio) => radio.closest('label')!.className.includes('filled'));
    expect(filled).toEqual([true, true, true, false, false]);
  });

  it('renders a read-only summary', () => {
    render(<RatingDisplay value={3} />);
    expect(screen.getByRole('img', { name: 'Rated 3 out of 5' })).toBeVisible();
  });
});
