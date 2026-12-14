/** Latin combining diacritics (é → e). Devanagari vowel signs are kept. */
const LATIN_MARKS = /[̀-ͯ]/g;
/** Anything that is not a letter, number, Devanagari sign or space. */
const PUNCTUATION = /[^\p{L}\p{N}\p{M}\s]/gu;
const DEVANAGARI = /[ऀ-ॿ]/;

/**
 * Lower-cases, removes Latin accents and punctuation and collapses spaces.
 * Devanagari is NFC-normalised but otherwise left intact, because its
 * combining marks are vowels, not decoration.
 */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(LATIN_MARKS, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[।॥]/g, ' ')
    .replace(PUNCTUATION, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text: string): string[] {
  const normalized = normalizeText(text);
  return normalized === '' ? [] : normalized.split(' ');
}

export function hasDevanagari(text: string): boolean {
  return DEVANAGARI.test(text);
}
