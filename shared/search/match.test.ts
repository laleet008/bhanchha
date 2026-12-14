import { buildSearchIndex, makeTerm } from './index';
import {
  closestTerm,
  MATCH_QUALITY,
  matchQuality,
  queryWords,
  resolveQuery,
  scoreWeights,
  singular,
} from './match';
import { fixtureRecipes } from '../test/fixtures';

const quality = (query: string, candidate: string) =>
  matchQuality(makeTerm(query), makeTerm(candidate));

describe('singular', () => {
  it.each([
    ['momos', 'momo'],
    ['tomatoes', 'tomato'],
    ['lentils', 'lentil'],
    ['dishes', 'dish'],
    ['glass', 'glass'],
    ['hummus', 'hummus'],
    ['gas', 'gas'],
  ])('%s → %s', (plural, single) => {
    expect(singular(plural)).toBe(single);
  });
});

describe('matchQuality', () => {
  it('ranks exact over plural over phonetic over prefix over fuzzy', () => {
    expect(quality('momo', 'momo')).toBe(MATCH_QUALITY.exact);
    expect(quality('momos', 'momo')).toBe(MATCH_QUALITY.plural);
    expect(quality('aloo', 'alu')).toBe(MATCH_QUALITY.phonetic);
    expect(quality('mom', 'momo')).toBe(MATCH_QUALITY.prefix);
    expect(quality('biriyani', 'biryani')).toBeCloseTo(0.6);
  });

  it('matches Devanagari against romanised words', () => {
    expect(quality('आलु', 'aloo')).toBe(MATCH_QUALITY.phonetic);
    expect(quality('aloo', 'आलु')).toBe(MATCH_QUALITY.phonetic);
  });

  it('does not allow typos in short words', () => {
    expect(quality('dal', 'dai')).toBe(0);
  });

  it('needs two characters before matching prefixes', () => {
    expect(quality('m', 'momo')).toBe(0);
  });

  it('gives up beyond the typo budget', () => {
    expect(quality('pizza', 'pasta')).toBe(0);
  });
});

describe('queryWords', () => {
  it('drops stop words in any UI language', () => {
    expect(queryWords('dal and rice')).toEqual(['dal', 'rice']);
    expect(queryWords('आलु र गोभी')).toEqual(['आलु', 'गोभी']);
  });

  it('keeps stop words when nothing else is left', () => {
    expect(queryWords('the')).toEqual(['the']);
  });
});

describe('resolveQuery and scoreWeights', () => {
  const index = buildSearchIndex(
    fixtureRecipes([
      {
        id: 'paneer-curry',
        ingredients: [{ id: 'paneer', qty: 200, unit: 'g' }, { id: 'salt' }],
      },
      {
        id: 'plain-rice',
        ingredients: [
          { id: 'rice', qty: 200, unit: 'g' },
          { id: 'water', qty: 400, unit: 'ml' },
        ],
      },
    ]),
  );

  it('only falls back to typo matches when nothing is spelled right', () => {
    const [word] = resolveQuery('paneer', index.vocabulary);
    expect(word?.matches.has('paneer')).toBe(true);
    expect(word?.matches.has('pani')).toBe(false);
    const [typo] = resolveQuery('panneerr', index.vocabulary);
    expect(typo?.matches.has('paneer')).toBe(true);
  });

  it('requires every word to match (AND)', () => {
    const [paneer, rice] = index.recipes;
    const words = resolveQuery('paneer curry', index.vocabulary);
    expect(scoreWeights(words, paneer!.weights)).toBeGreaterThan(0);
    expect(scoreWeights(words, rice!.weights)).toBe(0);
  });

  it('weights name matches above ingredient matches', () => {
    const [paneer] = index.recipes;
    const byName = scoreWeights(
      resolveQuery('curry', index.vocabulary),
      paneer!.weights,
    );
    const byIngredient = scoreWeights(
      resolveQuery('paneer', index.vocabulary),
      paneer!.weights,
    );
    expect(byName).toBe(10);
    expect(byName).toBeGreaterThanOrEqual(byIngredient);
  });

  it('finds the closest known word for a misspelling', () => {
    expect(closestTerm('curyy', index.vocabulary, 0)?.text).toBe('curry');
    expect(closestTerm('zzzzzzzz', index.vocabulary, 0)).toBeUndefined();
    expect(closestTerm('qwxvbnmk', index.vocabulary, 0)).toBeUndefined();
  });
});
