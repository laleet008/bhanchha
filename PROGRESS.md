# Progress

Read PLAN.md first. Each feature is committed once lint, typecheck, tests and
build pass.

| #   | Feature                                  | Status      |
| --- | ---------------------------------------- | ----------- |
| 1   | Scaffold, tooling, layout, routing, i18n | done        |
| 2   | Data + integrity tests                   | done        |
| 3   | Search engine + API                      | done        |
| 4   | Search page                              | done        |
| 5   | Recipe page                              | done        |
| 6   | Favourites                               | in progress |
| 7   | Pantry                                   | todo        |
| 8   | Cook mode                                | todo        |
| 9   | Planner + shopping list                  | todo        |
| 10  | Cuisine, festivals, compare              | todo        |
| 11  | My recipes                               | todo        |
| 12  | Settings page                            | todo        |
| 13  | PWA + meta + offline                     | todo        |
| 14  | E2E + coverage                           | todo        |
| 15  | CI, netlify.toml, README, count:loc      | todo        |

## Log

- **Feature 1 (scaffold):** Vite + React 19 + TS 6 strict, ESLint (type-checked,
  jsx-a11y strict, react-hooks 7), Prettier, Vitest + RTL. Design tokens with
  light/dark themes, UI primitives (Button, Icon, Field, Stepper, Dialog,
  Toast, Pagination, Tabs, Chip, Rating, Segmented, States, Skeleton),
  layout with skip link + focus management, lazy routes (home, settings,
  about, 404), i18n in en/ne/hi with a parity test, persisted settings store.
  Notes: main chunk is ~500 kB before splitting (address in feature 13).
- **Feature 2 (data):** 214-ingredient catalogue (en/ne/hi names, aliases,
  traits, allergens, nutrition per 100 g, piece weights, densities), 58
  substitution entries, 154 recipes (52 Nepali, 55 Indian across N/S/E/W +
  central + northeast, 47 world). Zod schemas; diet + allergen derivation;
  nutrition computed from ingredients (frying oil at 10% absorption). The
  integrity test asserts declared diet/allergen tags equal the derived ones; it
  caught real over-claims (hing contains wheat, egg dishes tagged vegetarian).
- **Feature 3 (search + API):** Pure search engine in `shared/search`, used by
  both the Netlify Functions and tests. Text handling: normalisation that keeps
  Devanagari vowel signs, Devanagari→Latin transliteration, a phonetic key
  (aloo / alu / आलु meet), plural folding, bounded Damerau–Levenshtein typos
  used only when nothing is spelled right. Weighted fields (name > aka >
  ingredients > cuisine/course/festival/diet words in en/ne/hi > tags >
  description), AND semantics, name bonuses, highlight ranges, "did you mean"
  respellings, disjunctive facet counts, 7 sorts, page clamping. Ingredient
  families (choosing "rice" also matches basmati). Similar recipes (Jaccard on
  non-staple ingredients + cuisine/course/region). Pantry ranking: coverage
  plus 0.1 per pantry item used (pure coverage favoured tiny recipes).
  API: `search`, `recipe` (+ similar, substitutions), `recipes?ids=`,
  `suggest`, `meta`, `pantry`; GET/HEAD only (405 otherwise), typed JSON
  errors with issue paths (400/404/500), cache headers. One URL-param parser
  serves both: API rejects on issues, UI drops bad values. A Vite plugin
  (`vite-plugins/apiDevServer.ts`) serves the same handlers in dev/preview.
  count:loc 8,443.
- **Feature 4 (search page):** `/search` with URL as the source of truth
  (`useSearchState`: lenient parse, invalid params and out-of-range pages
  repaired with `replace`; any non-page change resets to page 1). Typing is
  debounced 350 ms into the URL (history replace); Enter, suggestions and
  filters push. Accessible combobox (ARIA 1.2, aria-activedescendant) used for
  search suggestions (recipes/ingredients/cuisines/festivals, 150 ms debounce,
  TanStack abort signals cancel stale requests), recent searches (persisted,
  validated) and the multilingual ingredient picker. Filter panel with
  disjunctive facet counts in a sidebar (≥64rem) or dialog (mobile), active
  filter chips, sort, page size, numbered pagination that focuses results,
  highlighted matches, "did you mean", skeleton/empty/error/offline states.
  RecipeArt: 22 original SVG dish illustrations from each recipe's colour
  descriptor. Saved diets are applied to new searches via links (header,
  home quick search). Vocabulary labels (cuisines, 37 regions, courses,
  festivals, spice, allergens, sorts, ingredient categories) in en/ne/hi.
  Component tests run against the real API handlers through MSW. Coverage
  95% lines / 89% branches. count:loc 12,351. Main chunk now 548 kB (zod in
  the header path) — to split in feature 13.
- **Feature 5 (recipe page):** `/recipe/:id` with header (native name with
  `lang`, aliases, diet/course badges, festival links), facts, grouped
  ingredient list (tick off as you go), servings scaler kept in `?serves=`,
  metric/US switch saved in settings (spoons unchanged; g→oz/lb, ml→cups;
  cook-friendly rounding and ½ ¼ ⅓ fractions; locale numbers), substitution
  dialog (API now returns substitute names; ratio-scaled amounts, diet badges,
  swap and undo), method with timer badges and tips, nutrition per serving +
  allergens, similar recipes, print view (`no-print` utility; site chrome
  hidden), share (Web Share API, clipboard fallback with toast), schema.org
  Recipe JSON-LD, loading/404/error/offline states. "Total" relabelled
  "Prep + cook" because resting time is listed separately. count:loc 13,907.
