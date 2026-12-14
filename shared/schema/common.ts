import { z } from 'zod';

/** Lower-case kebab-case identifier used for recipes and ingredients. */
export const slugSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Use lower-case words joined by hyphens',
  );

export const nonEmptyText = z.string().trim().min(1);
