import { describe, expect, it } from 'vitest';
import { estimateNutrition, FRYING_ABSORPTION } from './nutrition';
import { ingredientSchema, type Ingredient } from './schema/ingredient';

const rice = ingredientSchema.parse({
  id: 'rice',
  en: 'Rice',
  ne: 'चामल',
  hi: 'चावल',
  cat: 'grain',
  n: [360, 7, 79, 1, 1],
});
const oil = ingredientSchema.parse({
  id: 'oil',
  en: 'Oil',
  ne: 'तेल',
  hi: 'तेल',
  cat: 'oil',
  n: [884, 0, 0, 100, 0],
  density: 0.92,
});
const lookup = (id: string): Ingredient | undefined => ({ rice, oil })[id];

describe('estimateNutrition', () => {
  it('scales per-100 g values and divides by servings', () => {
    expect(
      estimateNutrition([{ id: 'rice', qty: 200, unit: 'g' }], lookup, 2),
    ).toEqual({ calories: 360, protein: 7, carbs: 79, fat: 1, fiber: 1 });
  });

  it('counts only absorbed frying oil', () => {
    const result = estimateNutrition(
      [{ id: 'oil', qty: 1, unit: 'l', frying: true }],
      lookup,
      1,
    );
    expect(result.calories).toBe(Math.round(8840 * 0.92 * FRYING_ABSORPTION));
  });

  it('skips optional, unquantified, unknown and unweighable lines', () => {
    expect(
      estimateNutrition(
        [
          { id: 'rice', qty: 100, unit: 'g', optional: true },
          { id: 'rice' },
          { id: 'mystery', qty: 100, unit: 'g' },
          { id: 'rice', qty: 2, unit: 'piece' },
        ],
        lookup,
        1,
      ),
    ).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
  });

  it('guards against zero servings', () => {
    expect(
      estimateNutrition([{ id: 'rice', qty: 100, unit: 'g' }], lookup, 0)
        .calories,
    ).toBe(360);
  });
});

describe('ingredientSchema', () => {
  it('adds allergens implied by traits', () => {
    const ghee = ingredientSchema.parse({
      id: 'ghee',
      en: 'Ghee',
      ne: 'घिउ',
      hi: 'घी',
      cat: 'dairy',
      traits: ['dairy'],
      n: [900, 0, 0, 100, 0],
    });
    expect(ghee.allergens).toEqual(['dairy']);
    expect(ghee.density).toBe(1);
    expect(ghee.staple).toBe(false);
  });
});
