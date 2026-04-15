# Getting Started

## Current Scope

The current playable loop is:

- `title`
- `idle`
- `inventory`
- `skills`
- `move`
- `event`
- `battle`
- `gameover`

## Main Entry

- Runtime entry: `app/page.tsx`
- Gameplay page implementation: `src/app/page.tsx`

## Core Files

- State: `src/store/useGameStore.ts`
- Content source: `src/content/**/*.json`
- Typed content loading: `src/lib/content/*.ts`
- Compatibility accessors: `src/data/*.ts`
- Battle logic: `src/lib/battle.ts`
- Inventory actions: `src/lib/inventory.ts`
- Battle skill loadout rules: `src/lib/loadout.ts`
- Survival and hunger rules: `src/lib/survival.ts`
- Event helpers: `src/lib/event.ts`
- Enemy scaling: `src/lib/progression.ts`
- Storage wrapper: `src/lib/storage.ts`
- i18n: `src/lib/i18n.ts`, `src/locales/*.ts`
- Shared types: `src/types/game.ts`

## Content Workflow

Contributors add gameplay content by creating JSON files only:

- jobs: `src/content/jobs/*.json`
- enemies: `src/content/enemies/*.json`
- items: `src/content/items/*.json`
- skills: `src/content/skills/*.json`
- events: `src/content/events/*.json`

The project validates JSON content in `src/lib/content/schemas.ts` and cross-checks references in `src/lib/content/normalize.ts`.

`npm run dev`, `npm run build`, and `npm run lint` automatically regenerate the content manifest before running.

## Run The App

```bash
npm run dev
```
