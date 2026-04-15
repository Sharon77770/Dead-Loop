# Directory Guide

## Gameplay Structure

- `app/`
  - Next.js runtime entry points kept in the existing project layout.
- `src/app/`
  - Main gameplay page used by the root app entry.
- `src/components/`
  - UI only. Screens and panels render state and dispatch store actions.
- `src/store/`
  - Central zustand game store.
- `src/content/`
  - Contributor-facing JSON content files for jobs, enemies, items, skills, and events.
- `src/lib/content/`
  - Content manifest generation support, schema validation, normalization, and typed loading.
- `src/data/`
  - Thin compatibility accessors that re-export validated content to the rest of the game.
- `src/lib/`
  - Shared gameplay helpers such as storage, random rolls, battle resolution, inventory actions, skill loadout rules, survival rules, event helpers, enemy scaling, and i18n.
- `src/types/`
  - Shared game domain types.
- `src/locales/`
  - Korean and English translation resources.
- `scripts/`
  - Small project utilities such as content manifest generation.

## Notes

- Gameplay logic is kept out of components.
- `localStorage` access is limited to `src/lib/storage.ts`.
- JSON content is validated in `src/lib/content/schemas.ts`.
- Cross-file content references are checked in `src/lib/content/normalize.ts`.
- The runtime still imports through `src/data/*.ts`, but those files are no longer authoring targets.
- Turn-based combat resolution is isolated in `src/lib/battle.ts`.
- Inventory item use and equipment toggling are isolated in `src/lib/inventory.ts`.
- Battle skill loadout normalization is isolated in `src/lib/loadout.ts`.
- Hunger costs, starvation damage, and hunger-based stat penalties are isolated in `src/lib/survival.ts`.
