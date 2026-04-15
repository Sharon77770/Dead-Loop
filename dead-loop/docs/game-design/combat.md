# Combat

Combat is implemented as a simple turn-based MVP system.

## Current Rule

- Player turn comes first.
- The player can use a skill, use a consumable item, or attempt escape.
- The enemy turn is resolved automatically after the player action when battle continues.
- The player only sees and uses currently equipped battle skills.
- `basic_attack` and `basic_defense` are always equipped.
- Up to `4` additional skills can be equipped from the skills screen.
- Damage uses:
  - `max(1, skillPower + attacker.atk - defender.def)`
- Weapons add attack and lose durability on player attacks.
- Armor adds defense and loses durability when the player is hit.
- `basic_defense` is a simple guard action that raises defense until the next enemy action.
- Battle-triggering event outcomes end the current event immediately and enter `battle` only if the player is still alive.
- Player actions reduce hunger by a small amount.
- Enemy turns also reduce player hunger slightly.
- Hunger below `30` reduces player attack and defense.
- Hunger at `0` causes starvation damage and can end the run during battle.

## Win / Lose

- Win: enemy HP reaches `0`, the player gains EXP and gold, then returns to `idle`.
- Lose: player HP reaches `0`, the run moves to `gameover`.
- Escape: successful escape ends the battle and returns to `idle`.
- Food items such as `ration` can restore hunger during battle.
