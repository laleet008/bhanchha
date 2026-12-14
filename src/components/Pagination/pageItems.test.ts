import { describe, expect, it } from 'vitest';
import { getPageItems, type PageItem } from './pageItems';

const render = (items: PageItem[]) =>
  items
    .map((item) => (item.type === 'gap' ? '…' : String(item.page)))
    .join(' ');

describe('getPageItems', () => {
  it('returns nothing when there are no pages', () => {
    expect(getPageItems(1, 0)).toEqual([]);
  });

  it('lists every page when there are few', () => {
    expect(render(getPageItems(1, 5))).toBe('1 2 3 4 5');
  });

  it('inserts gaps on both sides of the current page', () => {
    expect(render(getPageItems(10, 20))).toBe('1 … 9 10 11 … 20');
  });

  it('never hides a single page behind a gap', () => {
    expect(render(getPageItems(4, 10))).toBe('1 2 3 4 5 … 10');
    expect(render(getPageItems(7, 10))).toBe('1 … 6 7 8 9 10');
  });

  it('lists every page up to the slot count', () => {
    expect(render(getPageItems(4, 7))).toBe('1 2 3 4 5 6 7');
  });

  it('keeps a constant width near the edges', () => {
    expect(render(getPageItems(1, 10))).toBe('1 2 3 4 5 … 10');
    expect(render(getPageItems(10, 10))).toBe('1 … 6 7 8 9 10');
  });

  it('clamps an out-of-range current page', () => {
    expect(render(getPageItems(99, 20))).toBe('1 … 16 17 18 19 20');
    expect(render(getPageItems(-3, 20))).toBe('1 2 3 4 5 … 20');
  });

  it('honours a wider sibling count', () => {
    expect(render(getPageItems(10, 20, 2))).toBe('1 … 8 9 10 11 12 … 20');
  });

  it('gives gaps unique keys', () => {
    const keys = getPageItems(10, 20)
      .filter((item) => item.type === 'gap')
      .map((item) => item.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
