import { useEffect, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore, type Theme } from './settingsStore';

const DARK_QUERY = '(prefers-color-scheme: dark)';

function subscribeToScheme(callback: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function prefersDark() {
  return window.matchMedia(DARK_QUERY).matches;
}

export function resolveTheme(theme: Theme, systemDark: boolean) {
  if (theme === 'system') return systemDark ? 'dark' : 'light';
  return theme;
}

export function useResolvedTheme() {
  const theme = useSettingsStore((state) => state.theme);
  const systemDark = useSyncExternalStore(
    subscribeToScheme,
    prefersDark,
    () => false,
  );
  return resolveTheme(theme, systemDark);
}

/** Mirrors theme and language settings onto <html> and i18next. */
export function useApplySettings() {
  const resolved = useResolvedTheme();
  const language = useSettingsStore((state) => state.language);
  const { i18n } = useTranslation();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    const token = resolved === 'dark' ? '--bg' : '--primary';
    const colour = getComputedStyle(root).getPropertyValue(token).trim();
    if (colour) meta?.setAttribute('content', colour);
  }, [resolved]);

  useEffect(() => {
    document.documentElement.lang = language;
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
  }, [i18n, language]);
}
