import { getItemById } from "../data/items";
import { applyHungerChange } from "./survival";
import type {
  InventoryEntry,
  ItemDefinition,
  LogValue,
  PlayerState,
} from "../types/game";

export interface InventoryMessage {
  key: string;
  params?: Record<string, LogValue>;
}

export interface InventoryActionResult {
  player: PlayerState;
  messages: InventoryMessage[];
}

function updateInventoryEntryAtIndex(
  player: PlayerState,
  index: number,
  updater: (entry: InventoryEntry) => InventoryEntry | null,
): PlayerState {
  return {
    ...player,
    inventory: player.inventory.flatMap((entry, entryIndex) => {
      if (entryIndex !== index) {
        return [entry];
      }

      const nextEntry = updater(entry);

      return nextEntry ? [nextEntry] : [];
    }),
  };
}

function createRecoveryMessages(
  playerName: string,
  item: ItemDefinition,
  recoveredHp: number,
  recoveredHunger: number,
): InventoryMessage[] {
  if (recoveredHp > 0 && recoveredHunger > 0) {
    return [
      {
        key: "logs.useFoodItemBoth",
        params: {
          actor: playerName,
          item: item.name,
          hp: recoveredHp,
          hunger: recoveredHunger,
        },
      },
    ];
  }

  if (recoveredHunger > 0) {
    return [
      {
        key: "logs.useFoodItem",
        params: {
          actor: playerName,
          item: item.name,
          hunger: recoveredHunger,
        },
      },
    ];
  }

  return [
    {
      key: "logs.useItem",
      params: {
        actor: playerName,
        item: item.name,
        amount: recoveredHp,
      },
    },
  ];
}

export function applyInventoryItemUse(
  player: PlayerState,
  inventoryIndex: number,
): InventoryActionResult {
  const entry = player.inventory[inventoryIndex];

  if (!entry) {
    return {
      player,
      messages: [],
    };
  }

  const item = getItemById(entry.itemId);

  if (!item?.battleEffect || item.category !== "consumable") {
    return {
      player,
      messages: [],
    };
  }

  const nextHp = Math.min(player.maxHp, player.hp + (item.battleEffect.hp ?? 0));
  const recoveredHp = nextHp - player.hp;
  const hungerResolution = applyHungerChange(
    player,
    item.battleEffect.hunger ?? 0,
    {
      suppressChangeMessage: true,
      allowStarvationDamage: false,
    },
  );
  const recoveredHunger = hungerResolution.actualChange;

  if (recoveredHp <= 0 && recoveredHunger <= 0) {
    return {
      player,
      messages: [
        {
          key: "logs.itemNoEffect",
          params: {
            item: item.name,
          },
        },
      ],
    };
  }

  const playerAfterUse = updateInventoryEntryAtIndex(
    {
      ...hungerResolution.player,
      hp: nextHp,
    },
    inventoryIndex,
    (currentEntry) => {
      const nextQuantity = currentEntry.quantity - 1;

      if (nextQuantity <= 0) {
        return null;
      }

      return {
        ...currentEntry,
        quantity: nextQuantity,
      };
    },
  );

  return {
    player: playerAfterUse,
    messages: createRecoveryMessages(
      player.name,
      item,
      recoveredHp,
      recoveredHunger,
    ),
  };
}

export function toggleInventoryEquipment(
  player: PlayerState,
  inventoryIndex: number,
): InventoryActionResult {
  const entry = player.inventory[inventoryIndex];

  if (!entry) {
    return {
      player,
      messages: [],
    };
  }

  const item = getItemById(entry.itemId);

  if (!item?.equipment) {
    return {
      player,
      messages: [],
    };
  }

  const equipment = item.equipment;

  if (entry.equipped) {
    return {
      player: updateInventoryEntryAtIndex(player, inventoryIndex, (currentEntry) => ({
        ...currentEntry,
        equipped: false,
      })),
      messages: [
        {
          key: "logs.unequipItem",
          params: {
            item: item.name,
          },
        },
      ],
    };
  }

  return {
    player: {
      ...player,
      inventory: player.inventory.map((inventoryEntry, entryIndex) => {
        const inventoryItem = getItemById(inventoryEntry.itemId);

        if (entryIndex === inventoryIndex) {
          return {
            ...inventoryEntry,
            equipped: true,
          };
        }

        if (inventoryItem?.equipment?.slot === equipment.slot) {
          return {
            ...inventoryEntry,
            equipped: false,
          };
        }

        return inventoryEntry;
      }),
    },
    messages: [
      {
        key: "logs.equipItem",
        params: {
          item: item.name,
        },
      },
    ],
  };
}
