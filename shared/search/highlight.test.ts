import { highlightRanges, splitByRanges } from './highlight';
import type { QueryWord } from './match';
import { makeTerm } from './index';

function word(text: string, matches: string[]): QueryWord {
  return { ...makeTerm(text), matches: new Map(matches.map((m) => [m, 1])) };
}

describe('highlightRanges', () => {
  it('highlights whole words that matched', () => {
    expect(highlightRanges('Chicken Momo', [word('momo', ['momo'])])).toEqual([
      [8, 12],
    ]);
  });

  it('highlights just the typed part of a prefix match', () => {
    expect(highlightRanges('Momo ko Achar', [word('mo', ['momo'])])).toEqual([
      [0, 2],
    ]);
  });

  it('matches words regardless of case and accents', () => {
    expect(highlightRanges('Crème Brûlée', [word('creme', ['creme'])])).toEqual(
      [[0, 5]],
    );
  });

  it('works on Devanagari names', () => {
    expect(highlightRanges('आलु तामा', [word('आलु', ['आलु'])])).toEqual([[0, 3]]);
  });

  it('returns nothing without query words', () => {
    expect(highlightRanges('Momo', [])).toEqual([]);
  });
});

describe('splitByRanges', () => {
  it('splits text into plain and highlighted parts', () => {
    expect(splitByRanges('Chicken Momo', [[8, 12]])).toEqual([
      { text: 'Chicken ', highlighted: false },
      { text: 'Momo', highlighted: true },
    ]);
  });

  it('sorts ranges and ignores overlapping or invalid ones', () => {
    expect(
      splitByRanges('abcdef', [
        [4, 5],
        [0, 2],
        [1, 3],
        [3, 3],
        [5, 99],
      ]),
    ).toEqual([
      { text: 'ab', highlighted: true },
      { text: 'cd', highlighted: false },
      { text: 'e', highlighted: true },
      { text: 'f', highlighted: false },
    ]);
  });

  it('returns the whole text when nothing is highlighted', () => {
    expect(splitByRanges('Momo', [])).toEqual([
      { text: 'Momo', highlighted: false },
    ]);
  });
});
