import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { useToastStore } from '@/components/Toast/toastStore';
import { renderWithRouter } from '@/test/render';
import SettingsPage from './SettingsPage';

beforeEach(() => {
  useSettingsStore.getState().reset();
});

describe('SettingsPage', () => {
  it('changes theme, units and language', async () => {
    const { user } = renderWithRouter(<SettingsPage />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Settings' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(useSettingsStore.getState().theme).toBe('dark');
    await user.click(screen.getByRole('radio', { name: 'US (oz, cups)' }));
    expect(useSettingsStore.getState().units).toBe('us');
    await user.click(screen.getByRole('radio', { name: 'हिन्दी' }));
    expect(useSettingsStore.getState().language).toBe('hi');
  });

  it('toggles diet preferences and the apply option', async () => {
    const { user } = renderWithRouter(<SettingsPage />);
    const vegan = screen.getByRole('button', { name: 'Vegan' });
    await user.click(vegan);
    expect(vegan).toHaveAttribute('aria-pressed', 'true');
    expect(useSettingsStore.getState().diets).toEqual(['vegan']);
    await user.click(
      screen.getByRole('checkbox', { name: /apply my diet preferences/i }),
    );
    expect(useSettingsStore.getState().applyDietsToSearch).toBe(false);
  });

  it('resets everything and confirms', async () => {
    useSettingsStore.getState().setUnits('us');
    const { user } = renderWithRouter(<SettingsPage />);
    await user.click(
      screen.getByRole('button', { name: 'Reset all settings' }),
    );
    expect(useSettingsStore.getState().units).toBe('metric');
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe(
      'Settings reset to defaults',
    );
  });
});
