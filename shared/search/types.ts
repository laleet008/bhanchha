import type {
  Course,
  Cuisine,
  Diet,
  Difficulty,
  Festival,
  PageSize,
  Sort,
  SpiceLevel,
} from '../domain';
import type { RecipeSummary } from '../types/recipe';

export interface SearchFilters {
  cuisines: Cuisine[];
  regions: string[];
  diets: Diet[];
  courses: Course[];
  festivals: Festival[];
  difficulties: Difficulty[];
  include: string[];
  exclude: string[];
  maxTime?: number | undefined;
  maxSpice?: SpiceLevel | undefined;
}

export interface SearchQuery extends SearchFilters {
  q: string;
  sort: Sort;
  page: number;
  pageSize: PageSize;
}

/** [start, end) character offsets into a string. */
export type Range = readonly [number, number];

export interface Highlights {
  en: Range[];
  native: Range[];
}

export interface SearchHit extends RecipeSummary {
  score: number;
  highlights: Highlights;
}

export type FacetCounts<K extends string> = Partial<Record<K, number>>;

export interface SearchFacets {
  cuisines: FacetCounts<Cuisine>;
  diets: FacetCounts<Diet>;
  courses: FacetCounts<Course>;
  difficulties: FacetCounts<Difficulty>;
  festivals: FacetCounts<Festival>;
}

export interface SearchResponse {
  results: SearchHit[];
  total: number;
  page: number;
  pageSize: PageSize;
  pageCount: number;
  facets: SearchFacets;
  /** Alternative spellings when a query found nothing. */
  didYouMean: string[];
}
