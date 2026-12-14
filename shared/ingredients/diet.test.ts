import { describe, expect, it } from 'vitest';
import type { Allergen, Trait } from '../domain';
import {
  conflictsForDiet,
  deriveAllergens,
  deriveDiets,
  ingredientFitsDiet,
} from './diet';

const make = (traits: Trait[] = [], allergens: Allergen[] = []) => ({
  traits,
  allergens,
});

const rice = make();
const ghee = make(['dairy'], ['dairy']);
const egg = make(['egg'], ['egg']);
const onion = make(['root', 'allium']);
const honey = make(['honey']);
const mushroom = make(['fungus']);
const flour = make([], ['gluten']);
const cashew = make([], ['tree-nuts']);
const chicken = make(['poultry']);

describe('ingredientFitsDiet', () => {
  it('treats eggs as non-vegetarian (Indian convention)', () => {
    expect(ingredientFitsDiet(egg, 'vegetarian')).toBe(false);
  });

  it('allows dairy for vegetarians but not vegans', () => {
    expect(ingredientFitsDiet(ghee, 'vegetarian')).toBe(true);
    expect(ingredientFitsDiet(ghee, 'vegan')).toBe(false);
    expect(ingredientFitsDiet(ghee, 'dairy-free')).toBe(false);
  });

  it('rules out roots, alliums, fungi and honey for Jain diets', () => {
    for (const item of [onion, mushroom, honey]) {
      expect(ingredientFitsDiet(item, 'jain')).toBe(false);
    }
    expect(ingredientFitsDiet(ghee, 'jain')).toBe(true);
  });

  it('uses allergens for gluten-free and nut-free', () => {
    expect(ingredientFitsDiet(flour, 'gluten-free')).toBe(false);
    expect(ingredientFitsDiet(cashew, 'nut-free')).toBe(false);
    expect(ingredientFitsDiet(make([], ['peanuts']), 'nut-free')).toBe(false);
    expect(ingredientFitsDiet(make([], ['sesame']), 'nut-free')).toBe(true);
  });
});

describe('deriveDiets', () => {
  it('returns every diet for plain rice', () => {
    expect(deriveDiets([rice])).toEqual([
      'vegetarian',
      'vegan',
      'jain',
      'gluten-free',
      'dairy-free',
      'nut-free',
    ]);
  });

  it('intersects across ingredients', () => {
    expect(deriveDiets([rice, ghee, onion])).toEqual([
      'vegetarian',
      'gluten-free',
      'nut-free',
    ]);
    expect(deriveDiets([chicken, flour])).toEqual(['dairy-free', 'nut-free']);
  });

  it('returns all diets for an empty list', () => {
    expect(deriveDiets([])).toHaveLength(6);
  });
});

describe('deriveAllergens', () => {
  it('unions allergens in canonical order without duplicates', () => {
    expect(deriveAllergens([cashew, flour, ghee, flour])).toEqual([
      'gluten',
      'dairy',
      'tree-nuts',
    ]);
  });
});

describe('conflictsForDiet', () => {
  it('names the ingredients that break a diet', () => {
    const items = [
      { id: 'rice', ...rice },
      { id: 'ghee', ...ghee },
      { id: 'honey', ...honey },
    ];
    expect(conflictsForDiet(items, 'vegan').map((i) => i.id)).toEqual([
      'ghee',
      'honey',
    ]);
  });
});
