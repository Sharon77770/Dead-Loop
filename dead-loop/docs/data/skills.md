# Skills Data

## Folder

- `src/content/skills/*.json`

Each skill lives in its own JSON file.

## Required Fields

- `id`
- `name`
- `description`
- `type`
- `target`
- `power`

## Optional Fields

- `critChance`

## Example

```json
{
  "id": "basic_attack",
  "name": {
    "ko": "기본 공격",
    "en": "Basic Attack"
  },
  "description": {
    "ko": "가장 기본적인 공격입니다.",
    "en": "A reliable, straightforward attack."
  },
  "type": "attack",
  "target": "enemy",
  "power": 4,
  "critChance": 0.1
}
```

## Validation Rules

- `type` must be `attack`, `heal`, or `buff`.
- `target` must be `self` or `enemy`.
- `power` must be a non-negative integer.
- Localized text must include `ko` and `en`.

## Current MVP Usage

- Player skills are granted by job JSON through `startingSkillIds`.
- Enemy skills are referenced by enemy JSON through `skillIds`.
- The current battle system actively uses attack, heal, and simple buff behavior.
- `basic_attack` and `basic_defense` are mandatory battle loadout skills.
- Players can equip up to `4` additional non-mandatory skills for battle.
- Current shipped skills now include heavy melee, fast stab, stronger guard, emergency healing, and beast-only attack variants.

## Common Mistakes

- Referencing a skill ID from a job or enemy before the skill file exists.
- Forgetting localized fields.
