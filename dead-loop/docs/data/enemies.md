# Enemies Data

## Folder

- `src/content/enemies/*.json`

Each enemy template lives in its own JSON file.

## Required Fields

- `id`
- `name`
- `description`
- `level`
- `baseStats.maxHp`
- `baseStats.attack`
- `baseStats.defense`
- `skillIds`
- `rewards.exp`
- `rewards.gold`

## Example

```json
{
  "id": "feral_dog",
  "name": {
    "ko": "야생 들개",
    "en": "Feral Dog"
  },
  "description": {
    "ko": "굶주린 개가 으르렁댑니다.",
    "en": "A starving dog growls at you."
  },
  "level": 1,
  "baseStats": {
    "maxHp": 18,
    "attack": 4,
    "defense": 1
  },
  "skillIds": ["bite"],
  "rewards": {
    "exp": { "min": 6, "max": 9 },
    "gold": { "min": 2, "max": 5 }
  }
}
```

## Validation Rules

- `id` must be unique.
- `skillIds` must reference existing skills.
- Rewards accept either a fixed number or `{ "min": number, "max": number }`.
- Localized fields must provide both `ko` and `en`.

## Runtime Flow

Enemy templates are validated, loaded, and then scaled into battle instances through `src/lib/progression.ts`.

The shipped enemy set now includes dogs, hostile survivors, fast raiders, and heavier brute variants.

## Common Mistakes

- Referencing a skill that does not exist.
- Setting `max` lower than `min` in a reward range.
- Forgetting that battle scaling happens later in code, not in JSON.
