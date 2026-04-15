# Adding An Enemy

## Folder

- `src/content/enemies/`

Create one new JSON file per enemy template.

## Required JSON Fields

- `id`
- `name`
- `description`
- `level`
- `baseStats`
- `skillIds`
- `rewards`

## Example

```json
{
  "id": "raider",
  "name": {
    "ko": "약탈자",
    "en": "Raider"
  },
  "description": {
    "ko": "자원을 노리고 접근하는 적입니다.",
    "en": "An enemy who approaches looking for supplies."
  },
  "level": 2,
  "baseStats": {
    "maxHp": 22,
    "attack": 5,
    "defense": 2
  },
  "skillIds": ["basic_attack"],
  "rewards": {
    "exp": { "min": 8, "max": 12 },
    "gold": { "min": 4, "max": 8 }
  }
}
```

## Validation Rules

- `skillIds` must reference existing skills.
- Reward ranges must have `max >= min`.
- Localized fields must include both `ko` and `en`.

## Common Mistakes

- Using a skill ID that does not exist.
- Trying to put scaled battle stats directly in JSON instead of base stats.
