import { z } from 'zod';
import {
  ALLERGENS,
  COURSES,
  CUISINES,
  DIETS,
  DIFFICULTIES,
  FESTIVALS,
  REGIONS_BY_CUISINE,
  SPICE_LEVELS,
} from '../domain';
import { nonEmptyText, slugSchema } from './common';
import { UNITS } from './units';

/** BCP 47 language tags used for native recipe names. */
export const NATIVE_LANGUAGES = [
  'ne',
  'hi',
  'new',
  'bn',
  'gu',
  'mr',
  'pa',
  'ta',
  'te',
  'kn',
  'ml',
  'or',
  'as',
  'bo',
  'dz',
  'zh',
  'th',
  'ja',
  'ko',
  'ar',
  'he',
  'it',
  'el',
  'es',
  'am',
] as const;

export const recipeIngredientSchema = z.strictObject({
  id: slugSchema,
  /** Omitted for "to taste" ingredients. */
  qty: z.number().positive().max(10000).optional(),
  unit: z.enum(UNITS).optional(),
  note: nonEmptyText.optional(),
  group: nonEmptyText.optional(),
  optional: z.boolean().optional(),
  /** Deep-frying oil: only a fraction is absorbed (see nutrition). */
  frying: z.boolean().optional(),
});

const stepObject = z.strictObject({
  text: nonEmptyText,
  /** Minutes for a cook-mode timer attached to this step. */
  timer: z.number().positive().max(240).optional(),
});

/** Steps may be written as plain strings when they have no timer. */
export const stepSchema = z
  .union([nonEmptyText, stepObject])
  .transform((step) =>
    typeof step === 'string'
      ? { text: step, timerMinutes: undefined }
      : { text: step.text, timerMinutes: step.timer },
  );

export const ART_DISHES = [
  'bowl-curry',
  'bowl-soup',
  'bowl-noodles',
  'bowl-dal',
  'rice-plate',
  'thali',
  'dumplings',
  'flatbread',
  'pancake',
  'ring',
  'fritters',
  'skewers',
  'sweet-balls',
  'drink',
  'pickle-jar',
  'salad',
  'pizza',
  'pasta',
  'wrap',
  'dessert-cup',
  'cake',
  'stir-fry',
] as const;
export type ArtDish = (typeof ART_DISHES)[number];

const hexColour = z.string().regex(/^#[0-9a-f]{6}$/i);

export const artSchema = z.strictObject({
  dish: z.enum(ART_DISHES),
  colour: hexColour,
  accent: hexColour.optional(),
});

export const rawRecipeSchema = z
  .strictObject({
    id: slugSchema,
    name: z.strictObject({
      en: nonEmptyText,
      native: nonEmptyText,
      lang: z.enum(NATIVE_LANGUAGES),
    }),
    /** Other names people search for, in any language or script. */
    aka: z.array(nonEmptyText).default([]),
    cuisine: z.enum(CUISINES),
    region: nonEmptyText,
    course: z.array(z.enum(COURSES)).min(1),
    festivals: z.array(z.enum(FESTIVALS)).default([]),
    description: z.string().trim().min(40).max(600),
    prep: z
      .number()
      .int()
      .min(0)
      .max(24 * 60),
    cook: z
      .number()
      .int()
      .min(0)
      .max(24 * 60),
    /** Unattended time such as soaking, resting or fermenting. */
    rest: z
      .number()
      .int()
      .min(0)
      .max(7 * 24 * 60)
      .default(0),
    servings: z.number().int().min(1).max(50),
    difficulty: z.enum(DIFFICULTIES),
    spice: z.union(SPICE_LEVELS.map((level) => z.literal(level))),
    diet: z.array(z.enum(DIETS)).default([]),
    allergens: z.array(z.enum(ALLERGENS)).default([]),
    ingredients: z.array(recipeIngredientSchema).min(2),
    steps: z.array(stepSchema).min(2),
    tips: z.array(nonEmptyText).default([]),
    art: artSchema,
    tags: z.array(nonEmptyText).default([]),
  })
  .superRefine((recipe, ctx) => {
    const regions: readonly string[] = REGIONS_BY_CUISINE[recipe.cuisine];
    if (!regions.includes(recipe.region)) {
      ctx.addIssue({
        code: 'custom',
        path: ['region'],
        message: `Region "${recipe.region}" does not belong to ${recipe.cuisine}`,
      });
    }
    recipe.ingredients.forEach((ingredient, index) => {
      if (ingredient.qty !== undefined && ingredient.unit === undefined) {
        // A bare quantity means "pieces" and is allowed.
        return;
      }
      if (ingredient.qty === undefined && ingredient.unit !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['ingredients', index, 'unit'],
          message: 'A unit needs a quantity',
        });
      }
    });
  });

export type RawRecipe = z.input<typeof rawRecipeSchema>;
export type ParsedRecipe = z.output<typeof rawRecipeSchema>;
export type RecipeIngredient = z.output<typeof recipeIngredientSchema>;
export type RecipeStep = z.output<typeof stepSchema>;
export type RecipeArt = z.output<typeof artSchema>;
