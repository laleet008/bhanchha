/**
 * Optimal string alignment distance (Damerau–Levenshtein without repeated
 * edits of the same substring): insertions, deletions, substitutions and
 * adjacent transpositions each cost one. Returns `max + 1` as soon as the
 * distance is known to exceed `max`, so typo checks stay cheap.
 */
export function editDistance(a: string, b: string, max = Infinity): number {
  if (a === b) return 0;
  const aChars = Array.from(a);
  const bChars = Array.from(b);
  if (Math.abs(aChars.length - bChars.length) > max) return max + 1;
  if (aChars.length === 0) return bChars.length;
  if (bChars.length === 0) return aChars.length;

  let previousPrevious: number[] = [];
  let previous = Array.from({ length: bChars.length + 1 }, (_, j) => j);
  for (let i = 1; i <= aChars.length; i++) {
    const current = [i];
    let rowMin = i;
    for (let j = 1; j <= bChars.length; j++) {
      const cost = aChars[i - 1] === bChars[j - 1] ? 0 : 1;
      let value = Math.min(
        (previous[j] ?? Infinity) + 1,
        (current[j - 1] ?? Infinity) + 1,
        (previous[j - 1] ?? Infinity) + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        aChars[i - 1] === bChars[j - 2] &&
        aChars[i - 2] === bChars[j - 1]
      ) {
        value = Math.min(value, (previousPrevious[j - 2] ?? Infinity) + 1);
      }
      current.push(value);
      rowMin = Math.min(rowMin, value);
    }
    if (rowMin > max) return max + 1;
    previousPrevious = previous;
    previous = current;
  }
  return previous[bChars.length] ?? max + 1;
}

/** Typos allowed for a query word of this length. */
export function maxEditsFor(length: number): number {
  if (length <= 3) return 0;
  if (length <= 5) return 1;
  return 2;
}
