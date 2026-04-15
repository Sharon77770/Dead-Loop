# Core Loop

## Implemented Loop

The current implementation supports the MVP combat loop:

`IDLE -> MOVE -> EVENT -> BATTLE -> IDLE`

## Design Intent

- Moving should always advance the run.
- Events should come from static data.
- Combat should plug into the same event-driven structure.
- HP loss from events or battle can end the run.
- Hunger drains on move, rest, and battle turns to create constant survival pressure.
- Inventory and skill management are opened from dedicated idle actions, not rendered inline on the idle screen.
- The log panel stays visible beside gameplay and scrolls independently from the rest of the page layout.
