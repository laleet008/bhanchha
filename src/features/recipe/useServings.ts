import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 48;
export const SERVINGS_PARAM = 'serves';

/**
 * Servings to scale the recipe to, kept in the URL (`?serves=6`) so a
 * scaled recipe can be shared or printed. Invalid values fall back to the
 * recipe's own servings.
 */
export function useServings(base: number) {
  const [params, setParams] = useSearchParams();
  const raw = params.get(SERVINGS_PARAM);
  const parsed = raw !== null && /^\d+$/.test(raw) ? Number(raw) : NaN;
  const servings =
    parsed >= MIN_SERVINGS && parsed <= MAX_SERVINGS ? parsed : base;

  const setServings = useCallback(
    (next: number) => {
      const clamped = Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, next));
      setParams(
        (current) => {
          const updated = new URLSearchParams(current);
          if (clamped === base) updated.delete(SERVINGS_PARAM);
          else updated.set(SERVINGS_PARAM, String(clamped));
          return updated;
        },
        { replace: true },
      );
    },
    [base, setParams],
  );

  return [servings, setServings] as const;
}
