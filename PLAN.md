# Bhanchha: Plan

Bhanchha (भान्छा, "kitchen" in Nepali) is a recipe finder focused on Nepali and
Indian cuisines, with a selection of other world cuisines.

## Versions (latest stable that are mutually compatible, checked 2026-12-14)

| Package            | Version | Why not newer                                  |
| ------------------ | ------- | ---------------------------------------------- |
| typescript         | 6.0.x   | typescript-eslint 8.75 peer range is `<6.1.0`  |
| eslint, @eslint/js | 9.39.x  | eslint-plugin-jsx-a11y 6.10 peer range is `^9` |
| react-router       | 7.18.x  | v8 needs Node >= 22.22; pinned Node is 22.16   |
| everything else    | latest  |                                                |

## Architecture

```
data/                     JSON only (not counted): ingredients catalogue, recipes
shared/                   Pure TypeScript used by both the app and the functions
  schema/                 Zod schemas for recipes, queries, API responses
  text/                   Normalisation, Devanagari transliteration, fuzzy matching
  ingredients/            Alias resolution (potato / aloo / आलु), diet + allergen derivation
  search/                 Index, query engine, filters, sort, pagination, highlight, suggest
  units/                  Quantity scaling, unit conversion, formatting
  catalogue.ts            Loads + validates the JSON data once
netlify/functions/        search, recipe, suggest, meta, similar endpoints (Web Request/Response)
src/
  app/                    Router, providers, layout, error boundary, route meta
  components/             Accessible UI primitives (Button, Dialog, Combobox, Pagination...)
  features/<name>/        Feature folders: components, hooks, stores, CSS modules
  pages/                  Lazy-loaded route components
  lib/                    API client, Dexie database, query keys, utilities
  i18n/                   i18next setup + en/ne/hi JSON resources
  styles/                 Design tokens, global CSS
tests/e2e/                Playwright specs (search, filters, URL restore, pagination,
                          favourites, planner, a11y with axe)
```

### Key decisions

- **One search engine, two callers.** `shared/search` is pure and synchronous.
  Netlify Functions wrap it with input validation and typed errors. In dev and
  preview a small Vite plugin mounts the same handlers, so `npm run dev` needs
  no Netlify CLI.
- **URL is the source of truth for search state.** `useSearchParamsState`
  parses the query string with Zod (invalid values fall back to defaults and
  are dropped from the URL), serialises back, and resets `page` whenever a
  filter, query, sort or page size changes.
- **Stale requests.** TanStack Query passes an `AbortSignal` to the API client;
  changing the query cancels the in-flight request.
- **Local-first user data.** Favourites, collections, notes, ratings, the meal
  plan, the shopping list, pantry and "my recipes" live in IndexedDB via Dexie.
  Favourites store a snapshot of the recipe so they work offline.
- **Settings** (theme, units, diet preferences, language) live in a persisted
  Zustand store. Transient UI state (compare tray, timers) uses Zustand too.
- **Diet/allergen integrity.** Each catalogue ingredient declares what it is
  (meat, fish, egg, dairy, honey, root vegetable, onion/garlic, gluten, nuts...).
  Diet and allergen tags are derived from that, and a test asserts every
  recipe's declared tags match the derivation.
- **Illustrations** are generated SVG compositions (vessel + food shapes +
  garnish) chosen per recipe from an `art` descriptor: original, tiny, themeable.
- **Styling:** CSS Modules with design tokens (CSS custom properties) for
  colour, spacing, type, radius, shadow, motion; light and dark themes.

## Features (build order)

1. Scaffold: tooling, tokens, layout, routing, i18n, 404, about, settings store
2. Data: ingredient catalogue, Zod schema, 150+ recipes, integrity tests
3. Search engine + API functions + dev middleware
4. Search page: debounced autocomplete, filters, URL state, sort, pagination
5. Recipe page: scaler, unit conversion, substitutions, similar, print, share
6. Favourites: Dexie, collections, notes, ratings, export/import, offline
7. Pantry: "cook with what I have"
8. Cook mode: steps, multiple timers, wake lock
9. Meal planner (drag and drop + keyboard) and shopping list
10. Cuisine pages, festival guide, compare
11. My recipes: create/edit with validation and autosave
12. Settings page: theme, units, diet preferences, language
13. PWA, per-page meta, offline states
14. Playwright e2e + axe; coverage >= 85%
15. CI, netlify.toml, README, `count:loc`

## Definition of done

All scripts pass from a clean `npm ci`; `count:loc` >= 25,000.
