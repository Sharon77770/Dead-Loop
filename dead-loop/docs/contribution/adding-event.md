# Adding An Event

## Folder

- `src/content/events/`

Create one new JSON file per event.

## Required JSON Fields

- `id`
- `title`
- `description`
- `type`
- `weight`
- `pool`
- `options`

Each option must include:

- `id`
- `label`
- `effects`

## Example

```json
{
  "id": "hidden_cache",
  "title": {
    "ko": "숨겨진 은닉처",
    "en": "Hidden Cache"
  },
  "description": {
    "ko": "먼지 쌓인 벽 뒤에서 작은 상자를 찾았습니다.",
    "en": "You find a small stash behind a dusty wall."
  },
  "type": "choice",
  "weight": 10,
  "pool": "safe",
  "options": [
    {
      "id": "take_food",
      "label": {
        "ko": "식량 챙기기",
        "en": "Take the Food"
      },
      "effects": [
        {
          "kind": "gain_item",
          "itemId": "ration",
          "amount": 1,
          "logKey": "logs.findItem"
        }
      ]
    }
  ]
}
```

## Validation Rules

- Use `effects`, not `outcomes`, in JSON.
- Effect kinds must match the supported declarative list.
- Referenced `itemId` or `enemyId` values must exist.
- Keep all logic declarative. No code-like conditions in JSON.

## Good MVP Patterns

- `lose_hunger + gain_item` for slower but safer scavenging
- `lose_hp + gain_item` for a riskier grab
- `lose_hunger + start_battle` for an encounter that drains stamina before combat
- `nothing` for a deliberate low-impact option or safe retreat

## Common Mistakes

- Trying to store random logic outside supported amount ranges.
- Referencing an enemy or item that does not exist.
- Mixing UI translation keys into content text instead of using localized JSON text.
