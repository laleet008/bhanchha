import type { LocalisedName } from '@shared/types/recipe';

/** An ingredient name in the interface language, falling back to English. */
export function localName(name: LocalisedName, language: string): string {
  if (language === 'ne' || language === 'hi') return name[language];
  return name.en;
}
