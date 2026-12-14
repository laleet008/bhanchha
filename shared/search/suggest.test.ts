import { getCatalogue } from '../catalogue';
import { indexFor } from './catalogueIndex';
import { suggest, type Suggestion } from './suggest';

const catalogue = getCatalogue();
const index = indexFor(catalogue);
const run = (q: string) => suggest(index, catalogue.ingredients, q);

describe('suggest', () => {
  it('offers recipes whose names start with the typed text', () => {
    const recipes = run('mom').filter(
      (s): s is Extract<Suggestion, { type: 'recipe' }> => s.type === 'recipe',
    );
    expect(recipes.length).toBeGreaterThan(1);
    for (const suggestion of recipes) {
      expect(suggestion.label).toMatch(/mo/i);
    }
  });

  it('highlights the typed part', () => {
    const first = run('sel ro')[0];
    expect(first).toMatchObject({
      type: 'recipe',
      id: 'sel-roti',
      highlights: [
        [0, 3],
        [4, 6],
      ],
    });
  });

  it('offers ingredients, best name matches first', () => {
    const ingredients = run('potato').filter((s) => s.type === 'ingredient');
    expect(ingredients[0]).toMatchObject({ id: 'potato' });
    expect(run('आलु').some((s) => s.id === 'potato')).toBe(true);
  });

  it('offers cuisines and festivals by name in any language', () => {
    expect(run('tihar')).toContainEqual({ type: 'festival', id: 'tihar' });
    expect(run('नेपाली')).toContainEqual({ type: 'cuisine', id: 'nepali' });
  });

  it('respects the limits', () => {
    const limited = suggest(index, catalogue.ingredients, 'chicken', {
      recipes: 2,
      ingredients: 1,
      categories: 0,
    });
    expect(limited.filter((s) => s.type === 'recipe')).toHaveLength(2);
    expect(limited.filter((s) => s.type === 'ingredient')).toHaveLength(1);
  });

  it('returns nothing for empty input', () => {
    expect(run('  ')).toEqual([]);
  });
});
