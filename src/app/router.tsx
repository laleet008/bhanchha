import { createBrowserRouter, type RouteObject } from 'react-router';
import { Layout } from './Layout';
import { LoadingState } from '@/components/States/States';
import { RouteError } from './RouteError';

interface PageModule {
  default: React.ComponentType;
}

/** Lazy route helper: each page is its own chunk. */
const page = (load: () => Promise<PageModule>) => async () => {
  const module = await load();
  return { Component: module.default };
};

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    // Shown while the first page's code loads, before the layout exists.
    hydrateFallbackElement: <LoadingState />,
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, lazy: page(() => import('@/pages/HomePage')) },
          { path: 'search', lazy: page(() => import('@/pages/SearchPage')) },
          {
            path: 'recipe/:id',
            lazy: page(() => import('@/pages/RecipePage')),
          },
          {
            path: 'settings',
            lazy: page(() => import('@/pages/SettingsPage')),
          },
          { path: 'about', lazy: page(() => import('@/pages/AboutPage')) },
          { path: '*', lazy: page(() => import('@/pages/NotFoundPage')) },
        ],
      },
    ],
  },
];

export function createRouter() {
  return createBrowserRouter(routes);
}
