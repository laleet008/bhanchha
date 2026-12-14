export type PageItem =
  | { type: 'page'; page: number }
  | { type: 'gap'; key: 'gap-start' | 'gap-end' };

const range = (from: number, to: number): PageItem[] =>
  Array.from({ length: to - from + 1 }, (_, i) => ({
    type: 'page',
    page: from + i,
  }));

/**
 * Builds the numbered pages to show. The output always has the same number
 * of slots (first, last, current ± `siblings`, and two gaps or the pages
 * they would hide), so the control does not jump in width while paging.
 * A gap never hides a single page.
 */
export function getPageItems(
  current: number,
  total: number,
  siblings = 1,
): PageItem[] {
  if (total <= 0) return [];
  const slots = 2 * siblings + 5;
  if (total <= slots) return range(1, total);

  const page = Math.min(Math.max(1, current), total);
  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, total);
  const gapStart = left > 3;
  const gapEnd = right < total - 2;
  const edgeWidth = 3 + 2 * siblings;

  if (!gapStart) {
    return [
      ...range(1, edgeWidth),
      { type: 'gap', key: 'gap-end' },
      { type: 'page', page: total },
    ];
  }
  if (!gapEnd) {
    return [
      { type: 'page', page: 1 },
      { type: 'gap', key: 'gap-start' },
      ...range(total - edgeWidth + 1, total),
    ];
  }
  return [
    { type: 'page', page: 1 },
    { type: 'gap', key: 'gap-start' },
    ...range(left, right),
    { type: 'gap', key: 'gap-end' },
    { type: 'page', page: total },
  ];
}
