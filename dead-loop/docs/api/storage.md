# Storage API

## Source

- `src/lib/storage.ts`

## Responsibilities

- save run data
- load run data
- clear run data
- save language preference
- load language preference

## Stored Run Includes

- current phase
- player state
- player hunger values
- owned skills and equipped battle skills
- current event
- current battle state
- global logs
- current records

Battle saves also include temporary battle-only state such as `playerGuard`.

## Keys

- `dead-loop:save`
- `dead-loop:language`

## Rule

Components must not access `localStorage` directly.
