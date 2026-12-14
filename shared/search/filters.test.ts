import { EMPTY_FILTERS, hasActiveFilters, matchesFilters } from './filters';
import type { SearchFilters } from './types';
import { fixtureRecipes } from '../test/fixtures';

const [momo, curry, laddu] = fixtureRecipes([
  {
    id: 'chicken-dumplings',
    cuisine: 'nepali',
    region: 'kathmandu-valley',
    course: ['snack'],
    festivals: ['dashain'],
    difficulty: 'hard',
    spice: 2,
    prep: 60,
    cook: 20,
    ingredients: [
      { id: 'chicken-mince', qty: 300, unit: 'g' },
      { id: 'all-purpose-flour', qty: 200, unit: 'g' },
      { id: 'onion', qty: 1, unit: 'piece' },
    ],
    allergens: ['gluten'],
  },
  {
    id: 'potato-curry',
    cuisine: 'indian',
    region: 'north',
    course: ['main', 'side'],
    difficulty: 'easy',
    spice: 3,
    prep: 10,
    cook: 20,
    diet: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'nut-free'],
    ingredients: [
      { id: 'potato', qty: 400, unit: 'g' },
      { id: 'tomato', qty: 2, unit: 'piece' },
    ],
  },
  {
    id: 'sesame-laddu',
    cuisine: 'nepali',
    region: 'hills',
    course: ['dessert'],
    festivals: ['maghe-sankranti'],
    difficulty: 'medium',
    spice: 0,
    prep: 10,
    cook: 15,
    diet: ['vegetarian', 'vegan', 'jain', 'gluten-free', 'dairy-free'],
    allergens: ['sesame'],
    ingredients: [
      { id: 'sesame-seeds', qty: 200, unit: 'g' },
      { id: 'jaggery', qty: 150, unit: 'g' },
    ],
  },
]);
const all = [momo!, curry!, laddu!];

function ids(filters: Partial<SearchFilters>) {
  return all
    .filter((recipe) =>
      matchesFilters(recipe, { ...EMPTY_FILTERS, ...filters }),
    )
    .map((recipe) => recipe.id);
}

describe('matchesFilters', () => {
  it('passes everything with no filters', () => {
    expect(ids({})).toHaveLength(3);
  });

  it('treats choices within a dimension as alternatives', () => {
    expect(ids({ cuisines: ['indian'] })).toEqual(['potato-curry']);
    expect(ids({ courses: ['snack', 'dessert'] })).toEqual([
      'chicken-dumplings',
      'sesame-laddu',
    ]);
    expect(ids({ difficulties: ['easy', 'medium'] })).toEqual([
      'potato-curry',
      'sesame-laddu',
    ]);
  });

  it('combines dimensions with AND', () => {
    expect(ids({ cuisines: ['nepali'], courses: ['main'] })).toEqual([]);
    expect(ids({ cuisines: ['nepali'], festivals: ['dashain'] })).toEqual([
      'chicken-dumplings',
    ]);
  });

  it('requires every chosen diet', () => {
    expect(ids({ diets: ['vegan'] })).toEqual(['potato-curry', 'sesame-laddu']);
    expect(ids({ diets: ['vegan', 'jain'] })).toEqual(['sesame-laddu']);
    expect(ids({ diets: ['vegan', 'nut-free'] })).toEqual(['potato-curry']);
  });

  it('filters by region, time and spice ceilings', () => {
    expect(ids({ regions: ['hills'] })).toEqual(['sesame-laddu']);
    expect(ids({ maxTime: 30 })).toEqual(['potato-curry', 'sesame-laddu']);
    expect(ids({ maxSpice: 2 })).toEqual(['chicken-dumplings', 'sesame-laddu']);
    expect(ids({ maxSpice: 0 })).toEqual(['sesame-laddu']);
  });

  it('includes and excludes ingredients, expanding families', () => {
    expect(ids({ include: ['chicken'] })).toEqual(['chicken-dumplings']);
    expect(ids({ include: ['chicken-boneless'] })).toEqual([]);
    expect(ids({ include: ['potato', 'tomato'] })).toEqual(['potato-curry']);
    expect(ids({ exclude: ['onion'] })).toEqual([
      'potato-curry',
      'sesame-laddu',
    ]);
    expect(ids({ exclude: ['chicken'] })).not.toContain('chicken-dumplings');
  });

  it('can ignore one dimension for facet counts', () => {
    const filters = { ...EMPTY_FILTERS, cuisines: ['indian' as const] };
    expect(matchesFilters(momo!, filters)).toBe(false);
    expect(matchesFilters(momo!, filters, 'cuisines')).toBe(true);
    expect(matchesFilters(momo!, filters, 'courses')).toBe(false);
  });
});

describe('hasActiveFilters', () => {
  it('is false for empty filters and true for any choice', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, maxSpice: 0 })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, exclude: ['egg'] })).toBe(true);
  });
});
