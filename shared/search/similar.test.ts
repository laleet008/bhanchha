import { getCatalogue } from '../catalogue';
import { fixtureRecipes } from '../test/fixtures';
import { similarRecipes, similarity } from './similar';

const [dalBhat, dalSoup, potatoCurry, khir] = fixtureRecipes([
  {
    id: 'dal-bhat',
    course: ['main'],
    ingredients: [
      { id: 'basmati-rice', qty: 200, unit: 'g' },
      { id: 'red-lentils', qty: 100, unit: 'g' },
      { id: 'turmeric', qty: 1, unit: 'tsp' },
      { id: 'salt' },
    ],
  },
  {
    id: 'dal-soup',
    course: ['soup'],
    ingredients: [
      { id: 'red-lentils', qty: 100, unit: 'g' },
      { id: 'turmeric', qty: 1, unit: 'tsp' },
      { id: 'rice', qty: 50, unit: 'g' },
      { id: 'salt' },
    ],
  },
  {
    id: 'potato-curry',
    cuisine: 'indian',
    region: 'north',
    course: ['main'],
    ingredients: [
      { id: 'potato', qty: 300, unit: 'g' },
      { id: 'turmeric', qty: 1, unit: 'tsp' },
    ],
  },
  {
    id: 'khir',
    cuisine: 'indian',
    region: 'north',
    course: ['dessert'],
    ingredients: [
      { id: 'milk', qty: 1, unit: 'l' },
      { id: 'sugar', qty: 50, unit: 'g' },
    ],
  },
]);

describe('similarity', () => {
  it('counts shared ingredients, treating family members as one', () => {
    // basmati-rice and rice share a family; staples like salt are ignored.
    expect(similarity(dalBhat!, dalSoup!)).toBeCloseTo(1 + 0.15 + 0.05);
  });

  it('is symmetric', () => {
    expect(similarity(dalBhat!, potatoCurry!)).toBe(
      similarity(potatoCurry!, dalBhat!),
    );
  });

  it('adds a little for a shared course', () => {
    expect(similarity(dalBhat!, potatoCurry!)).toBeCloseTo(0.25 + 0.1);
  });
});

describe('similarRecipes', () => {
  it('returns the closest recipes first, never the recipe itself', () => {
    const all = [dalBhat!, dalSoup!, potatoCurry!, khir!];
    expect(similarRecipes(dalBhat!, all, 2).map((r) => r.id)).toEqual([
      'dal-soup',
      'potato-curry',
    ]);
  });

  it('finds sensible neighbours in the real catalogue', () => {
    const { recipeById, recipes } = getCatalogue();
    const similar = similarRecipes(recipeById.get('chicken-momo')!, recipes);
    expect(similar).toHaveLength(4);
    expect(similar.map((r) => r.id)).toEqual(
      expect.arrayContaining(['veg-momo']),
    );
  });
});
