# State

## Store

The game uses one zustand store in `src/store/useGameStore.ts`.

## Important State Fields

- `phase`
- `language`
- `player`
- `turn`
- `areaLevel`
- `logs`
- `currentEvent`
- `battle`
- `records`

## Player Survival Fields

The player state includes:

- `hp`
- `maxHp`
- `hunger`
- `maxHunger`
- `skillIds`
- `equippedSkillIds`

Hunger is part of the saved run state and is also copied into the active battle snapshot.

`skillIds` is the owned skill list.

`equippedSkillIds` is the current battle loadout. `basic_attack` and `basic_defense` are always included, and up to `4` additional skills can be equipped.

## Supported Phases

- `title`
- `idle`
- `inventory`
- `skills`
- `move`
- `event`
- `battle`
- `gameover`

## Battle Snapshot Fields

The active battle state also includes:

- `player`
- `enemy`
- `turn`
- `status`
- `logs`
- `playerGuard`

`playerGuard` is a temporary defense bonus created by `basic_defense` and cleared after the next enemy action.

## Persistence Rules

- Saves include a `version` field.
- Language is stored separately so it survives even without an active run.
- Run progress is saved after new game, idle submenu changes, inventory actions, skill loadout changes, move, rest, event resolution, battle actions, and language changes.
- Hunger is persisted in both normal exploration and active battle saves.
