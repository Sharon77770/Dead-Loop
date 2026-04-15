# Flow

## Current Play Loop

`title -> idle -> move -> event -> battle -> idle`

If HP reaches `0`, the flow moves to `gameover`.

`inventory` and `skills` are idle sub-screens. They return to `idle` without changing the main survival loop.

## Action Summary

1. `New Game`
   Creates a default player and enters `idle`.
2. `Move`
   Increments turn, rolls an event, then enters `event`.
3. `Inventory`
   Lets the player inspect items, use consumables, and swap equipped weapon or armor, then returns to `idle`.
4. `Skills`
   Lets the player manage battle skills, while keeping `basic_attack` and `basic_defense` always equipped.
5. `Event`
   Resolves one option and returns to `idle`, starts `battle`, or reaches `gameover`.
6. `Battle`
   Runs a fixed turn order until victory, defeat, or escape.
7. `Rest`
   Restores a small amount of HP and stays in `idle`.
8. `Reset Save`
   Clears the saved run and returns to `title`.
