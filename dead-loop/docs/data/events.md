# Events Data

## Folder

- `src/content/events/*.json`

Each event lives in its own JSON file.

## Required Fields

- `id`
- `title`
- `description`
- `type`
- `weight`
- `pool`
- `options`

Each option requires:

- `id`
- `label`
- `effects`

`description` is optional on options.

## Example

```json
{
  "id": "wild_dog",
  "title": {
    "ko": "굶주린 들개",
    "en": "Starving Dog"
  },
  "description": {
    "ko": "들개가 다가옵니다.",
    "en": "A starving dog advances."
  },
  "type": "combat",
  "weight": 12,
  "pool": "combat",
  "options": [
    {
      "id": "stand_your_ground",
      "label": {
        "ko": "맞서기",
        "en": "Stand Your Ground"
      },
      "effects": [
        {
          "kind": "start_battle",
          "enemyId": "feral_dog",
          "logKey": "logs.battleStart"
        }
      ]
    }
  ]
}
```

## Supported Effect Kinds

- `gain_item`
- `lose_item`
- `gain_gold`
- `lose_hp`
- `restore_hp`
- `gain_hunger`
- `lose_hunger`
- `nothing`
- `start_battle`

## Validation Rules

- `effects` must be declarative data only.
- Item effects must reference existing item IDs.
- Battle effects must reference existing enemy IDs.
- All localized fields must provide both `ko` and `en`.
- `pool` must be `safe` or `combat`.

## Runtime Rule

The JSON uses `effects`, but the runtime interprets them in TypeScript and converts them into the event state shape used by the store.

`start_battle` creates an enemy instance from content, scales it through `src/lib/progression.ts`, and transitions from `event` to `battle`.

When an option contains multiple effects, earlier non-battle effects resolve first. Once `start_battle` runs, event resolution stops and battle starts immediately.

## Current Content Pattern

The shipped event set now mixes:

- scavenging rewards such as food, medicine, scrap, and equipment
- survival tradeoffs such as `lose_hunger + gain_item`
- risky grabs such as `lose_hp + gain_gold`
- threat events that allow either avoidance or `start_battle`

This is the recommended MVP pattern for adding more variety without moving logic into JSON.

## Common Mistakes

- Trying to place custom logic or conditions inside JSON.
- Referencing an enemy or item ID that does not exist.
- Using `outcomes` instead of `effects` in the JSON file.
