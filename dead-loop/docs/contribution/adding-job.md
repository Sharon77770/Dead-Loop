# Adding A Job

## Folder

- `src/content/jobs/`

Create one new JSON file for the new job.

## Required JSON Fields

- `id`
- `name`
- `description`
- `baseStats`
- `startingGold`
- `startingSkillIds`
- `startingInventory`

## Example

```json
{
  "id": "runner",
  "name": {
    "ko": "질주자",
    "en": "Runner"
  },
  "description": {
    "ko": "빠르게 움직이는 경량 생존자입니다.",
    "en": "A light survivor built for quick movement."
  },
  "baseStats": {
    "maxHp": 26,
    "attack": 5,
    "defense": 2
  },
  "startingGold": 14,
  "startingSkillIds": ["basic_attack"],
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
- Every `startingSkillIds` entry must exist in `src/content/skills/`.
- Every `startingInventory[].itemId` must exist in `src/content/items/`.
- Localized fields must include both `ko` and `en`.

## Common Mistakes

- Adding the job but forgetting to add the referenced skill or item.
- Marking more than one job with `isDefault`.
- Putting gameplay logic or condition flags inside the job JSON.
