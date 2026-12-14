import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { z } from 'zod';
import { DIETS, LANGUAGES, type Diet, type Language } from '@shared/domain';
import { UNIT_SYSTEMS, type UnitSystem } from '@shared/units/display';

export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export { UNIT_SYSTEMS, type UnitSystem };

const settingsSchema = z.object({
  theme: z.enum(THEMES).catch('system'),
  units: z.enum(UNIT_SYSTEMS).catch('metric'),
  language: z.enum(LANGUAGES).catch('en'),
  diets: z.array(z.enum(DIETS)).catch([]),
  applyDietsToSearch: z.boolean().catch(true),
});

export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  units: 'metric',
  language: 'en',
  diets: [],
  applyDietsToSearch: true,
};

interface SettingsActions {
  setTheme: (theme: Theme) => void;
  setUnits: (units: UnitSystem) => void;
  setLanguage: (language: Language) => void;
  toggleDiet: (diet: Diet) => void;
  setApplyDietsToSearch: (apply: boolean) => void;
  reset: () => void;
}

export type SettingsState = Settings & SettingsActions;

/** Restores persisted settings, repairing any field that fails validation. */
export function parseSettings(value: unknown): Settings {
  const result = settingsSchema.safeParse(value);
  return result.success ? result.data : DEFAULT_SETTINGS;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setTheme: (theme) => set({ theme }),
      setUnits: (units) => set({ units }),
      setLanguage: (language) => set({ language }),
      toggleDiet: (diet) =>
        set((state) => ({
          diets: state.diets.includes(diet)
            ? state.diets.filter((d) => d !== diet)
            : DIETS.filter((d) => d === diet || state.diets.includes(d)),
        })),
      setApplyDietsToSearch: (applyDietsToSearch) =>
        set({ applyDietsToSearch }),
      reset: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'bhanchha:settings',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ theme, units, language, diets, applyDietsToSearch }) => ({
        theme,
        units,
        language,
        diets,
        applyDietsToSearch,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...parseSettings({ ...DEFAULT_SETTINGS, ...(persisted as object) }),
      }),
    },
  ),
);
