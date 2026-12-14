import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement, ReactNode } from 'react';
import {
  createMemoryRouter,
  RouterProvider,
  type RouteObject,
} from 'react-router';

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity, staleTime: Infinity },
      mutations: { retry: false },
    },
  });
}

interface RouteRenderOptions {
  path?: string;
  initialEntries?: string[];
  extraRoutes?: RouteObject[];
  queryClient?: QueryClient;
}

/**
 * Renders an element inside a memory router at `path`, with a query client.
 * Returns the router so tests can assert on navigation and URL state.
 */
export function renderWithRouter(
  element: ReactElement,
  {
    path = '/',
    initialEntries = [path],
    extraRoutes = [],
    queryClient = createTestQueryClient(),
  }: RouteRenderOptions = {},
) {
  const routePath = path.split('?')[0] ?? '/';
  const router = createMemoryRouter(
    [
      { path: routePath.includes(':') ? routePath : '*', element },
      ...extraRoutes,
    ],
    { initialEntries },
  );
  const user = userEvent.setup();
  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { ...result, router, user, queryClient };
}

export function renderWithProviders(
  ui: ReactElement,
  options: Omit<RenderOptions, 'wrapper'> & { queryClient?: QueryClient } = {},
) {
  const queryClient = options.queryClient ?? createTestQueryClient();
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const user = userEvent.setup();
  return { ...render(ui, { ...options, wrapper: Wrapper }), user, queryClient };
}
