import { describe, expect, it } from 'vitest';
import ingredientData from '../data/ingredients.json';
import {
  buildCatalogue,
  CatalogueError,
  getCatalogue,
  resolveRecipe,
} from './catalogue';
import { FEATURED_FESTIVALS, REGIONS_BY_CUISINE } from './domain';
import {
  conflictsForDiet,
  deriveAllergens,
  deriveDiets,
} from './ingredients/diet';
import { rawRecipeSchema } from './schema/recipe';
import { toGrams } from './units/grams';

const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((item) => b.includes(item));

const catalogue = getCatalogue();
const { recipes, ingredientById } = catalogue;
const factsFor = (recipe: (typeof recipes)[number]) =>
  recipe.ingredients.map((line) => ingredientById.get(line.id)!);

describe('recipe catalogue size and coverage', () => {
  it('has at least 150 recipes', () => {
    expect(recipes.length).toBeGreaterThanOrEqual(150);
  });

  it('has at least 50 Nepali and 50 Indian recipes', () => {
    const count = (cuisine: string) =>
      recipes.filter((r) => r.cuisine === cuisine).length;
    expect(count('nepali')).toBeGreaterThanOrEqual(50);
    expect(count('indian')).toBeGreaterThanOrEqual(50);
  });

  it('includes the essential Nepali dishes', () => {
    const essentials = [
      'dal-bhat-tarkari',
      'chicken-momo',
      'sel-roti',
      'yomari',
      'chatamari',
      'bara',
      'dhido',
      'gundruk-ko-jhol',
      'aloo-tama',
      'kwati',
      'chicken-thukpa',
      'khasi-ko-sekuwa',
    ];
    const missing = essentials.filter((id) => !catalogue.recipeById.has(id));
    expect(missing).toEqual([]);
  });

  it('covers North, South, East and West India', () => {
    const regions = new Set(
      recipes.filter((r) => r.cuisine === 'indian').map((r) => r.region),
    );
    for (const region of ['north', 'south', 'east', 'west']) {
      expect(regions).toContain(region);
    }
  });

  it('includes several other world cuisines', () => {
    const others = new Set(
      recipes
        .map((r) => r.cuisine)
        .filter((c) => c !== 'nepali' && c !== 'indian'),
    );
    for (const cuisine of [
      'chinese',
      'tibetan',
      'thai',
      'italian',
      'mexican',
      'japanese',
      'middle-eastern',
    ]) {
      expect(others).toContain(cuisine);
    }
  });

  it('has at least three recipes for every featured festival', () => {
    for (const festival of FEATURED_FESTIVALS) {
      const count = recipes.filter((r) =>
        r.festivals.includes(festival),
      ).length;
      expect(count, festival).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('recipe data integrity', () => {
  it('uses only known ingredients', () => {
    const unknown = recipes.flatMap((recipe) =>
      recipe.ingredients
        .filter((line) => !ingredientById.has(line.id))
        .map((line) => `${recipe.id}: ${line.id}`),
    );
    expect(unknown).toEqual([]);
  });

  it('never lists the same ingredient twice in one group', () => {
    const duplicates = recipes.flatMap((recipe) => {
      const seen = new Set<string>();
      return recipe.ingredients.flatMap((line) => {
        const key = `${line.group ?? ''}|${line.id}`;
        if (seen.has(key)) return [`${recipe.id}: ${line.id}`];
        seen.add(key);
        return [];
      });
    });
    expect(duplicates).toEqual([]);
  });

  it('declares exactly the diets its ingredients allow', () => {
    const mismatches = recipes.flatMap((recipe) => {
      const derived = deriveDiets(factsFor(recipe));
      if (sameSet(derived, recipe.diet)) return [];
      const claimed = recipe.diet.filter((d) => !derived.includes(d));
      const reasons = claimed.map(
        (diet) =>
          `${diet} broken by ${conflictsForDiet(factsFor(recipe), diet)
            .map((i) => i.id)
            .join(', ')}`,
      );
      return [
        `${recipe.id}: declared [${recipe.diet.join(', ')}] derived [${derived.join(', ')}] ${reasons.join('; ')}`,
      ];
    });
    expect(mismatches).toEqual([]);
  });

  it('declares exactly the allergens its ingredients contain', () => {
    const mismatches = recipes.flatMap((recipe) => {
      const derived = deriveAllergens(factsFor(recipe));
      return sameSet(derived, recipe.allergens)
        ? []
        : [
            `${recipe.id}: declared [${recipe.allergens.join(', ')}] derived [${derived.join(', ')}]`,
          ];
    });
    expect(mismatches).toEqual([]);
  });

  it('gives every counted ingredient a weight so nutrition is complete', () => {
    const unweighable = recipes.flatMap((recipe) =>
      recipe.ingredients
        .filter((line) => line.qty !== undefined)
        .filter(
          (line) =>
            toGrams(line.qty!, line.unit, ingredientById.get(line.id)!) ===
            undefined,
        )
        .map(
          (line) =>
            `${recipe.id}: ${line.qty} ${line.unit ?? 'piece'} ${line.id}`,
        ),
    );
    expect(unweighable).toEqual([]);
  });

  it('estimates plausible calories per serving', () => {
    const implausible = recipes
      .filter((r) => r.nutrition.calories < 15 || r.nutrition.calories > 1400)
      .map((r) => `${r.id}: ${r.nutrition.calories} kcal`);
    expect(implausible).toEqual([]);
  });

  it('places every recipe in a region of its cuisine', () => {
    for (const recipe of recipes) {
      const regions: readonly string[] = REGIONS_BY_CUISINE[recipe.cuisine];
      expect(regions, recipe.id).toContain(recipe.region);
    }
  });

  it('writes Nepali and Hindi names in Devanagari', () => {
    const wrongScript = recipes
      .filter((r) => r.name.lang === 'ne' || r.name.lang === 'hi')
      .filter((r) => !/^[ऀ-ॿ\s:()-]+$/.test(r.name.native))
      .map((r) => `${r.id}: ${r.name.native}`);
    expect(wrongScript).toEqual([]);
  });

  it('keeps step timers shorter than the total time', () => {
    const tooLong = recipes.flatMap((recipe) =>
      recipe.steps
        .filter(
          (step) =>
            step.timerMinutes !== undefined &&
            step.timerMinutes > recipe.prep + recipe.cook + recipe.rest,
        )
        .map((step) => `${recipe.id}: ${step.timerMinutes} min`),
    );
    expect(tooLong).toEqual([]);
  });

  it('uses unique descriptions', () => {
    const descriptions = recipes.map((r) => r.description);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });
});

describe('buildCatalogue validation', () => {
  const recipe = {
    id: 'test-dish',
    name: { en: 'Test dish', native: 'परीक्षण', lang: 'ne' },
    cuisine: 'nepali',
    region: 'hills',
    course: ['main'],
    description:
      'A dish that exists only to exercise the catalogue validation code.',
    prep: 5,
    cook: 10,
    servings: 2,
    difficulty: 'easy',
    spice: 0,
    ingredients: [{ id: 'rice', qty: 100, unit: 'g' }, { id: 'salt' }],
    steps: ['Cook the rice.', 'Season it.'],
    art: { dish: 'rice-plate', colour: '#ffffff' },
  };

  it('accepts a valid recipe and resolves its ingredients', () => {
    const built = buildCatalogue(ingredientData, [[recipe]]);
    const dish = built.recipeById.get('test-dish')!;
    expect(dish.totalMinutes).toBe(15);
    expect(dish.ingredients[0]?.name.ne).toBe('चामल');
    expect(dish.nutrition.calories).toBe(180);
    expect(dish.steps[0]).toEqual({
      text: 'Cook the rice.',
      timerMinutes: undefined,
    });
  });

  it('rejects a region from another cuisine', () => {
    expect(() =>
      buildCatalogue(ingredientData, [[{ ...recipe, region: 'south' }]]),
    ).toThrow(/does not belong to nepali/);
  });

  it('rejects unknown ingredients', () => {
    expect(() =>
      buildCatalogue(ingredientData, [
        [{ ...recipe, ingredients: [{ id: 'unobtainium' }, { id: 'salt' }] }],
      ]),
    ).toThrow(CatalogueError);
  });

  it('rejects duplicate recipe ids', () => {
    expect(() => buildCatalogue(ingredientData, [[recipe, recipe]])).toThrow(
      /Duplicate recipe id/,
    );
  });

  it('rejects a unit without a quantity', () => {
    const result = rawRecipeSchema.safeParse({
      ...recipe,
      ingredients: [{ id: 'rice', unit: 'g' }, { id: 'salt' }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects malformed ingredient data', () => {
    expect(() => buildCatalogue([{ id: 'Bad Id' }], [])).toThrow(
      /Invalid ingredients/,
    );
    expect(() =>
      buildCatalogue([...ingredientData, ingredientData[0]], []),
    ).toThrow(/Duplicate ingredient/);
  });

  it('rejects substitutions that point nowhere', () => {
    expect(() =>
      buildCatalogue(
        ingredientData,
        [],
        [{ id: 'rice', options: [{ id: 'unobtainium', note: 'nope' }] }],
      ),
    ).toThrow(/unknown ingredient/);
  });

  it('throws for a recipe resolved against a missing ingredient', () => {
    const parsed = rawRecipeSchema.parse(recipe);
    expect(() => resolveRecipe(parsed, new Map())).toThrow(
      /unknown ingredient/,
    );
  });
});
