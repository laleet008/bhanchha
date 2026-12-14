import { http } from 'msw';
import { setupServer } from 'msw/node';
import { API_ROUTES, createHandlers } from '../../netlify/lib/handlers';
import { handle } from '../../netlify/lib/http';

const handlers = createHandlers();

/**
 * MSW serves the real API handlers over the real catalogue, so component
 * tests exercise the same search behaviour as production. Individual tests
 * override routes with `server.use(...)` to simulate failures.
 */
export const apiHandlers = API_ROUTES.map((route) =>
  http.all(`*/api/${route}`, ({ request }) => handle(handlers[route])(request)),
);

export const server = setupServer(...apiHandlers);
