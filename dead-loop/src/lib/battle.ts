import { getItemById } from "../data/items";
import { getSkillById } from "../data/skills";
import { pickRandom, randomChance } from "./random";
import {
  applyHungerChange,
  consumeEnemyBattleHunger,
  consumePlayerBattleHunger,
  getHungerPenalty,
} from "./survival";
import type {
  BattleState,
  BattleStatus,
  EnemyInstance,
  InventoryEntry,
  ItemDefinition,
  LogEntry,
  LogValue,
  PlayerState,
  SkillDefinition,
} from "../types/game";

export interface BattleMessage {
  key: string;
  params?: Record<string, LogValue>;
}

export interface BattleActionResolution {
  battle: BattleState;
  messages: BattleMessage[];
}

function createBattleLogEntry(
  key: string,
  params?: Record<string, LogValue>,
): LogEntry {
  return {
    id: `battle-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    key,
    params,
    createdAt: Date.now(),
  };
}

function appendBattleLogs(
  battle: BattleState,
  messages: readonly BattleMessage[],
): BattleState {
  if (messages.length === 0) {
    return battle;
  }

  return {
    ...battle,
    logs: [
      ...battle.logs,
      ...messages.map((message) =>
        createBattleLogEntry(message.key, message.params),
      ),
    ].slice(-24),
  };
}

function getEquipmentEntry(
  player: PlayerState,
  slot: "weapon" | "armor",
): { entry: InventoryEntry; index: number; item: ItemDefinition } | null {
  const entryIndex = player.inventory.findIndex((entry) => {
    if (!entry.equipped) {
      return false;
    }

    const item = getItemById(entry.itemId);

    return item?.equipment?.slot === slot;
  });

  if (entryIndex < 0) {
    return null;
  }

  const entry = player.inventory[entryIndex];
  const item = getItemById(entry.itemId);

  if (!item?.equipment) {
    return null;
  }

  return {
    entry,
    index: entryIndex,
    item,
  };
}

export function getEquippedItem(
  player: PlayerState,
  slot: "weapon" | "armor",
): ItemDefinition | null {
  return getEquipmentEntry(player, slot)?.item ?? null;
}

export function getPlayerCombatStats(player: PlayerState): {
  attack: number;
  defense: number;
} {
  const weaponPower = getEquipmentEntry(player, "weapon")?.item.equipment?.power ?? 0;
  const armorPower = getEquipmentEntry(player, "armor")?.item.equipment?.power ?? 0;
  const hungerPenalty = getHungerPenalty(player);

  return {
    attack: Math.max(0, player.attack + weaponPower - hungerPenalty.attackPenalty),
    defense: Math.max(0, player.defense + armorPower - hungerPenalty.defensePenalty),
  };
}

function getGuardedPlayerDefense(
  player: PlayerState,
  playerGuard: number,
): number {
  return getPlayerCombatStats(player).defense + playerGuard;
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

function damageEquipment(
  player: PlayerState,
  slot: "weapon" | "armor",
): { player: PlayerState; messages: BattleMessage[] } {
  const equipped = getEquipmentEntry(player, slot);

  if (!equipped || equipped.entry.durability === undefined) {
    return { player, messages: [] };
  }

  const nextDurability =
    equipped.entry.durability - equipped.item.equipment!.durabilityLoss;

  if (nextDurability > 0) {
    return {
      player: updateInventoryEntryAtIndex(player, equipped.index, (entry) => ({
        ...entry,
        durability: nextDurability,
      })),
      messages: [],
    };
  }

  return {
    player: updateInventoryEntryAtIndex(player, equipped.index, () => null),
    messages: [
      {
        key: "logs.equipmentBroken",
        params: {
          item: equipped.item.name,
        },
      },
    ],
  };
}

function applyBattleTurnHunger(
  battle: BattleState,
  attacker: "player" | "enemy",
): BattleActionResolution {
  const hungerResolution =
    attacker === "player"
      ? consumePlayerBattleHunger(battle.player)
      : consumeEnemyBattleHunger(battle.player);
  const status: BattleStatus =
    hungerResolution.player.hp <= 0 ? "lose" : battle.status;

  return {
    battle: appendBattleLogs(
      {
        ...battle,
        player: hungerResolution.player,
        status,
      },
      hungerResolution.messages,
    ),
    messages: hungerResolution.messages,
  };
}

export function calculateDamage(
  skillPower: number,
  attackerAttack: number,
  defenderDefense: number,
  critChance = 0,
): {
  damage: number;
  critical: boolean;
} {
  const baseDamage = Math.max(1, skillPower + attackerAttack - defenderDefense);
  const critical = critChance > 0 && randomChance(critChance);

  return {
    damage: critical ? Math.max(1, Math.ceil(baseDamage * 1.5)) : baseDamage,
    critical,
  };
}

function resolveBuffSkill(
  battle: BattleState,
  attacker: "player" | "enemy",
  skill: SkillDefinition,
): BattleActionResolution {
  if (attacker !== "player") {
    return {
      battle,
      messages: [],
    };
  }

  const messages: BattleMessage[] = [
    {
      key: "logs.guard",
      params: {
        actor: battle.player.name,
        skill: skill.name,
        amount: skill.power,
      },
    },
  ];
  const actionBattle = appendBattleLogs(
    {
      ...battle,
      turn: "enemy",
      playerGuard: skill.power,
    },
    messages,
  );
  const hungerResolution = applyBattleTurnHunger(actionBattle, "player");

  return {
    battle: hungerResolution.battle,
    messages: [...messages, ...hungerResolution.messages],
  };
}

function resolveAttackSkill(
  battle: BattleState,
  attacker: "player" | "enemy",
  skill: SkillDefinition,
): BattleActionResolution {
  if (attacker === "player") {
    const attackerStats = getPlayerCombatStats(battle.player);
    const { damage, critical } = calculateDamage(
      skill.power,
      attackerStats.attack,
      battle.enemy.defense,
      skill.critChance ?? 0,
    );
    const weaponResult = damageEquipment(battle.player, "weapon");
    const enemy = {
      ...battle.enemy,
      hp: Math.max(0, battle.enemy.hp - damage),
    };
    const status: BattleStatus = enemy.hp <= 0 ? "win" : "ongoing";
    const messages: BattleMessage[] = [
      {
        key: critical ? "logs.damageCritical" : "logs.damage",
        params: {
          attacker: battle.player.name,
          defender: battle.enemy.name,
          skill: skill.name,
          damage,
        },
      },
      ...weaponResult.messages,
    ];
    const actionBattle = appendBattleLogs(
      {
        ...battle,
        player: weaponResult.player,
        enemy,
        turn: status === "ongoing" ? "enemy" : "player",
        status,
      },
      messages,
    );
    const hungerResolution = applyBattleTurnHunger(actionBattle, "player");

    return {
      battle: hungerResolution.battle,
      messages: [...messages, ...hungerResolution.messages],
    };
  }

  const { damage, critical } = calculateDamage(
    skill.power,
    battle.enemy.attack,
    getGuardedPlayerDefense(battle.player, battle.playerGuard),
    skill.critChance ?? 0,
  );
  const armorResult = damageEquipment(battle.player, "armor");
  const player = {
    ...armorResult.player,
    hp: Math.max(0, armorResult.player.hp - damage),
  };
  const status: BattleStatus = player.hp <= 0 ? "lose" : "ongoing";
  const messages: BattleMessage[] = [
    {
      key: critical ? "logs.damageCritical" : "logs.damage",
      params: {
        attacker: battle.enemy.name,
        defender: player.name,
        skill: skill.name,
        damage,
      },
    },
    ...armorResult.messages,
  ];
  const actionBattle = appendBattleLogs(
    {
      ...battle,
      player,
      turn: status === "ongoing" ? "player" : "enemy",
      status,
      playerGuard: 0,
    },
    messages,
  );

  if (actionBattle.status !== "ongoing") {
    return {
      battle: actionBattle,
      messages,
    };
  }

  const hungerResolution = applyBattleTurnHunger(actionBattle, "enemy");

  return {
    battle: hungerResolution.battle,
    messages: [...messages, ...hungerResolution.messages],
  };
}

function resolveHealSkill(
  battle: BattleState,
  attacker: "player" | "enemy",
  skill: SkillDefinition,
): BattleActionResolution {
  if (attacker === "player") {
    const nextHp = Math.min(
      battle.player.maxHp,
      battle.player.hp + skill.power,
    );
    const recovered = nextHp - battle.player.hp;
    const messages: BattleMessage[] = [
      {
        key: "logs.heal",
        params: {
          actor: battle.player.name,
          skill: skill.name,
          amount: recovered,
        },
      },
    ];
    const actionBattle = appendBattleLogs(
      {
        ...battle,
        player: {
          ...battle.player,
          hp: nextHp,
        },
        turn: "enemy",
      },
      messages,
    );
    const hungerResolution = applyBattleTurnHunger(actionBattle, "player");

    return {
      battle: hungerResolution.battle,
      messages: [...messages, ...hungerResolution.messages],
    };
  }

  const nextHp = Math.min(battle.enemy.maxHp, battle.enemy.hp + skill.power);
  const recovered = nextHp - battle.enemy.hp;
  const messages: BattleMessage[] = [
    {
      key: "logs.heal",
      params: {
        actor: battle.enemy.name,
        skill: skill.name,
        amount: recovered,
      },
    },
  ];
  const actionBattle = appendBattleLogs(
    {
      ...battle,
      enemy: {
        ...battle.enemy,
        hp: nextHp,
      },
      turn: "player",
      playerGuard: 0,
    },
    messages,
  );
  const hungerResolution = applyBattleTurnHunger(actionBattle, "enemy");

  return {
    battle: hungerResolution.battle,
    messages: [...messages, ...hungerResolution.messages],
  };
}

export function createBattleState(
  player: PlayerState,
  enemy: EnemyInstance,
): BattleState {
  return {
    player,
    enemy,
    turn: "player",
    logs: [],
    status: "ongoing",
    playerGuard: 0,
  };
}

export function createBattleStartMessages(
  enemy: EnemyInstance,
  logKey = "logs.battleStart",
): BattleMessage[] {
  return [
    {
      key: logKey,
      params: {
        enemy: enemy.name,
      },
    },
  ];
}

export function applyPlayerSkillAction(
  battle: BattleState,
  skillId: string,
): BattleActionResolution {
  const skill = getSkillById(skillId);

  if (!skill || !battle.player.equippedSkillIds.includes(skillId)) {
    return {
      battle,
      messages: [],
    };
  }

  if (skill.type === "heal") {
    return resolveHealSkill(battle, "player", skill);
  }

  if (skill.type === "buff") {
    return resolveBuffSkill(battle, "player", skill);
  }

  return resolveAttackSkill(battle, "player", skill);
}

export function applyEnemyTurn(battle: BattleState): BattleActionResolution {
  const skillId = pickRandom(battle.enemy.skillIds);
  const skill = getSkillById(skillId);

  if (!skill) {
    return {
      battle,
      messages: [],
    };
  }

  if (skill.type === "heal") {
    return resolveHealSkill(battle, "enemy", skill);
  }

  if (skill.type === "buff") {
    return {
      battle,
      messages: [],
    };
  }

  return resolveAttackSkill(battle, "enemy", skill);
}

export function getBattleConsumables(player: PlayerState): InventoryEntry[] {
  return player.inventory.filter((entry) => {
    const item = getItemById(entry.itemId);

    return item?.category === "consumable" && entry.quantity > 0;
  });
}

export function applyBattleItemAction(
  battle: BattleState,
  itemId: string,
): BattleActionResolution {
  const itemIndex = battle.player.inventory.findIndex(
    (inventoryEntry) =>
      inventoryEntry.itemId === itemId && inventoryEntry.quantity > 0,
  );
  const entry = itemIndex >= 0 ? battle.player.inventory[itemIndex] : null;
  const item = getItemById(itemId);

  if (!entry || !item?.battleEffect || item.category !== "consumable") {
    return {
      battle,
      messages: [],
    };
  }

  const nextHp = Math.min(
    battle.player.maxHp,
    battle.player.hp + (item.battleEffect.hp ?? 0),
  );
  const recoveredHp = nextHp - battle.player.hp;
  const hungerRecovery = item.battleEffect.hunger ?? 0;
  const hungerResolution = applyHungerChange(battle.player, hungerRecovery, {
    suppressChangeMessage: true,
    allowStarvationDamage: false,
  });
  const recoveredHunger = hungerResolution.actualChange;
  const playerAfterItem = updateInventoryEntryAtIndex(
    hungerResolution.player,
    itemIndex,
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
  const messages: BattleMessage[] =
    recoveredHp > 0 && recoveredHunger > 0
      ? [
          {
            key: "logs.useFoodItemBoth",
            params: {
              actor: battle.player.name,
              item: item.name,
              hp: recoveredHp,
              hunger: recoveredHunger,
            },
          },
        ]
      : recoveredHunger > 0
        ? [
            {
              key: "logs.useFoodItem",
              params: {
                actor: battle.player.name,
                item: item.name,
                hunger: recoveredHunger,
              },
            },
          ]
        : [
            {
              key: "logs.useItem",
              params: {
                actor: battle.player.name,
                item: item.name,
                amount: recoveredHp,
              },
            },
          ];
  const actionBattle = appendBattleLogs(
    {
      ...battle,
      player: {
        ...playerAfterItem,
        hp: nextHp,
      },
      turn: "enemy",
    },
    messages,
  );
  const turnHungerResolution = applyBattleTurnHunger(actionBattle, "player");

  return {
    battle: turnHungerResolution.battle,
    messages: [...messages, ...turnHungerResolution.messages],
  };
}

export function applyEscapeAction(
  battle: BattleState,
): BattleActionResolution {
  const escaped = randomChance(0.45);
  const messages: BattleMessage[] = [
    {
      key: escaped ? "logs.escapeSuccess" : "logs.escapeFail",
      params: {
        enemy: battle.enemy.name,
      },
    },
  ];
  const actionBattle = appendBattleLogs(
    {
      ...battle,
      turn: escaped ? "player" : "enemy",
      status: escaped ? "escaped" : "ongoing",
    },
    messages,
  );
  const hungerResolution = applyBattleTurnHunger(actionBattle, "player");

  return {
    battle: hungerResolution.battle,
    messages: [...messages, ...hungerResolution.messages],
  };
}

export function applyBattleRewards(
  player: PlayerState,
  enemy: EnemyInstance,
): {
  player: PlayerState;
  messages: BattleMessage[];
} {
  return {
    player: {
      ...player,
      exp: player.exp + enemy.rewards.exp,
      gold: player.gold + enemy.rewards.gold,
    },
    messages: [
      {
        key: "logs.victory",
        params: {
          enemy: enemy.name,
          exp: enemy.rewards.exp,
          gold: enemy.rewards.gold,
        },
      },
    ],
  };
}

export function createBattleDefeatMessage(enemy: EnemyInstance): BattleMessage {
  return {
    key: "logs.defeatBattle",
    params: {
      enemy: enemy.name,
    },
  };
}
