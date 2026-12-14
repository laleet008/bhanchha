import { makeTerm, type Term, type VocabularyTerm } from './index';
import { editDistance, maxEditsFor } from '../text/fuzzy';
import { tokenize } from '../text/normalize';

/** Match quality, 0–1, for each way a query word can meet an indexed word. */
export const MATCH_QUALITY = {
  exact: 1,
  plural: 0.95,
  phonetic: 0.9,
  prefix: 0.8,
  fuzzy: 0.7,
} as const;

/** Words too common to narrow a search, in the three UI languages. */
const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'the',
  'of',
  'with',
  'in',
  'for',
  'recipe',
  'recipes',
  'ra',
  'ko',
  'र',
  'को',
  'और',
  'का',
  'की',
  'के',
  'विधि',
]);

/**
 * Strips an English plural ending: momos → momo, tomatoes → tomato,
 * lentils → lentil. Words ending in -ss, -us or -is are left alone.
 */
export function singular(word: string): string {
  if (word.length <= 3 || /(ss|us|is)$/.test(word)) return word;
  if (/(oes|ches|shes|xes)$/.test(word)) return word.slice(0, -2);
  return word.endsWith('s') ? word.slice(0, -1) : word;
}

export interface QueryWord extends Term {
  /** Matching vocabulary words and how well each matches. */
  matches: Map<string, number>;
}

/** Splits a query into words, dropping stop words unless nothing is left. */
export function queryWords(query: string): string[] {
  const tokens = tokenize(query);
  const meaningful = tokens.filter((token) => !STOP_WORDS.has(token));
  return meaningful.length > 0 ? meaningful : tokens;
}

/** How well a query word matches one vocabulary word, or 0. */
export function matchQuality(query: Term, candidate: Term): number {
  if (candidate.text === query.text) return MATCH_QUALITY.exact;
  if (singular(candidate.text) === singular(query.text)) {
    return MATCH_QUALITY.plural;
  }
  if (query.key !== '' && candidate.key === query.key) {
    return MATCH_QUALITY.phonetic;
  }
  const queryLength = Array.from(query.text).length;
  if (
    queryLength >= 2 &&
    (candidate.text.startsWith(query.text) ||
      (query.key.length >= 2 && candidate.key.startsWith(query.key)))
  ) {
    return MATCH_QUALITY.prefix;
  }
  const allowed = maxEditsFor(query.key.length);
  if (allowed === 0) return 0;
  const distance = editDistance(query.key, candidate.key, allowed);
  return distance <= allowed ? MATCH_QUALITY.fuzzy - 0.1 * distance : 0;
}

/** Resolves every query word against the vocabulary once. */
export function resolveQuery(
  query: string,
  vocabulary: ReadonlyMap<string, VocabularyTerm>,
): QueryWord[] {
  return queryWords(query).map((word) => {
    const term = makeTerm(word);
    const matches = new Map<string, number>();
    for (const candidate of vocabulary.values()) {
      const quality = matchQuality(term, candidate);
      if (quality > 0) matches.set(candidate.text, quality);
    }
    // Typo tolerance is a fallback: a word that is spelled like a known
    // word ("paneer") should not also match near-misses ("pani", water).
    const spelledRight = [...matches.values()].some(
      (quality) => quality >= MATCH_QUALITY.phonetic,
    );
    if (spelledRight) {
      for (const [text, quality] of matches) {
        if (quality < MATCH_QUALITY.prefix) matches.delete(text);
      }
    }
    return { ...term, matches };
  });
}

/**
 * Scores a recipe against resolved query words. Every word must match
 * something (AND semantics); returns 0 otherwise.
 */
export function scoreWeights(
  words: readonly QueryWord[],
  weights: ReadonlyMap<string, number>,
): number {
  let total = 0;
  for (const word of words) {
    let best = 0;
    for (const [text, quality] of word.matches) {
      const weight = weights.get(text);
      if (weight !== undefined) best = Math.max(best, weight * quality);
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

/** Closest vocabulary word to a query word that matched nothing. */
export function closestTerm(
  word: string,
  vocabulary: ReadonlyMap<string, VocabularyTerm>,
  minWeight: number,
): VocabularyTerm | undefined {
  const term = makeTerm(word);
  // One edit more than live matching allows: this runs only on misses.
  const allowed = maxEditsFor(term.key.length) + 1;
  let best: { term: VocabularyTerm; distance: number } | undefined;
  for (const candidate of vocabulary.values()) {
    if (candidate.weight < minWeight || candidate.key.length < 3) continue;
    const distance = editDistance(term.key, candidate.key, allowed);
    if (distance > allowed) continue;
    if (
      !best ||
      distance < best.distance ||
      (distance === best.distance && candidate.weight > best.term.weight)
    ) {
      best = { term: candidate, distance };
    }
  }
  return best?.term;
}
