# Battle API

## Source

- `src/lib/battle.ts`

## Responsibilities

- create active battle state
- resolve player skill use
- resolve enemy turn
- resolve consumable item use
- resolve escape attempts
- apply equipment durability
- apply hunger costs during battle turns
- apply hunger-based combat penalties
- apply victory rewards

## Current MVP Rules

- fixed turn order
- one enemy at a time
- attack, heal, and simple self-buff skills
- no status ailments
- no complex targeting
- hunger can lower combat stats and cause starvation damage
- the player may only use skills from `equippedSkillIds`
- `basic_defense` raises defense for one enemy turn through `playerGuard`
