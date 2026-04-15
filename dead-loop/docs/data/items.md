# Items Data

## Folder

- `src/content/items/*.json`

Each item lives in its own JSON file.

## Required Fields

- `id`
- `name`
- `description`
- `category`
- `maxStack`

## Optional Fields

- `battleEffect`
- `equipment`

## Example Consumable

```json
{
  "id": "ration",
  "name": {
    "ko": "비상 식량",
    "en": "Ration"
  },
  "description": {
    "ko": "오래 버티기 위한 식량입니다.",
    "en": "Emergency food for another rough night."
  },
  "category": "consumable",
  "maxStack": 10,
  "battleEffect": {
    "type": "recover",
    "hp": 4,
    "hunger": 16
  }
}
```

## Example Equipment

```json
{
  "id": "rusty_knife",
  "name": {
    "ko": "녹슨 나이프",
    "en": "Rusty Knife"
  },
  "description": {
    "ko": "간신히 쓸 수 있는 근접 무기입니다.",
    "en": "A worn blade that still adds bite to attacks."
  },
  "category": "weapon",
  "maxStack": 1,
  "equipment": {
    "slot": "weapon",
    "power": 2,
    "maxDurability": 8,
    "durabilityLoss": 1
  }
}
```

## Validation Rules

- `category` must be one of `consumable`, `resource`, `utility`, `weapon`, `armor`.
- `battleEffect.type` currently supports `recover` only.
- `battleEffect` must restore HP, hunger, or both.
- `equipment.slot` must match the item category.
- Equipment durability values must be positive integers.

## Runtime Rules

- Weapons and armor are stored in inventory entries and can be equipped.
- Battle durability is applied to the specific equipped item instance that was used or hit.
- `ration` is the current MVP food item and restores hunger.
- Consumables with `battleEffect` can also be used from the inventory screen outside battle.
- Inventory equipment changes only swap the matching slot and do not refactor the rest of the player state.
- Current shipped items now include food, medicine, light weapons, heavy weapons, and stronger armor upgrades.

## Common Mistakes

- Putting `battleEffect` on a non-consumable item.
- Setting `category` to `weapon` but `equipment.slot` to `armor`.
- Forgetting bilingual `name` and `description`.
