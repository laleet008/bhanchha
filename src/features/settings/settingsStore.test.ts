import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  parseSettings,
  useSettingsStore,
} from './settingsStore';
import { resolveTheme } from './useApplySettings';

beforeEach(() => {
  useSettingsStore.getState().reset();
});

describe('settings store', () => {
  it('starts with defaults', () => {
    const { theme, units, language, diets, applyDietsToSearch } =
      useSettingsStore.getState();
    expect({ theme, units, language, diets, applyDietsToSearch }).toEqual(
      DEFAULT_SETTINGS,
    );
  });

  it('toggles diets and keeps them in canonical order', () => {
    const { toggleDiet } = useSettingsStore.getState();
    toggleDiet('nut-free');
    toggleDiet('vegetarian');
    expect(useSettingsStore.getState().diets).toEqual([
      'vegetarian',
      'nut-free',
    ]);
    toggleDiet('vegetarian');
    expect(useSettingsStore.getState().diets).toEqual(['nut-free']);
  });

  it('persists to localStorage', () => {
    useSettingsStore.getState().setUnits('us');
    useSettingsStore.getState().setLanguage('ne');
    const stored = JSON.parse(
      localStorage.getItem('bhanchha:settings') ?? '{}',
    ) as { state: { units: string; language: string } };
    expect(stored.state.units).toBe('us');
    expect(stored.state.language).toBe('ne');
  });

  it('repairs invalid persisted fields individually', () => {
    expect(
      parseSettings({
        theme: 'neon',
        units: 'us',
        language: 'fr',
        diets: ['vegan', 'carnivore'],
        applyDietsToSearch: 'yes',
      }),
    ).toEqual({
      theme: 'system',
      units: 'us',
      language: 'en',
      diets: [],
      applyDietsToSearch: true,
    });
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('rehydrates with repair', async () => {
    localStorage.setItem(
      'bhanchha:settings',
      JSON.stringify({
        state: { theme: 'dark', units: 'imperial' },
        version: 1,
      }),
    );
    await useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState().theme).toBe('dark');
    expect(useSettingsStore.getState().units).toBe('metric');
  });
});

describe('resolveTheme', () => {
  it('follows the system preference only in system mode', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});
