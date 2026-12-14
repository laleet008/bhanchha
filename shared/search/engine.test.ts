import { DEFAULT_QUERY } from '../api/searchParams';
import { getCatalogue } from '../catalogue';
import type { SearchQuery } from './types';
import { indexFor } from './catalogueIndex';
import {
  computeFacets,
  matchText,
  paginate,
  search,
  sortResults,
  suggestSpellings,
} from './engine';
import { buildSearchIndex } from './index';
import { fixtureRecipes } from '../test/fixtures';

const fixtures = fixtureRecipes([
  {
    id: 'chicken-momo',
    aka: ['momocha'],
    cuisine: 'nepali',
    course: ['snack'],
    spice: 2,
    prep: 60,
    cook: 20,
    ingredients: [
      { id: 'chicken-mince', qty: 300, unit: 'g' },
      { id: 'all-purpose-flour', qty: 200, unit: 'g' },
    ],
    allergens: ['gluten'],
  },
  {
    id: 'veg-momo',
    cuisine: 'nepali',
    course: ['snack'],
    spice: 1,
    prep: 50,
    cook: 20,
    ingredients: [
      { id: 'cabbage', qty: 300, unit: 'g' },
      { id: 'all-purpose-flour', qty: 200, unit: 'g' },
    ],
    allergens: ['gluten'],
    diet: ['vegetarian', 'vegan', 'dairy-free', 'nut-free'],
  },
  {
    id: 'aloo-tama',
    name: { en: 'Aloo Tama', native: 'आलु तामा', lang: 'ne' },
    cuisine: 'nepali',
    course: ['soup'],
    spice: 3,
    prep: 10,
    cook: 30,
    ingredients: [
      { id: 'potato', qty: 300, unit: 'g' },
      { id: 'bamboo-shoot', qty: 200, unit: 'g' },
    ],
  },
  {
    id: 'aloo-gobi',
    cuisine: 'indian',
    region: 'north',
    course: ['side'],
    spice: 2,
    prep: 10,
    cook: 25,
    ingredients: [
      { id: 'potato', qty: 300, unit: 'g' },
      { id: 'cauliflower', qty: 300, unit: 'g' },
    ],
  },
]);
const index = buildSearchIndex(fixtures);
const query = (overrides: Partial<SearchQuery>): SearchQuery => ({
  ...DEFAULT_QUERY,
  ...overrides,
});
const resultIds = (overrides: Partial<SearchQuery>) =>
  search(index, query(overrides)).results.map((hit) => hit.id);

describe('matchText', () => {
  it('matches every recipe for an empty query', () => {
    expect(matchText(index, '  ').matched).toHaveLength(4);
  });

  it('ranks a recipe named by the query above one that mentions it', () => {
    const { matched } = matchText(index, 'chicken momo');
    expect(matched.map((m) => m.recipe.id)).toEqual(['chicken-momo']);
    const momo = matchText(index, 'momo').matched;
    expect(momo.map((m) => m.recipe.id).sort()).toEqual([
      'chicken-momo',
      'veg-momo',
    ]);
  });

  it('gives a bonus for exact and prefix name matches', () => {
    const exact = matchText(index, 'aloo tama').matched[0]!;
    const partial = matchText(index, 'tama').matched[0]!;
    expect(exact.score).toBeGreaterThan(partial.score);
  });
});

describe('search', () => {
  it('finds the same recipes in English, Nepali and common spellings', () => {
    const potato = resultIds({ q: 'potato' }).sort();
    expect(potato).toEqual(['aloo-gobi', 'aloo-tama']);
    expect(resultIds({ q: 'aloo' }).sort()).toEqual(potato);
    expect(resultIds({ q: 'alu' }).sort()).toEqual(potato);
    expect(resultIds({ q: 'आलु' }).sort()).toEqual(potato);
  });

  it('tolerates typos and plurals', () => {
    expect(resultIds({ q: 'cauliflwoer' })).toEqual(['aloo-gobi']);
    expect(resultIds({ q: 'momos' }).sort()).toEqual([
      'chicken-momo',
      'veg-momo',
    ]);
  });

  it('searches by cuisine words in any language', () => {
    expect(resultIds({ q: 'नेपाली' })).toHaveLength(3);
    expect(resultIds({ q: 'indian' })).toEqual(['aloo-gobi']);
  });

  it('applies filters after matching text', () => {
    expect(resultIds({ q: 'momo', diets: ['vegan'] })).toEqual(['veg-momo']);
    expect(resultIds({ q: 'aloo', cuisines: ['indian'] })).toEqual([
      'aloo-gobi',
    ]);
  });

  it('reports highlights for the matched words', () => {
    const [hit] = search(index, query({ q: 'tama' })).results;
    expect(hit?.highlights.en).toEqual([[5, 9]]);
  });

  it('returns summaries, totals and clamped pages', () => {
    const response = search(index, query({ pageSize: 12, page: 9 }));
    expect(response.total).toBe(4);
    expect(response.page).toBe(1);
    expect(response.pageCount).toBe(1);
    expect(response.results[0]).toHaveProperty('ingredientCount', 2);
    expect(response.results[0]).not.toHaveProperty('steps');
  });

  it('suggests a respelling only when nothing matched', () => {
    expect(search(index, query({ q: 'cabbaje soupp' })).didYouMean).toEqual([]);
    expect(search(index, query({ q: 'momo' })).didYouMean).toEqual([]);
  });
});

describe('sortResults', () => {
  const scored = fixtures.map((recipe, i) => ({ recipe, score: i }));
  const order = (sort: SearchQuery['sort']) =>
    sortResults(scored, sort).map((s) => s.recipe.id);

  it('sorts by relevance, name, time and spice', () => {
    expect(order('relevance')).toEqual([
      'aloo-gobi',
      'aloo-tama',
      'veg-momo',
      'chicken-momo',
    ]);
    expect(order('name')).toEqual([
      'aloo-gobi',
      'aloo-tama',
      'chicken-momo',
      'veg-momo',
    ]);
    expect(order('time-asc')[0]).toBe('aloo-gobi');
    expect(order('time-desc')[0]).toBe('chicken-momo');
    expect(order('spice-asc')[0]).toBe('veg-momo');
    expect(order('spice-desc')[0]).toBe('aloo-tama');
  });

  it('breaks ties by relevance', () => {
    // chicken-momo and aloo-gobi share spice 2; aloo-gobi scores higher.
    const bySpice = order('spice-asc');
    expect(bySpice.indexOf('aloo-gobi')).toBeLessThan(
      bySpice.indexOf('chicken-momo'),
    );
  });

  it('sorts by calories', () => {
    const calories = sortResults(scored, 'calories-asc').map(
      (s) => s.recipe.nutrition.calories,
    );
    expect(calories).toEqual([...calories].sort((a, b) => a - b));
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 25 }, (_, i) => i);

  it('slices the requested page', () => {
    expect(paginate(items, 2, 12)).toEqual({
      items: items.slice(12, 24),
      page: 2,
      pageCount: 3,
    });
    expect(paginate(items, 3, 12).items).toEqual([24]);
  });

  it('clamps out-of-range pages', () => {
    expect(paginate(items, 99, 12).page).toBe(3);
    expect(paginate(items, 0, 12).page).toBe(1);
    expect(paginate(items, 1.7, 12).page).toBe(1);
  });

  it('has one empty page when there are no items', () => {
    expect(paginate([], 4, 12)).toEqual({ items: [], page: 1, pageCount: 1 });
  });
});

describe('computeFacets', () => {
  it('counts each dimension ignoring its own selection', () => {
    const facets = computeFacets(
      fixtures,
      query({ cuisines: ['nepali'], courses: ['snack'] }),
    );
    expect(facets.cuisines).toEqual({ nepali: 2 });
    expect(facets.courses).toEqual({ snack: 2, soup: 1 });
    expect(facets.diets).toEqual({
      vegetarian: 1,
      vegan: 1,
      'dairy-free': 1,
      'nut-free': 1,
    });
  });
});

describe('the real catalogue', () => {
  const catalogue = getCatalogue();
  const real = indexFor(catalogue);
  const top = (q: string) => search(real, query({ q })).results[0]?.id;

  it('caches one index per catalogue', () => {
    expect(indexFor(catalogue)).toBe(real);
  });

  it('puts the dish itself first for its own name', () => {
    expect(top('sel roti')).toBe('sel-roti');
    expect(top('सेल रोटी')).toBe('sel-roti');
    expect(top('yomari')).toBe('yomari');
    expect(top('dhido')).toBe('dhido');
    expect(top('masala dosa')).toBe('masala-dosa');
  });

  it('finds festival dishes by festival name', () => {
    const dashain = search(real, query({ q: 'dasain', pageSize: 48 }));
    for (const hit of dashain.results) {
      expect(hit.festivals).toContain('dashain');
    }
    expect(dashain.total).toBe(
      catalogue.recipes.filter((r) => r.festivals.includes('dashain')).length,
    );
  });

  it('suggests a respelling for a query with no results', () => {
    expect(suggestSpellings(real, 'dak bhat')).toEqual(['dal bhat']);
    expect(search(real, query({ q: 'dak bhat' })).didYouMean).toEqual([
      'dal bhat',
    ]);
    expect(suggestSpellings(real, 'qqqqqq')).toEqual([]);
  });
});
