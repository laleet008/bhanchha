import type { QueryWord } from './match';
import type { Range } from './types';
import { normalizeText } from '../text/normalize';

const WORD = /[\p{L}\p{N}\p{M}]+/gu;

/**
 * Finds the words of `text` that a query matched. Prefix matches highlight
 * only the typed part, everything else highlights the whole word.
 */
export function highlightRanges(
  text: string,
  words: readonly QueryWord[],
): Range[] {
  if (words.length === 0) return [];
  const ranges: Range[] = [];
  for (const found of text.matchAll(WORD)) {
    const start = found.index;
    const original = found[0];
    const normalized = normalizeText(original);
    for (const word of words) {
      if (!word.matches.has(normalized)) continue;
      const isPrefix =
        normalized !== word.text && normalized.startsWith(word.text);
      const length = isPrefix
        ? Math.min(word.text.length, original.length)
        : original.length;
      ranges.push([start, start + length]);
      break;
    }
  }
  return ranges;
}

/** Splits text into plain and highlighted parts for rendering. */
export function splitByRanges(
  text: string,
  ranges: readonly Range[],
): { text: string; highlighted: boolean }[] {
  const parts: { text: string; highlighted: boolean }[] = [];
  let cursor = 0;
  const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
  for (const [start, end] of sorted) {
    if (start < cursor || end <= start || end > text.length) continue;
    if (start > cursor) {
      parts.push({ text: text.slice(cursor, start), highlighted: false });
    }
    parts.push({ text: text.slice(start, end), highlighted: true });
    cursor = end;
  }
  if (cursor < text.length) {
    parts.push({ text: text.slice(cursor), highlighted: false });
  }
  return parts;
}
