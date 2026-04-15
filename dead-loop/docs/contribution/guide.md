# Contribution Guide

## Where To Add Content

- Jobs: `src/content/jobs/*.json`
- Enemies: `src/content/enemies/*.json`
- Items: `src/content/items/*.json`
- Skills: `src/content/skills/*.json`
- Events: `src/content/events/*.json`

## Content Rules

- Add one content entry per JSON file.
- Keep content references ID-based only.
- Use bilingual content text directly in JSON with `{ "ko": "...", "en": "..." }`.
- Do not place executable logic in JSON.
- Keep gameplay interpretation in TypeScript.

## Validation Rules

- Shape validation happens in `src/lib/content/schemas.ts`.
- Cross-reference validation happens in `src/lib/content/normalize.ts`.
- Invalid JSON content should fail loudly during `dev`, `build`, or `lint`.

## Gameplay Rules

- Keep gameplay logic out of UI components.
- Keep browser storage access inside `src/lib/storage.ts`.
- Keep combat resolution inside `src/lib/battle.ts`.
- Keep event effect interpretation inside store/lib code, not JSON.
- Add visible UI chrome text through `src/locales/ko.ts` and `src/locales/en.ts`.
- Update docs when changing flow, data shape, or save behavior.
