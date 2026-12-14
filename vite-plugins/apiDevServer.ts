import type { IncomingMessage, ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';
import { runnerImport, type Connect, type Plugin } from 'vite';
import type * as HandlersModule from '../netlify/lib/handlers.ts';
import type * as HttpModule from '../netlify/lib/http.ts';

const PREFIX = '/api/';
const HANDLERS = fileURLToPath(
  new URL('../netlify/lib/handlers.ts', import.meta.url),
);
const HTTP = fileURLToPath(new URL('../netlify/lib/http.ts', import.meta.url));

interface Api {
  handlers: Partial<Record<string, HttpModule.RouteHandler>>;
  handle: typeof HttpModule.handle;
}

type Loader = <T>(path: string) => Promise<T>;

async function loadApi(load: Loader): Promise<Api> {
  const [handlersModule, httpModule] = await Promise.all([
    load<typeof HandlersModule>(HANDLERS),
    load<typeof HttpModule>(HTTP),
  ]);
  return {
    handlers: handlersModule.createHandlers(),
    handle: httpModule.handle,
  };
}

function sendNotFound(res: ServerResponse, name: string) {
  res.statusCode = 404;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(
    JSON.stringify({
      error: { code: 'not_found', message: `No API route "${name}"` },
    }),
  );
}

function createMiddleware(
  getApi: () => Promise<Api>,
): Connect.NextHandleFunction {
  return (req: IncomingMessage, res: ServerResponse, next) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (!url.pathname.startsWith(PREFIX)) {
      next();
      return;
    }
    const name = url.pathname.slice(PREFIX.length).replace(/\/$/, '');
    const method = req.method ?? 'GET';
    void getApi()
      .then(async ({ handlers, handle }) => {
        const handler = handlers[name];
        if (!handler) {
          sendNotFound(res, name);
          return;
        }
        const response = await handle(handler)(new Request(url, { method }));
        res.statusCode = response.status;
        response.headers.forEach((value, key) => {
          res.setHeader(key, value);
        });
        res.end(method === 'HEAD' ? undefined : await response.text());
      })
      .catch(next);
  };
}

/**
 * Serves the Netlify Functions' handlers under /api in `vite dev` and
 * `vite preview`, so the app runs without the Netlify CLI. The handlers are
 * loaded through Vite, so edits to recipe data show up on the next request
 * in dev. Production uses the `/api/*` redirect in netlify.toml instead.
 */
export function apiDevServer(): Plugin {
  return {
    name: 'bhanchha-api',
    configureServer(server) {
      const load: Loader = (path) => server.ssrLoadModule(path) as never;
      server.middlewares.use(createMiddleware(() => loadApi(load)));
    },
    configurePreviewServer(server) {
      let api: Promise<Api> | undefined;
      const load: Loader = async (path) =>
        (await runnerImport(path, { configFile: false })).module as never;
      server.middlewares.use(createMiddleware(() => (api ??= loadApi(load))));
    },
  };
}
