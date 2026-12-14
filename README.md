# Bhanchha · भान्छा

A recipe finder for Nepali and Indian home cooking, with dishes from the rest of the world
too. Search in English, Nepali or Hindi, by dish name or by what is already in your
kitchen.

> **Status: work in progress.** Search and recipe pages are built and tested. Favourites,
> pantry, cook mode, the meal planner, festival pages, PWA support and end-to-end tests are
> still to come. [PROGRESS.md](PROGRESS.md) tracks each feature and [PLAN.md](PLAN.md)
> holds the full plan.

## What works today

- **Search** that is debounced, typo-tolerant and multilingual. "aloo", "alu" and "आलु"
  all find potato dishes, and "momos" or "dak bhat" still match. Matches are highlighted.
  The search box has keyboard autocomplete, recent searches and "did you mean"
  suggestions, and cancels stale requests.
- **Filters** to include or exclude ingredients and to pick cuisine, region, diet
  (vegetarian, vegan, Jain, gluten-free, dairy-free, nut-free), course, time, difficulty,
  spice and festival. Facet counts show how many recipes each choice leaves.
- **URL state:** every filter, sort and page lives in the URL, so back/forward and shared
  links restore the same view. Invalid parameters are repaired rather than crashing the
  page.
- **Pagination** with numbered pages and a page-size choice. Changing a filter resets to
  page 1.
- **Recipe page:**
  - a servings scaler kept in the URL, and a metric/US unit switch;
  - ingredient substitutions with diet hints, and a checklist to tick off as you cook;
  - estimated nutrition, allergens and similar recipes;
  - a print layout, a share button and schema.org structured data.
- **Interface** in English, Nepali or Hindi, with light and dark themes.
- **Data:** 154 recipes, all written for this project: 52 Nepali, 55 Indian (north, south,
  east, west and more) and 47 from elsewhere. Every dish has an original SVG
  illustration.

## Getting started

Requires Node 22 (see `.nvmrc`).

```sh
npm ci
npm run dev        # http://localhost:5173, with the API served by a Vite plugin
```

| Script                  | Purpose                                |
| ----------------------- | -------------------------------------- |
| `npm run dev`           | Dev server with the `/api` routes      |
| `npm run build`         | Type-check and build to `dist/`        |
| `npm run preview`       | Serve the build, API included          |
| `npm test`              | Unit and component tests (Vitest)      |
| `npm run test:coverage` | Tests with a coverage report           |
| `npm run test:e2e`      | Playwright tests (being written)       |
| `npm run lint`          | ESLint, zero warnings allowed          |
| `npm run typecheck`     | TypeScript project build, no emit      |
| `npm run count:loc`     | Count hand-written source lines (cloc) |

## Deployment

Live at **https://bhanchha.vercel.app**.

On Vercel the build runs `npm run build && node scripts/vercel-output.mjs` (see
`vercel.json`). The script writes Vercel's Build Output API layout: `dist/` becomes the static
site, and each API route in `netlify/functions/` is bundled into one self-contained Edge
function at the same `/api/<route>` path. Other paths fall back to `index.html` for
client-side routing.

```sh
npx vercel deploy --prod
```

## Architecture

```
data/            recipes, ingredient catalogue and substitutions (JSON)
shared/          code used by both the browser and the API
  schema/        Zod schemas for recipes and ingredients
  text/          normalisation, Devanagari→Latin transliteration, phonetic keys, typo distance
  search/        search engine: index, matching, filters, facets, sorting, similar, pantry
  ingredients/   ingredient families (choosing "rice" also matches basmati)
  units/         metric/US conversion and cook-friendly rounding
  api/           URL parameter parsing and response types shared by client and server
netlify/
  functions/     one function per API route
  lib/           request handling, typed errors, route handlers
vite-plugins/    serves the same handlers at /api in dev and preview
src/
  app/           router (lazy routes), layout, header
  pages/         one component per route
  features/      search, recipe, ingredients, settings
  components/    accessible UI primitives (Combobox, Dialog, Chip, Segmented, ...)
  lib/           API client, TanStack Query options, formatting
  i18n/          i18next setup and en/ne/hi locale files
  styles/        design tokens (light and dark themes) and global CSS
```

### Key decisions

- **One search engine, two callers.** `shared/search` is pure TypeScript with no I/O. The
  Netlify Functions call it in production, the Vite plugin calls it in development, and
  unit tests call it directly. Component tests use MSW, which forwards requests to the real
  handlers, so the UI is tested against real search results rather than mocks.
- **The URL is the source of truth for search.** A single parser (`shared/api/searchParams.ts`)
  reads query strings for both sides. The API rejects bad input with a 400 and a list of
  issues. The UI drops bad values and repairs the URL with a history replace.
- **Multilingual matching.** Text is normalised while keeping Devanagari vowel signs, then
  transliterated and reduced to a phonetic key, so Latin and Devanagari spellings meet.
  Typo matching (bounded Damerau–Levenshtein) only applies when no word in the query is
  spelled correctly, which keeps results precise.
- **Tags are derived, then checked.** Diet and allergen tags are computed from the
  ingredient catalogue. An integrity test fails if a recipe's declared tags contradict its
  ingredients; it has already caught hing (often cut with wheat) and egg dishes tagged
  vegetarian.
- **Server state vs client state.** TanStack Query holds server data, with abort signals
  so stale requests are cancelled. Zustand holds persisted settings (theme, units, diets,
  language).
- **Styling.** CSS Modules on top of design tokens in `src/styles/tokens.css`. Every
  colour is a token with a light and a dark value. Print always uses the light theme.
- **Accessibility.** Targets WCAG 2.2 AA: a skip link, focus management on route changes,
  ARIA 1.2 combobox and dialog patterns, `eslint-plugin-jsx-a11y` in strict mode, and
  keyboard operation throughout.

## API

All routes are GET (or HEAD) under `/api`. Errors come back as
`{ "error": { "code", "message", "issues"? } }` with status 400, 404, 405 or 500.

| Route                  | Returns                                                   |
| ---------------------- | --------------------------------------------------------- |
| `/api/search?q=&...`   | Ranked results with highlights, facets and "did you mean" |
| `/api/recipe?id=`      | One recipe, with similar recipes and substitutions        |
| `/api/recipes?ids=a,b` | Several recipes by id                                     |
| `/api/suggest?q=`      | Autocomplete: recipes, ingredients, cuisines, festivals   |
| `/api/meta`            | Cuisines, regions, festivals and the ingredient catalogue |
| `/api/pantry?have=a,b` | Recipes ranked by how much of them your pantry covers     |

## Tech stack

React 19, TypeScript (strict), Vite, React Router, TanStack Query, Zustand, Zod, Dexie,
i18next, CSS Modules, Netlify Functions, Vitest, React Testing Library, MSW, Playwright,
ESLint and Prettier.

## Content note

Recipe text and illustrations are original. Nutrition figures are estimates calculated
from typical ingredient values. Some native-script names would benefit from review by
native speakers.
