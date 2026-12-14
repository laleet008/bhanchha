import type {
  MetaResponse,
  PantryResponse,
  RecipeResponse,
  RecipesResponse,
  SearchResponse,
  SuggestResponse,
} from '../../shared/api/responses';
import { apiErrorBodySchema } from '../../shared/api/errors';
import { getCatalogue } from '../../shared/catalogue';
import { pantryScore } from '../../shared/search/pantry';
import { API_ROUTES, createHandlers, type ApiRoute } from './handlers';
import { handle } from './http';

const handlers = createHandlers();

interface Responses {
  search: SearchResponse;
  recipe: RecipeResponse;
  recipes: RecipesResponse;
  suggest: SuggestResponse;
  meta: MetaResponse;
  pantry: PantryResponse;
}

async function call<R extends ApiRoute>(route: R, search = '') {
  const response = await handle(handlers[route])(
    new Request(`http://localhost/api/${route}${search}`),
  );
  return {
    status: response.status,
    body: (await response.json()) as Responses[R],
  };
}

async function expectError(
  route: ApiRoute,
  search: string,
  status: number,
  paths: string[] = [],
) {
  const { status: actual, body } = await call(route, search);
  expect(actual).toBe(status);
  const error = apiErrorBodySchema.parse(body).error;
  expect((error.issues ?? []).map((issue) => issue.path)).toEqual(paths);
}

describe('API routes', () => {
  it('has a handler for every route', () => {
    expect(Object.keys(handlers).sort()).toEqual([...API_ROUTES].sort());
  });
});

describe('/api/search', () => {
  it('searches, filters and paginates', async () => {
    const { status, body } = await call(
      'search',
      '?q=momo&cuisine=nepali&size=24',
    );
    expect(status).toBe(200);
    expect(body.pageSize).toBe(24);
    expect(body.results.length).toBeGreaterThan(0);
    expect(body.results.every((hit) => hit.cuisine === 'nepali')).toBe(true);
    expect(body.facets.cuisines.nepali).toBe(body.total);
  });

  it('rejects invalid parameters with typed issues', async () => {
    await expectError('search', '?cuisine=martian&page=0', 400, [
      'cuisine',
      'page',
    ]);
  });

  it('rejects unknown ingredients', async () => {
    await expectError('search', '?with=unobtainium', 400, ['with']);
    await expectError('search', '?without=unobtainium', 400, ['without']);
  });
});

describe('/api/recipe', () => {
  it('returns a recipe with similar recipes and its substitutions', async () => {
    const { status, body } = await call('recipe', '?id=dal-bhat-tarkari');
    expect(status).toBe(200);
    expect(body.recipe.id).toBe('dal-bhat-tarkari');
    expect(body.similar).toHaveLength(4);
    expect(body.similar[0]).not.toHaveProperty('steps');
    const used = new Set(body.recipe.ingredients.map((line) => line.id));
    for (const [id, options] of Object.entries(body.substitutions)) {
      expect(used.has(id)).toBe(true);
      for (const option of options) {
        if (option.id) expect(option.name?.en).toBeTruthy();
      }
    }
    expect(body.substitutions.ghee?.[0]?.name?.en).toBe('Butter');
  });

  it('returns 404 for an unknown recipe and 400 without an id', async () => {
    await expectError('recipe', '?id=unicorn-stew', 404);
    await expectError('recipe', '', 400, ['id']);
  });
});

describe('/api/recipes', () => {
  it('returns recipes by id and lists the missing ones', async () => {
    const { body } = await call('recipes', '?ids=yomari,unicorn-stew,yomari');
    expect(body.recipes.map((recipe) => recipe.id)).toEqual(['yomari']);
    expect(body.missing).toEqual(['unicorn-stew']);
  });

  it('validates the id list', async () => {
    await expectError('recipes', '', 400, ['ids']);
    await expectError('recipes', '?ids=Bad%20Id', 400, ['ids.0']);
  });
});

describe('/api/suggest', () => {
  it('returns suggestions', async () => {
    const { body } = await call('suggest', '?q=kwa');
    expect(body.suggestions[0]).toMatchObject({ type: 'recipe', id: 'kwati' });
  });

  it('requires a query', async () => {
    await expectError('suggest', '?q=', 400, ['q']);
  });
});

describe('/api/meta', () => {
  it('summarises the catalogue', async () => {
    const catalogue = getCatalogue();
    const { body } = await call('meta');
    expect(body.recipeCount).toBe(catalogue.recipes.length);
    expect(
      Object.values(body.cuisines).reduce((sum, count) => sum + count, 0),
    ).toBe(catalogue.recipes.length);
    expect(body.ingredients).toHaveLength(catalogue.ingredients.length);
    const potato = body.ingredients.find((i) => i.id === 'potato');
    expect(potato?.recipes).toBeGreaterThan(5);
    expect(potato?.aliases).toContain('aloo');
    expect(body.festivals.dashain).toBeGreaterThan(0);
  });
});

describe('/api/pantry', () => {
  it('ranks recipes by what is on hand', async () => {
    const { body } = await call(
      'pantry',
      '?have=potato,bamboo-shoot,black-eyed-peas&size=24',
    );
    expect(body.pageSize).toBe(24);
    expect(body.results[0]?.recipe.id).toBe('aloo-tama');
    const scores = body.results.map(pantryScore);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  it('applies search filters and the missing limit', async () => {
    const { body } = await call(
      'pantry',
      '?have=potato&cuisine=indian&maxMissing=2',
    );
    for (const match of body.results) {
      expect(match.recipe.cuisine).toBe('indian');
      expect(match.missing.length).toBeLessThanOrEqual(2);
    }
  });

  it('validates its parameters', async () => {
    await expectError('pantry', '', 400, ['have']);
    await expectError('pantry', '?have=unobtainium', 400, ['have']);
    await expectError('pantry', '?have=rice&diet=keto', 400, ['diet']);
  });
});
