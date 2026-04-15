# Jobs Data

## Folder

- `src/content/jobs/*.json`

Each job lives in its own JSON file.

## Required Fields

- `id`
- `name`
- `description`
- `baseStats.maxHp`
- `baseStats.attack`
- `baseStats.defense`
- `startingGold`
- `startingSkillIds`
- `startingInventory`

## Optional Fields

- `isDefault`

If no job sets `isDefault`, the first validated job is used as the default starter. If more than one job sets it, validation fails.

## Example

```json
{
  "id": "survivor",
  "isDefault": true,
  "name": {
    "ko": "생존자",
    "en": "Survivor"
  },
  "description": {
    "ko": "균형 잡힌 시작 직업입니다.",
    "en": "A balanced starting job."
  },
  "baseStats": {
    "maxHp": 32,
    "attack": 6,
    "defense": 3
  },
  "startingGold": 12,
  "startingSkillIds": ["basic_attack", "basic_defense", "field_dress"],
  "startingInventory": [
    {
      "itemId": "ration",
      "quantity": 2
    }
  ]
}
```

## Validation Rules

- `id` must be unique.
- `name` and `description` must include both `ko` and `en`.
- `startingSkillIds` must reference existing skill IDs.
- `startingInventory[].itemId` must reference existing item IDs.
- Inventory `quantity` must be an integer greater than `0`.

## Common Mistakes

- Forgetting `en` or `ko` inside localized text.
- Referencing a skill or item that does not exist.
- Marking multiple jobs with `isDefault`.
- Using a negative starting stat or gold value.

## Runtime Notes

- Jobs grant owned skills through `startingSkillIds`.
- The game always normalizes `basic_attack` and `basic_defense` into the player's battle loadout.
- Additional equipped battle skills are limited to `4`.
- Current shipped jobs now cover balanced, scavenging, defensive, healing, burst-damage, and agile archetypes.
