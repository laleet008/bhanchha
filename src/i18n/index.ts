import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import hi from './locales/hi.json';
import ne from './locales/ne.json';

export const resources = {
  en: { translation: en },
  ne: { translation: ne },
  hi: { translation: hi },
} as const;

function initialLanguage(): string {
  try {
    const raw = localStorage.getItem('bhanchha:settings');
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { language?: unknown } };
      const language = parsed.state?.language;
      if (language === 'ne' || language === 'hi' || language === 'en') {
        return language;
      }
    }
  } catch {
    // Storage unavailable or corrupt: fall back to English.
  }
  return 'en';
}

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
