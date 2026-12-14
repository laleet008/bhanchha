import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastRegion } from './ToastRegion';
import { toast, useToastStore } from './toastStore';

afterEach(() => {
  useToastStore.setState({ toasts: [] });
  vi.useRealTimers();
});

describe('toasts', () => {
  it('announces messages in a polite live region', () => {
    render(<ToastRegion />);
    act(() => {
      toast.success('Saved to favourites');
    });
    const region = screen.getByRole('status');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveTextContent('Saved to favourites');
  });

  it('keeps at most three toasts', () => {
    act(() => {
      ['a', 'b', 'c', 'd'].forEach((m) => toast.info(m));
    });
    expect(useToastStore.getState().toasts.map((t) => t.message)).toEqual([
      'b',
      'c',
      'd',
    ]);
  });

  it('runs the action and dismisses', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<ToastRegion />);
    act(() => {
      toast.error('Removed', { label: 'Undo', onAction });
    });
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(screen.queryByText('Removed')).toBeNull();
  });

  it('dismisses with the close button and after a timeout', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<ToastRegion />);
    act(() => {
      toast.info('First');
    });
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('First')).toBeNull();
    act(() => {
      toast.info('Second');
    });
    act(() => {
      vi.advanceTimersByTime(6500);
    });
    expect(screen.queryByText('Second')).toBeNull();
  });
});
