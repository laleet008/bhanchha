import { z } from 'zod';
import {
  COURSES,
  CUISINES,
  DEFAULT_PAGE_SIZE,
  DIETS,
  DIFFICULTIES,
  FESTIVALS,
  isOneOf,
  PAGE_SIZES,
  REGIONS,
  SORTS,
  SPICE_LEVELS,
  type PageSize,
  type SpiceLevel,
} from '../domain';
import type { SearchFilters, SearchQuery } from '../search/types';

/** URL parameter names. Short, readable and stable: they end up in links. */
export const PARAM = {
  q: 'q',
  cuisines: 'cuisine',
  regions: 'region',
  diets: 'diet',
  courses: 'course',
  festivals: 'festival',
  difficulties: 'difficulty',
  include: 'with',
  exclude: 'without',
  maxTime: 'time',
  maxSpice: 'spice',
  sort: 'sort',
  page: 'page',
  pageSize: 'size',
} as const satisfies Record<keyof SearchQuery, string>;

export const MAX_QUERY_LENGTH = 100;
export const MAX_LIST_LENGTH = 20;
export const MAX_TIME = 24 * 60;

const ingredientId = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

/** Item schemas for list parameters, which are comma separated. */
const LIST_ITEMS = {
  cuisines: z.enum(CUISINES),
  regions: z.string().refine((value) => isOneOf(REGIONS, value)),
  diets: z.enum(DIETS),
  courses: z.enum(COURSES),
  festivals: z.enum(FESTIVALS),
  difficulties: z.enum(DIFFICULTIES),
  include: ingredientId,
  exclude: ingredientId,
} satisfies Partial<Record<keyof SearchFilters, z.ZodType>>;

type ListKey = keyof typeof LIST_ITEMS;
const LIST_KEYS = Object.keys(LIST_ITEMS) as ListKey[];

export const DEFAULT_QUERY: SearchQuery = {
  q: '',
  cuisines: [],
  regions: [],
  diets: [],
  courses: [],
  festivals: [],
  difficulties: [],
  include: [],
  exclude: [],
  maxTime: undefined,
  maxSpice: undefined,
  sort: 'relevance',
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
};

export interface ParamIssue {
  path: string;
  message: string;
}

export interface ParsedQuery {
  query: SearchQuery;
  /** Values that were invalid and were dropped or replaced by defaults. */
  issues: ParamIssue[];
}

function splitList(raw: string | null): string[] {
  if (raw === null) return [];
  return raw
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value !== '');
}

function parseInteger(raw: string): number | undefined {
  return /^\d+$/.test(raw) ? Number(raw) : undefined;
}

/**
 * Reads a search query from URL parameters. Never throws: invalid values
 * are dropped and reported in `issues`, so the API can reject them with a
 * 400 while the UI simply ignores them.
 */
export function parseSearchParams(params: URLSearchParams): ParsedQuery {
  const issues: ParamIssue[] = [];
  const query: SearchQuery = {
    ...DEFAULT_QUERY,
    ...Object.fromEntries(LIST_KEYS.map((key) => [key, []])),
  };
  const report = (path: string, message: string) => {
    issues.push({ path, message });
  };

  const q = params.get(PARAM.q) ?? '';
  if (q.length > MAX_QUERY_LENGTH) {
    report(PARAM.q, `Must be at most ${MAX_QUERY_LENGTH} characters`);
  }
  query.q = q.slice(0, MAX_QUERY_LENGTH).trim();

  for (const key of LIST_KEYS) {
    const name = PARAM[key];
    const values = splitList(params.get(name));
    if (values.length > MAX_LIST_LENGTH) {
      report(name, `At most ${MAX_LIST_LENGTH} values are allowed`);
    }
    const valid: string[] = [];
    for (const value of values.slice(0, MAX_LIST_LENGTH)) {
      if (!LIST_ITEMS[key].safeParse(value).success) {
        report(name, `Unknown value "${value}"`);
      } else if (!valid.includes(value)) {
        valid.push(value);
      }
    }
    // Each value was validated against this key's enum just above.
    (query as unknown as Record<ListKey, string[]>)[key] = valid;
  }

  const overlap = query.include.filter((id) => query.exclude.includes(id));
  if (overlap.length > 0) {
    report(PARAM.exclude, `Cannot both include and exclude "${overlap[0]}"`);
    query.exclude = query.exclude.filter((id) => !overlap.includes(id));
  }

  const time = params.get(PARAM.maxTime);
  if (time !== null) {
    const minutes = parseInteger(time);
    if (minutes === undefined || minutes < 1 || minutes > MAX_TIME) {
      report(PARAM.maxTime, `Must be a whole number of minutes, 1–${MAX_TIME}`);
    } else {
      query.maxTime = minutes;
    }
  }

  const spice = params.get(PARAM.maxSpice);
  if (spice !== null) {
    const level = parseInteger(spice);
    if (SPICE_LEVELS.includes(level as SpiceLevel)) {
      query.maxSpice = level as SpiceLevel;
    } else {
      report(PARAM.maxSpice, 'Must be a spice level from 0 to 4');
    }
  }

  const sort = params.get(PARAM.sort);
  if (sort !== null) {
    const parsed = z.enum(SORTS).safeParse(sort);
    if (parsed.success) query.sort = parsed.data;
    else report(PARAM.sort, `Unknown sort "${sort}"`);
  }

  const page = params.get(PARAM.page);
  if (page !== null) {
    const number = parseInteger(page);
    if (number === undefined || number < 1) {
      report(PARAM.page, 'Must be a positive whole number');
    } else {
      query.page = number;
    }
  }

  const size = params.get(PARAM.pageSize);
  if (size !== null) {
    const number = parseInteger(size);
    if (PAGE_SIZES.includes(number as PageSize)) {
      query.pageSize = number as PageSize;
    } else {
      report(PARAM.pageSize, `Must be one of ${PAGE_SIZES.join(', ')}`);
    }
  }

  return { query, issues };
}

/**
 * Writes a query as URL parameters, leaving out defaults so that links stay
 * short and equal queries give equal URLs.
 */
export function toSearchParams(query: Partial<SearchQuery>): URLSearchParams {
  const params = new URLSearchParams();
  const q = query.q?.trim();
  if (q) params.set(PARAM.q, q);
  for (const key of LIST_KEYS) {
    const values = query[key];
    if (values && values.length > 0) params.set(PARAM[key], values.join(','));
  }
  if (query.maxTime !== undefined) {
    params.set(PARAM.maxTime, String(query.maxTime));
  }
  if (query.maxSpice !== undefined) {
    params.set(PARAM.maxSpice, String(query.maxSpice));
  }
  if (query.sort && query.sort !== DEFAULT_QUERY.sort) {
    params.set(PARAM.sort, query.sort);
  }
  if (query.pageSize && query.pageSize !== DEFAULT_QUERY.pageSize) {
    params.set(PARAM.pageSize, String(query.pageSize));
  }
  if (query.page && query.page > 1) params.set(PARAM.page, String(query.page));
  return params;
}

/** Ids passed as `?ids=a,b,c`, for fetching several recipes at once. */
export const idListSchema = z
  .string()
  .transform(splitList)
  .pipe(z.array(ingredientId).min(1).max(48));

/** Pantry query: `?have=rice,potato&maxMissing=2` plus search filters. */
export const pantryParamsSchema = z.object({
  have: z
    .string()
    .transform(splitList)
    .pipe(z.array(ingredientId).min(1).max(60)),
  maxMissing: z.coerce.number().int().min(0).max(20).optional(),
  page: z.coerce.number().int().min(1).default(1),
  size: z.coerce
    .number()
    .refine((value) => PAGE_SIZES.includes(value as PageSize), {
      error: `Must be one of ${PAGE_SIZES.join(', ')}`,
    })
    .transform((value) => value as PageSize)
    .default(DEFAULT_PAGE_SIZE),
});

export const suggestParamsSchema = z.object({
  q: z.string().trim().min(1).max(MAX_QUERY_LENGTH),
});
