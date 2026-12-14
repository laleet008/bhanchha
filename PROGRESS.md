# Progress

Read PLAN.md first. Each feature is committed once lint, typecheck, tests and
build pass.

| #   | Feature                                  | Status      |
| --- | ---------------------------------------- | ----------- |
| 1   | Scaffold, tooling, layout, routing, i18n | done        |
| 2   | Data + integrity tests                   | done        |
| 3   | Search engine + API                      | in progress |
| 4   | Search page                              | todo        |
| 5   | Recipe page                              | todo        |
| 6   | Favourites                               | todo        |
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
