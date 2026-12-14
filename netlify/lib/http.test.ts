import { apiErrorBodySchema } from '../../shared/api/errors';
import {
  ApiFailure,
  badRequest,
  handle,
  json,
  notFound,
  zodIssues,
} from './http';

const get = (url: string, method = 'GET') =>
  new Request(`http://localhost${url}`, { method });

describe('handle', () => {
  it('serialises the handler result as cacheable JSON', async () => {
    const response = await handle((url) => ({ q: url.searchParams.get('q') }))(
      get('/api/x?q=momo'),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toMatch(/application\/json/);
    expect(response.headers.get('cache-control')).toMatch(/max-age/);
    expect(await response.json()).toEqual({ q: 'momo' });
  });

  it('rejects methods other than GET and HEAD with 405', async () => {
    const handler = vi.fn();
    const response = await handle(handler)(get('/api/x', 'POST'));
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('GET, HEAD');
    expect(handler).not.toHaveBeenCalled();
    const body = apiErrorBodySchema.parse(await response.json());
    expect(body.error.code).toBe('method_not_allowed');
  });

  it('accepts HEAD requests', async () => {
    const response = await handle(() => ({}))(get('/api/x', 'HEAD'));
    expect(response.status).toBe(200);
  });

  it('turns API failures into typed error bodies', async () => {
    const response = await handle(() => {
      throw badRequest([{ path: 'q', message: 'Too long' }]);
    })(get('/api/x'));
    expect(response.status).toBe(400);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({
      error: {
        code: 'bad_request',
        message: 'Invalid request parameters',
        issues: [{ path: 'q', message: 'Too long' }],
      },
    });
  });

  it('reports not found without issues', async () => {
    const response = await handle(() => {
      throw notFound('No recipe with id "x"');
    })(get('/api/x'));
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      error: { code: 'not_found', message: 'No recipe with id "x"' },
    });
  });

  it('hides unexpected errors behind a generic 500 and logs them', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const response = await handle(() => {
      throw new Error('secret database detail');
    })(get('/api/x'));
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(text).not.toContain('secret');
    expect(apiErrorBodySchema.parse(JSON.parse(text)).error.code).toBe(
      'internal',
    );
    expect(log).toHaveBeenCalled();
  });
});

describe('helpers', () => {
  it('builds JSON responses with a status', async () => {
    const response = json({ ok: true }, 201);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
  });

  it('flattens Zod issue paths', () => {
    expect(zodIssues([{ path: ['have', 0], message: 'Bad' }])).toEqual([
      { path: 'have.0', message: 'Bad' },
    ]);
  });

  it('keeps the error code on failures', () => {
    const failure = new ApiFailure('internal', 'x');
    expect(failure).toBeInstanceOf(Error);
    expect(failure.code).toBe('internal');
    expect(failure.issues).toBeUndefined();
  });
});
