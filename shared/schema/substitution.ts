import { z } from 'zod';
import { DIETS } from '../domain';
import { nonEmptyText, slugSchema } from './common';

export const substitutionOptionSchema = z
  .strictObject({
    /** Catalogue ingredient to use instead, when there is one. */
    id: slugSchema.optional(),
    /** Free-text option when the swap is not a single ingredient. */
    text: nonEmptyText.optional(),
    /** Multiply the original quantity by this. */
    ratio: z.number().positive().max(10).default(1),
    note: nonEmptyText,
    /** Diets this swap makes the recipe suitable for. */
    makes: z.array(z.enum(DIETS)).default([]),
  })
  .refine((o) => o.id !== undefined || o.text !== undefined, {
    error: 'A substitution needs an ingredient id or text',
  });

export const substitutionEntrySchema = z.strictObject({
  id: slugSchema,
  options: z.array(substitutionOptionSchema).min(1),
});

export const substitutionListSchema = z.array(substitutionEntrySchema);

export type Substitution = z.output<typeof substitutionOptionSchema>;
