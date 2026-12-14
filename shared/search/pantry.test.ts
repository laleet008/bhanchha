import { fixtureRecipes } from '../test/fixtures';
import {
  matchPantry,
  neededIngredients,
  pantryScore,
  rankByPantry,
} from './pantry';

const recipes = fixtureRecipes([
  {
    id: 'jeera-rice',
    ingredients: [
      { id: 'basmati-rice', qty: 200, unit: 'g' },
      { id: 'cumin-seeds', qty: 1, unit: 'tsp' },
      { id: 'salt' },
      { id: 'ghee', qty: 1, unit: 'tbsp', optional: true },
    ],
  },
  {
    id: 'aloo-jeera',
    ingredients: [
      { id: 'potato', qty: 400, unit: 'g' },
      { id: 'cumin-seeds', qty: 1, unit: 'tsp' },
      { id: 'green-chilli', qty: 2, unit: 'piece' },
    ],
  },
  {
    id: 'paneer-tikka',
    ingredients: [
      { id: 'paneer', qty: 250, unit: 'g' },
      { id: 'yogurt', qty: 100, unit: 'g' },
    ],
  },
]);
const [jeeraRice, alooJeera] = recipes;

describe('neededIngredients', () => {
  it('skips staples and optional ingredients', () => {
    expect(neededIngredients(jeeraRice!)).toEqual([
      'basmati-rice',
      'cumin-seeds',
    ]);
  });
});

describe('matchPantry', () => {
  it('splits needed ingredients into have and missing', () => {
    const match = matchPantry(alooJeera!, ['potato', 'cumin-seeds']);
    expect(match.have).toEqual(['potato', 'cumin-seeds']);
    expect(match.missing).toEqual(['green-chilli']);
    expect(match.coverage).toBeCloseTo(2 / 3);
    expect(match.needed).toBe(3);
  });

  it('lets a general ingredient stand in for a specific one', () => {
    expect(matchPantry(jeeraRice!, ['rice', 'cumin-seeds']).coverage).toBe(1);
  });
});

describe('rankByPantry', () => {
  it('ranks by coverage and leaves out recipes using nothing on hand', () => {
    const ranked = rankByPantry(recipes, ['rice', 'cumin-seeds', 'potato']);
    expect(ranked.map((m) => m.recipe.id)).toEqual([
      'jeera-rice',
      'aloo-jeera',
    ]);
  });

  it('puts fewer missing ingredients first at equal coverage', () => {
    const ranked = rankByPantry(recipes, ['cumin-seeds']);
    expect(ranked.map((m) => m.recipe.id)).toEqual([
      'jeera-rice',
      'aloo-jeera',
    ]);
  });

  it('prefers a recipe using more of the pantry over a tiny one', () => {
    const [alooTama, rikikur] = fixtureRecipes([
      {
        id: 'potato-bamboo-curry',
        ingredients: [
          { id: 'potato', qty: 300, unit: 'g' },
          { id: 'bamboo-shoot', qty: 200, unit: 'g' },
          { id: 'black-eyed-peas', qty: 100, unit: 'g' },
          { id: 'tomato', qty: 2, unit: 'piece' },
          { id: 'onion', qty: 1, unit: 'piece' },
          { id: 'garlic', qty: 4, unit: 'clove' },
        ],
      },
      {
        id: 'potato-cake',
        ingredients: [
          { id: 'potato', qty: 300, unit: 'g' },
          { id: 'all-purpose-flour', qty: 30, unit: 'g' },
          { id: 'butter', qty: 20, unit: 'g' },
        ],
      },
    ]);
    const pantry = ['potato', 'bamboo-shoot', 'black-eyed-peas'];
    const ranked = rankByPantry([rikikur!, alooTama!], pantry);
    expect(ranked.map((m) => m.recipe.id)).toEqual([
      'potato-bamboo-curry',
      'potato-cake',
    ]);
    expect(pantryScore(ranked[0]!)).toBeCloseTo(0.5 + 0.3);
  });

  it('still puts a recipe that can be made outright first', () => {
    const ranked = rankByPantry(recipes, [
      'rice',
      'cumin-seeds',
      'potato',
      'paneer',
    ]);
    expect(ranked[0]?.recipe.id).toBe('jeera-rice');
  });

  it('respects a limit on missing ingredients', () => {
    const ranked = rankByPantry(recipes, ['cumin-seeds'], { maxMissing: 1 });
    expect(ranked.map((m) => m.recipe.id)).toEqual(['jeera-rice']);
  });

  it('returns nothing for an empty pantry', () => {
    expect(rankByPantry(recipes, [])).toEqual([]);
  });
});
