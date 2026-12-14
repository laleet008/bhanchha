import { z } from 'zod';
import {
  ALLERGENS,
  INGREDIENT_CATEGORIES,
  TRAITS,
  type Allergen,
  type Trait,
} from '../domain';
import { nonEmptyText, slugSchema } from './common';

/** [kcal, protein g, carbohydrate g, fat g, fibre g] per 100 g. */
const nutritionTuple = z.tuple([
  z.number().min(0).max(900),
  z.number().min(0).max(100),
  z.number().min(0).max(100),
  z.number().min(0).max(100),
  z.number().min(0).max(100),
]);

/** Shape of one entry in data/ingredients.json (compact keys). */
export const rawIngredientSchema = z.strictObject({
  id: slugSchema,
  en: nonEmptyText,
  ne: nonEmptyText,
  hi: nonEmptyText,
  aka: z.array(nonEmptyText).default([]),
  cat: z.enum(INGREDIENT_CATEGORIES),
  traits: z.array(z.enum(TRAITS)).default([]),
  allergens: z.array(z.enum(ALLERGENS)).default([]),
  n: nutritionTuple,
  piece: z.number().positive().optional(),
  density: z.number().positive().max(3).optional(),
  staple: z.boolean().optional(),
});

/** Allergens implied by what an ingredient is. */
const TRAIT_ALLERGENS: Partial<Record<Trait, Allergen>> = {
  dairy: 'dairy',
  egg: 'egg',
  fish: 'fish',
  shellfish: 'shellfish',
};

export const ingredientSchema = rawIngredientSchema.transform((raw) => {
  const allergens = new Set<Allergen>(raw.allergens);
  for (const trait of raw.traits) {
    const implied = TRAIT_ALLERGENS[trait];
    if (implied) allergens.add(implied);
  }
  return {
    id: raw.id,
    name: { en: raw.en, ne: raw.ne, hi: raw.hi },
    aliases: raw.aka,
    category: raw.cat,
    traits: raw.traits,
    allergens: ALLERGENS.filter((a) => allergens.has(a)),
    per100g: {
      calories: raw.n[0],
      protein: raw.n[1],
      carbs: raw.n[2],
      fat: raw.n[3],
      fiber: raw.n[4],
    },
    gramsPerPiece: raw.piece,
    density: raw.density ?? 1,
    staple: raw.staple ?? false,
  };
});

export type Ingredient = z.output<typeof ingredientSchema>;
export type RawIngredient = z.input<typeof rawIngredientSchema>;

export const ingredientListSchema = z
  .array(ingredientSchema)
  .superRefine((list, ctx) => {
    const seen = new Set<string>();
    list.forEach((ingredient, index) => {
      if (seen.has(ingredient.id)) {
        ctx.addIssue({
          code: 'custom',
          path: [index, 'id'],
          message: `Duplicate ingredient id "${ingredient.id}"`,
        });
      }
      seen.add(ingredient.id);
    });
  });
