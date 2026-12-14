import {
  idListSchema,
  pantryParamsSchema,
  parseSearchParams,
  suggestParamsSchema,
} from '../../shared/api/searchParams';
import type {
  MetaResponse,
  PantryResponse,
  RecipeResponse,
  RecipesResponse,
  SearchResponse,
  SubstitutionOption,
  SuggestResponse,
} from '../../shared/api/responses';
import { getCatalogue, type Catalogue } from '../../shared/catalogue';
import { indexFor } from '../../shared/search/catalogueIndex';
import { paginate, search } from '../../shared/search/engine';
import { matchesFilters } from '../../shared/search/filters';
import { rankByPantry } from '../../shared/search/pantry';
import { similarRecipes } from '../../shared/search/similar';
import { suggest } from '../../shared/search/suggest';
import { toSummary } from '../../shared/types/recipe';
import { badRequest, notFound, zodIssues, type RouteHandler } from './http';

/** Fails with 400 when a list names ingredients the catalogue lacks. */
function assertKnownIngredients(
  catalogue: Catalogue,
  path: string,
  ids: readonly string[],
) {
  const unknown = ids.filter((id) => !catalogue.ingredientById.has(id));
  if (unknown.length > 0) {
    throw badRequest(
      unknown.map((id) => ({ path, message: `Unknown ingredient "${id}"` })),
    );
  }
}

export const API_ROUTES = [
  'search',
  'recipe',
  'recipes',
  'suggest',
  'meta',
  'pantry',
] as const;
export type ApiRoute = (typeof API_ROUTES)[number];

export function createHandlers(
  load: () => Catalogue = getCatalogue,
): Record<ApiRoute, RouteHandler> {
  return {
    search(url): SearchResponse {
      const catalogue = load();
      const { query, issues } = parseSearchParams(url.searchParams);
      if (issues.length > 0) throw badRequest(issues);
      assertKnownIngredients(catalogue, 'with', query.include);
      assertKnownIngredients(catalogue, 'without', query.exclude);
      return search(indexFor(catalogue), query);
    },

    recipe(url): RecipeResponse {
      const catalogue = load();
      const id = url.searchParams.get('id') ?? '';
      if (id === '') {
        throw badRequest([{ path: 'id', message: 'A recipe id is required' }]);
      }
      const recipe = catalogue.recipeById.get(id);
      if (!recipe) throw notFound(`No recipe with id "${id}"`);
      const substitutions: Record<string, SubstitutionOption[]> = {};
      for (const line of recipe.ingredients) {
        const options = catalogue.substitutions.get(line.id);
        if (!options) continue;
        substitutions[line.id] = options.map((option) => ({
          ...option,
          name: option.id
            ? catalogue.ingredientById.get(option.id)?.name
            : undefined,
        }));
      }
      return {
        recipe,
        similar: similarRecipes(recipe, catalogue.recipes).map(toSummary),
        substitutions,
      };
    },

    recipes(url): RecipesResponse {
      const catalogue = load();
      const parsed = idListSchema.safeParse(url.searchParams.get('ids') ?? '');
      if (!parsed.success) {
        throw badRequest(
          zodIssues(parsed.error.issues).map((issue) => ({
            ...issue,
            path: issue.path === '' ? 'ids' : `ids.${issue.path}`,
          })),
        );
      }
      const ids = [...new Set(parsed.data)];
      return {
        recipes: ids.flatMap((id) => catalogue.recipeById.get(id) ?? []),
        missing: ids.filter((id) => !catalogue.recipeById.has(id)),
      };
    },

    suggest(url): SuggestResponse {
      const catalogue = load();
      const parsed = suggestParamsSchema.safeParse({
        q: url.searchParams.get('q') ?? '',
      });
      if (!parsed.success) throw badRequest(zodIssues(parsed.error.issues));
      return {
        suggestions: suggest(
          indexFor(catalogue),
          catalogue.ingredients,
          parsed.data.q,
        ),
      };
    },

    meta(): MetaResponse {
      const catalogue = load();
      const usage = new Map<string, number>();
      const meta: MetaResponse = {
        recipeCount: catalogue.recipes.length,
        cuisines: {},
        festivals: {},
        regions: {},
        ingredients: [],
      };
      for (const recipe of catalogue.recipes) {
        meta.cuisines[recipe.cuisine] =
          (meta.cuisines[recipe.cuisine] ?? 0) + 1;
        meta.regions[recipe.region] = (meta.regions[recipe.region] ?? 0) + 1;
        for (const festival of recipe.festivals) {
          meta.festivals[festival] = (meta.festivals[festival] ?? 0) + 1;
        }
        for (const id of new Set(recipe.ingredients.map((line) => line.id))) {
          usage.set(id, (usage.get(id) ?? 0) + 1);
        }
      }
      meta.ingredients = catalogue.ingredients.map((ingredient) => ({
        id: ingredient.id,
        name: ingredient.name,
        aliases: ingredient.aliases,
        category: ingredient.category,
        staple: ingredient.staple,
        recipes: usage.get(ingredient.id) ?? 0,
      }));
      return meta;
    },

    pantry(url): PantryResponse {
      const catalogue = load();
      const params = url.searchParams;
      const parsed = pantryParamsSchema.safeParse({
        have: params.get('have') ?? '',
        maxMissing: params.get('maxMissing') ?? undefined,
        page: params.get('page') ?? undefined,
        size: params.get('size') ?? undefined,
      });
      if (!parsed.success) throw badRequest(zodIssues(parsed.error.issues));
      const filters = parseSearchParams(params);
      if (filters.issues.length > 0) throw badRequest(filters.issues);
      assertKnownIngredients(catalogue, 'have', parsed.data.have);
      const candidates = catalogue.recipes.filter((recipe) =>
        matchesFilters(recipe, filters.query),
      );
      const ranked = rankByPantry(candidates, parsed.data.have, {
        maxMissing: parsed.data.maxMissing,
      });
      const page = paginate(ranked, parsed.data.page, parsed.data.size);
      return {
        results: page.items,
        total: ranked.length,
        page: page.page,
        pageCount: page.pageCount,
        pageSize: parsed.data.size,
      };
    },
  };
}
