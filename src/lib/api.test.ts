import { http, HttpResponse } from 'msw';
import { DEFAULT_QUERY } from '@shared/api/searchParams';
import { server } from '@/test/server';
import { api, getJson } from './api';
import { ApiError, isAbortError, isNotFound } from './apiError';

describe('api client', () => {
  it('searches with the query encoded in the URL', async () => {
    const response = await api.search({ ...DEFAULT_QUERY, q: 'momo' });
    expect(response.total).toBeGreaterThan(0);
    expect(response.results[0]?.name.en).toMatch(/momo/i);
  });

  it('fetches a recipe, several recipes, suggestions and metadata', async () => {
    expect((await api.recipe('yomari')).recipe.id).toBe('yomari');
    const many = await api.recipes(['yomari', 'gone']);
    expect(many.missing).toEqual(['gone']);
    expect((await api.suggest('kwa')).suggestions.length).toBeGreaterThan(0);
    expect((await api.meta()).recipeCount).toBeGreaterThan(150);
  });

  it('sends pantry ingredients, filters and paging', async () => {
    const response = await api.pantry(['potato', 'bamboo-shoot'], {
      filters: { cuisines: ['nepali'] },
      maxMissing: 6,
      page: 1,
      pageSize: 24,
    });
    expect(response.pageSize).toBe(24);
    for (const match of response.results) {
      expect(match.recipe.cuisine).toBe('nepali');
      expect(match.missing.length).toBeLessThanOrEqual(6);
    }
  });

  it('turns typed error bodies into ApiErrors with issues', async () => {
    const error = await api
      .recipe('no-such-dish')
      .catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, code: 'not_found' });
    expect(isNotFound(error)).toBe(true);

    const bad = await getJson('search', new URLSearchParams('cuisine=x')).catch(
      (caught: unknown) => caught,
    );
    expect(bad).toMatchObject({ status: 400, code: 'bad_request' });
    expect((bad as ApiError).details).toEqual([
      { path: 'cuisine', message: 'Unknown value "x"' },
    ]);
  });

  it('reports network failures', async () => {
    server.use(http.get('*/api/meta', () => HttpResponse.error()));
    await expect(api.meta()).rejects.toMatchObject({
      status: 0,
      code: 'network',
    });
  });

  it('reports unreadable and untyped error responses', async () => {
    server.use(
      http.get('*/api/meta', () => new HttpResponse('<html>', { status: 200 })),
    );
    await expect(api.meta()).rejects.toMatchObject({ code: 'bad_response' });
    server.use(
      http.get('*/api/meta', () =>
        HttpResponse.json({ oops: true }, { status: 502 }),
      ),
    );
    await expect(api.meta()).rejects.toMatchObject({
      status: 502,
      code: 'internal',
    });
    server.use(
      http.get('*/api/meta', () => HttpResponse.json({}, { status: 418 })),
    );
    await expect(api.meta()).rejects.toMatchObject({ code: 'bad_response' });
  });

  it('rethrows aborts untouched', async () => {
    const controller = new AbortController();
    controller.abort();
    const error = await api
      .meta(controller.signal)
      .catch((caught: unknown) => caught);
    expect(isAbortError(error)).toBe(true);
  });
});
