# Adding An Item

## Folder

- `src/content/items/`

Create one new JSON file per item.

## Required JSON Fields

- `id`
- `name`
- `description`
- `category`
- `maxStack`

## Optional JSON Fields

- `battleEffect`
- `equipment`

## Example Food Item

```json
{
  "id": "canned_food",
  "name": {
    "ko": "통조림",
    "en": "Canned Food"
  },
  "description": {
    "ko": "허기를 달래는 보존 식품입니다.",
    "en": "Preserved food that helps with hunger."
  },
  "category": "consumable",
  "maxStack": 5,
  "battleEffect": {
    "type": "recover",
    "hunger": 18
  }
}
```

## Validation Rules

- `battleEffect` is allowed only on `consumable`.
- `equipment.slot` must match `category`.
- `battleEffect` must restore HP, hunger, or both.

## Common Mistakes

- Adding `battleEffect` to a `resource` item.
- Forgetting that equipment durability values must be positive integers.
