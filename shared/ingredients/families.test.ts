import { getCatalogue } from '../catalogue';
import {
  covers,
  expandIngredient,
  familyRoot,
  INGREDIENT_FAMILIES,
} from './families';

describe('ingredient families', () => {
  it('only names ingredients that exist in the catalogue', () => {
    const { ingredientById } = getCatalogue();
    for (const [root, members] of Object.entries(INGREDIENT_FAMILIES)) {
      expect(ingredientById.has(root), root).toBe(true);
      expect(members).toContain(root);
      for (const member of members) {
        expect(ingredientById.has(member), member).toBe(true);
      }
    }
  });

  it('puts each ingredient in at most one family', () => {
    const seen = new Map<string, string>();
    for (const [root, members] of Object.entries(INGREDIENT_FAMILIES)) {
      for (const member of members) {
        expect(seen.get(member), `${member} in ${root}`).toBeUndefined();
        seen.set(member, root);
      }
    }
  });

  it('expands a root to its members and leaves others alone', () => {
    expect(expandIngredient('chicken')).toEqual([
      'chicken',
      'chicken-boneless',
      'chicken-mince',
    ]);
    expect(expandIngredient('chicken-mince')).toEqual(['chicken-mince']);
    expect(expandIngredient('salt')).toEqual(['salt']);
  });

  it('finds the root of a member', () => {
    expect(familyRoot('basmati-rice')).toBe('rice');
    expect(familyRoot('rice')).toBe('rice');
    expect(familyRoot('salt')).toBe('salt');
  });

  it('lets a root cover its members but not the reverse', () => {
    expect(covers('rice', 'basmati-rice')).toBe(true);
    expect(covers('basmati-rice', 'rice')).toBe(false);
    expect(covers('salt', 'salt')).toBe(true);
    expect(covers('salt', 'sugar')).toBe(false);
  });
});
