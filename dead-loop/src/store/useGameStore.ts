import { create } from "zustand";

import { getEnemyById } from "../data/enemies";
import { playableEvents } from "../data/events";
import { getItemById } from "../data/items";
import { defaultJobId, getJobById } from "../data/jobs";
import { getSkillById } from "../data/skills";
import { applyEventHungerLoss, applyEventHungerRecovery } from "../lib/event";
import {
  toggleInventoryEquipment as toggleInventoryEquipmentEntry,
  applyInventoryItemUse,
} from "../lib/inventory";
import {
  createInitialEquippedSkillIds,
  getOptionalEquippedSkillCount,
  isMandatoryBattleSkill,
  MAX_OPTIONAL_BATTLE_SKILLS,
  normalizeEquippedSkillIds,
  normalizeOwnedSkillIds,
} from "../lib/loadout";
import { pickWeighted, resolveQuantity } from "../lib/random";
import { scaleEnemy } from "../lib/progression";
import { DEFAULT_MAX_HUNGER, consumeMoveHunger, consumeRestHunger } from "../lib/survival";
import {
  SAVE_VERSION,
  clearGameSave,
  loadGameSave,
  loadLanguagePreference,
  saveGameSave,
  saveLanguagePreference,
} from "../lib/storage";
import {
  applyBattleItemAction,
  applyBattleRewards,
  applyEnemyTurn,
  applyEscapeAction,
  applyPlayerSkillAction,
  createBattleDefeatMessage,
  createBattleStartMessages,
  createBattleState,
  type BattleMessage,
} from "../lib/battle";
import type {
  ActiveEventState,
  BattleState,
  EventDefinition,
  EventOutcome,
  GameState,
  LanguageCode,
  LogEntry,
  LogValue,
  PlayerState,
  RunRecord,
} from "../types/game";

interface GameActions {
  hydrateFromStorage: () => void;
  setLanguage: (language: LanguageCode) => void;
  startNewGame: () => void;
  move: () => void;
  rest: () => void;
  openInventory: () => void;
  openSkillManagement: () => void;
  backToIdle: () => void;
  useInventoryItem: (inventoryIndex: number) => void;
  toggleInventoryEquipment: (inventoryIndex: number) => void;
  toggleSkillEquip: (skillId: string) => void;
  resolveEventOption: (optionId: string) => void;
  useBattleSkill: (skillId: string) => void;
  useBattleItem: (itemId: string) => void;
  attemptEscape: () => void;
  resetSave: () => void;
}

export type GameStore = GameState & GameActions;

const MAX_LOGS = 40;

function createEmptyRecords(): RunRecord {
  return {
    moves: 0,
    rests: 0,
    eventsResolved: 0,
    itemsFound: 0,
    goldCollected: 0,
    damageTaken: 0,
  };
}

function createBaseState(language: LanguageCode): GameState {
  return {
    version: SAVE_VERSION,
    phase: "title",
    language,
    player: null,
    turn: 0,
    areaLevel: 1,
    logs: [],
    currentEvent: null,
    battle: null,
    records: createEmptyRecords(),
    lastUpdatedAt: Date.now(),
    isHydrated: false,
  };
}

function snapshotFromStore(store: GameStore): GameState {
  return {
    version: store.version,
    phase: store.phase,
    language: store.language,
    player: store.player,
    turn: store.turn,
    areaLevel: store.areaLevel,
    logs: store.logs,
    currentEvent: store.currentEvent,
    battle: store.battle,
    records: store.records,
    lastUpdatedAt: store.lastUpdatedAt,
    isHydrated: store.isHydrated,
  };
}

function createLogEntry(
  key: string,
  params?: Record<string, LogValue>,
): LogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    key,
    params,
    createdAt: Date.now(),
  };
}

function appendLog(
  logs: LogEntry[],
  key: string,
  params?: Record<string, LogValue>,
): LogEntry[] {
  return [...logs, createLogEntry(key, params)].slice(-MAX_LOGS);
}

function appendMessages(logs: LogEntry[], messages: readonly BattleMessage[]): LogEntry[] {
  return messages.reduce(
    (nextLogs, message) => appendLog(nextLogs, message.key, message.params),
    logs,
  );
}

function appendMessagesToBattle(
  battle: BattleState,
  messages: readonly BattleMessage[],
): BattleState {
  return {
    ...battle,
    logs: [
      ...battle.logs,
      ...messages.map((message) => createLogEntry(message.key, message.params)),
    ].slice(-24),
  };
}

function createPlayer(): PlayerState {
  const startingJob = getJobById(defaultJobId);

  if (!startingJob) {
    throw new Error("Default job data is missing.");
  }

  const ownedSkillIds = normalizeOwnedSkillIds(startingJob.startingSkillIds);

  return {
    id: "player",
    name: "IDLE",
    jobId: startingJob.id,
    level: 1,
    exp: 0,
    hp: startingJob.baseStats.maxHp,
    maxHp: startingJob.baseStats.maxHp,
    hunger: DEFAULT_MAX_HUNGER,
    maxHunger: DEFAULT_MAX_HUNGER,
    attack: startingJob.baseStats.attack,
    defense: startingJob.baseStats.defense,
    gold: startingJob.startingGold,
    skillIds: ownedSkillIds,
    equippedSkillIds: createInitialEquippedSkillIds(ownedSkillIds),
    inventory: startingJob.startingInventory.map((entry) => ({
      itemId: entry.itemId,
      quantity: entry.quantity,
      durability: entry.durability,
      equipped: entry.equipped,
    })),
  };
}

function createActiveEvent(event: EventDefinition): ActiveEventState {
  return {
    eventId: event.id,
    title: event.title,
    description: event.description,
    type: event.type,
    options: event.options,
  };
}

function computeAreaLevel(turn: number): number {
  return Math.max(1, Math.floor(turn / 3) + 1);
}

function addInventoryItem(
  player: PlayerState,
  itemId: string,
  amount: number,
): PlayerState {
  const item = getItemById(itemId);

  if (item?.equipment) {
    return {
      ...player,
      inventory: [
        ...player.inventory,
        ...Array.from({ length: amount }, () => ({
          itemId,
          quantity: 1,
          durability: item.equipment?.maxDurability,
          equipped: false,
        })),
      ],
    };
  }

  const existingItem = player.inventory.find(
    (entry) =>
      entry.itemId === itemId &&
      entry.durability === undefined &&
      entry.equipped !== true,
  );

  if (!existingItem) {
    return {
      ...player,
      inventory: [
        ...player.inventory,
        {
          itemId,
          quantity: amount,
        },
      ],
    };
  }

  return {
    ...player,
    inventory: player.inventory.map((entry) =>
      entry === existingItem
        ? {
            ...entry,
            quantity: entry.quantity + amount,
          }
        : entry,
    ),
  };
}

function removeInventoryItem(
  player: PlayerState,
  itemId: string,
  amount: number,
): {
  player: PlayerState;
  removedAmount: number;
} {
  let remaining = amount;
  let removedAmount = 0;
  const nextInventory = player.inventory.flatMap((entry) => {
    if (entry.itemId !== itemId || remaining <= 0) {
      return [entry];
    }

    const removable = Math.min(entry.quantity, remaining);
    const nextQuantity = entry.quantity - removable;

    remaining -= removable;
    removedAmount += removable;

    if (nextQuantity <= 0) {
      return [];
    }

    return [
      {
        ...entry,
        quantity: nextQuantity,
      },
    ];
  });

  return {
    player: {
      ...player,
      inventory: nextInventory,
    },
    removedAmount,
  };
}

function applyNonBattleOutcome(
  state: GameState,
  outcome: Exclude<EventOutcome, { kind: "start_battle" }>,
): GameState {
  if (!state.player) {
    return state;
  }

  switch (outcome.kind) {
    case "gain_item": {
      const amount = resolveQuantity(outcome.amount);
      const item = getItemById(outcome.itemId);
      const nextPlayer = addInventoryItem(state.player, outcome.itemId, amount);

      return {
        ...state,
        player: nextPlayer,
        logs: appendLog(state.logs, outcome.logKey ?? "logs.findItem", {
          amount,
          item: item?.name ?? {
            ko: outcome.itemId,
            en: outcome.itemId,
          },
        }),
        records: {
          ...state.records,
          itemsFound: state.records.itemsFound + amount,
        },
      };
    }
    case "lose_item": {
      const amount = resolveQuantity(outcome.amount);
      const item = getItemById(outcome.itemId);
      const removal = removeInventoryItem(state.player, outcome.itemId, amount);

      return {
        ...state,
        player: removal.player,
        logs: appendLog(state.logs, outcome.logKey ?? "logs.loseItem", {
          amount: removal.removedAmount,
          item: item?.name ?? {
            ko: outcome.itemId,
            en: outcome.itemId,
          },
        }),
      };
    }
    case "gain_gold": {
      const amount = resolveQuantity(outcome.amount);

      return {
        ...state,
        player: {
          ...state.player,
          gold: state.player.gold + amount,
        },
        logs: appendLog(state.logs, outcome.logKey ?? "logs.gainGold", {
          amount,
        }),
        records: {
          ...state.records,
          goldCollected: state.records.goldCollected + amount,
        },
      };
    }
    case "lose_hp": {
      const requestedLoss = resolveQuantity(outcome.amount);
      const nextHp = Math.max(0, state.player.hp - requestedLoss);
      const actualLoss = state.player.hp - nextHp;

      return {
        ...state,
        player: {
          ...state.player,
          hp: nextHp,
        },
        logs: appendLog(state.logs, outcome.logKey ?? "logs.loseHp", {
          amount: actualLoss,
        }),
        records: {
          ...state.records,
          damageTaken: state.records.damageTaken + actualLoss,
        },
      };
    }
    case "restore_hp": {
      const requestedRecovery = resolveQuantity(outcome.amount);
      const nextHp = Math.min(
        state.player.maxHp,
        state.player.hp + requestedRecovery,
      );
      const actualRecovery = nextHp - state.player.hp;

      return {
        ...state,
        player: {
          ...state.player,
          hp: nextHp,
        },
        logs: actualRecovery
          ? appendLog(state.logs, outcome.logKey ?? "logs.rest", {
              hp: actualRecovery,
            })
          : appendLog(state.logs, "logs.restNoHp"),
      };
    }
    case "lose_hunger": {
      const amount = resolveQuantity(outcome.amount);
      const hungerResult = applyEventHungerLoss(
        state.player,
        amount,
        outcome.logKey,
      );

      return {
        ...state,
        player: hungerResult.player,
        logs: appendMessages(state.logs, hungerResult.messages),
      };
    }
    case "gain_hunger": {
      const amount = resolveQuantity(outcome.amount);
      const hungerResult = applyEventHungerRecovery(
        state.player,
        amount,
        outcome.logKey,
      );

      return {
        ...state,
        player: hungerResult.player,
        logs: appendMessages(state.logs, hungerResult.messages),
      };
    }
    case "nothing": {
      return {
        ...state,
        logs: appendLog(state.logs, outcome.logKey ?? "logs.nothing"),
      };
    }
  }
}

function startBattleFromEnemy(
  state: GameState,
  enemyId: string,
  logKey?: string,
): GameState {
  if (!state.player) {
    return state;
  }

  const enemyTemplate = getEnemyById(enemyId);

  if (!enemyTemplate) {
    return state;
  }

  const enemy = scaleEnemy(enemyTemplate, state.areaLevel, state.turn);
  const battleMessages = createBattleStartMessages(enemy, logKey);
  const battle = appendMessagesToBattle(
    createBattleState(state.player, enemy),
    battleMessages,
  );

  return {
    ...state,
    phase: "battle",
    currentEvent: null,
    battle,
    player: battle.player,
    logs: appendMessages(state.logs, battleMessages),
  };
}

function persistSnapshot(state: GameState): void {
  saveLanguagePreference(state.language);

  if (state.phase === "title" && state.player === null) {
    clearGameSave();
    return;
  }

  saveGameSave({
    version: state.version,
    phase: state.phase,
    language: state.language,
    player: state.player,
    turn: state.turn,
    areaLevel: state.areaLevel,
    logs: state.logs,
    currentEvent: state.currentEvent,
    battle: state.battle,
    records: state.records,
    lastUpdatedAt: state.lastUpdatedAt,
  });
}

function finalizeBattleState(
  state: GameState,
  battle: BattleState,
  messages: readonly BattleMessage[],
): GameState {
  let nextState: GameState = {
    ...state,
    phase: "battle",
    player: battle.player,
    battle,
    logs: appendMessages(state.logs, messages),
    currentEvent: null,
    lastUpdatedAt: Date.now(),
  };

  if (battle.status === "win") {
    const reward = applyBattleRewards(battle.player, battle.enemy);

    nextState = {
      ...nextState,
      phase: "idle",
      player: reward.player,
      battle: null,
      logs: appendMessages(nextState.logs, reward.messages),
      records: {
        ...nextState.records,
        goldCollected: nextState.records.goldCollected + battle.enemy.rewards.gold,
      },
      lastUpdatedAt: Date.now(),
    };
  } else if (battle.status === "lose") {
    nextState = {
      ...nextState,
      phase: "gameover",
      battle: null,
      logs: appendMessages(nextState.logs, [createBattleDefeatMessage(battle.enemy)]),
      lastUpdatedAt: Date.now(),
    };
    nextState = {
      ...nextState,
      logs: appendLog(nextState.logs, "logs.gameOver"),
      lastUpdatedAt: Date.now(),
    };
  } else if (battle.status === "escaped") {
    nextState = {
      ...nextState,
      phase: "idle",
      battle: null,
      lastUpdatedAt: Date.now(),
    };
  }

  return nextState;
}

function resolveBattleCycle(
  state: GameState,
  initialBattle: BattleState,
  initialMessages: readonly BattleMessage[],
): GameState {
  let battle = initialBattle;
  let messages = [...initialMessages];

  if (battle.status === "ongoing" && battle.turn === "enemy") {
    const enemyTurn = applyEnemyTurn(battle);
    battle = enemyTurn.battle;
    messages = [...messages, ...enemyTurn.messages];
  }

  return finalizeBattleState(state, battle, messages);
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...createBaseState("ko"),

  hydrateFromStorage: () => {
    const preferredLanguage = loadLanguagePreference();
    const save = loadGameSave();

    if (save) {
      set({
        ...save,
        language: save.language ?? preferredLanguage,
        isHydrated: true,
      });
      return;
    }

    set({
      ...createBaseState(preferredLanguage),
      isHydrated: true,
    });
  },

  setLanguage: (language) => {
    const current = snapshotFromStore(get());
    const nextState: GameState = {
      ...current,
      language,
      lastUpdatedAt: Date.now(),
    };

    set({
      language,
      lastUpdatedAt: nextState.lastUpdatedAt,
    });
    persistSnapshot(nextState);
  },

  startNewGame: () => {
    const current = snapshotFromStore(get());
    const player = createPlayer();
    const job = getJobById(player.jobId);
    const nextState: GameState = {
      version: SAVE_VERSION,
      phase: "idle",
      language: current.language,
      player,
      turn: 0,
      areaLevel: 1,
      logs: appendLog([], "logs.newGame", {
        job: job?.name ?? {
          ko: player.jobId,
          en: player.jobId,
        },
      }),
      currentEvent: null,
      battle: null,
      records: createEmptyRecords(),
      lastUpdatedAt: Date.now(),
      isHydrated: true,
    };

    set(nextState);
    persistSnapshot(nextState);
  },

  move: () => {
    const current = snapshotFromStore(get());

    if (!current.player || current.phase !== "idle") {
      return;
    }

    const nextTurn = current.turn + 1;
    const moveStateWithLog: GameState = {
      ...current,
      phase: "move",
      turn: nextTurn,
      areaLevel: computeAreaLevel(nextTurn),
      logs: appendLog(current.logs, "logs.move", {
        turn: nextTurn,
      }),
      records: {
        ...current.records,
        moves: current.records.moves + 1,
      },
      lastUpdatedAt: Date.now(),
    };
    const hungerResult = consumeMoveHunger(current.player);
    const moveState: GameState = {
      ...moveStateWithLog,
      player: hungerResult.player,
      logs: appendMessages(moveStateWithLog.logs, hungerResult.messages),
      lastUpdatedAt: Date.now(),
    };

    set(moveState);

    if (moveState.player && moveState.player.hp <= 0) {
      const gameOverState: GameState = {
        ...moveState,
        phase: "gameover",
        battle: null,
        currentEvent: null,
        logs: appendLog(moveState.logs, "logs.gameOver"),
        lastUpdatedAt: Date.now(),
      };

      set(gameOverState);
      persistSnapshot(gameOverState);
      return;
    }

    const event = pickWeighted(playableEvents);
    const eventState: GameState = {
      ...moveState,
      phase: "event",
      currentEvent: createActiveEvent(event),
      battle: null,
      lastUpdatedAt: Date.now(),
    };

    set(eventState);
    persistSnapshot(eventState);
  },

  rest: () => {
    const current = snapshotFromStore(get());

    if (!current.player || current.phase !== "idle") {
      return;
    }

    const recoveredHp = Math.min(6, current.player.maxHp - current.player.hp);
    const restState: GameState = {
      ...current,
      player: {
        ...current.player,
        hp: current.player.hp + recoveredHp,
      },
      logs: recoveredHp
        ? appendLog(current.logs, "logs.rest", {
            hp: recoveredHp,
          })
        : appendLog(current.logs, "logs.restNoHp"),
      records: {
        ...current.records,
        rests: current.records.rests + 1,
      },
      lastUpdatedAt: Date.now(),
    };
    const hungerResult = consumeRestHunger({
      ...current.player,
      hp: current.player.hp + recoveredHp,
    });
    let nextState: GameState = {
      ...restState,
      player: hungerResult.player,
      logs: appendMessages(restState.logs, hungerResult.messages),
      lastUpdatedAt: Date.now(),
    };

    if (nextState.player && nextState.player.hp <= 0) {
      nextState = {
        ...nextState,
        phase: "gameover",
        battle: null,
        currentEvent: null,
        logs: appendLog(nextState.logs, "logs.gameOver"),
        lastUpdatedAt: Date.now(),
      };
    }

    set(nextState);
    persistSnapshot(nextState);
  },

  openInventory: () => {
    const current = snapshotFromStore(get());

    if (!current.player || current.phase !== "idle") {
      return;
    }

    const nextState: GameState = {
      ...current,
      phase: "inventory",
      lastUpdatedAt: Date.now(),
    };

    set(nextState);
    persistSnapshot(nextState);
  },

  openSkillManagement: () => {
    const current = snapshotFromStore(get());

    if (!current.player || current.phase !== "idle") {
      return;
    }

    const nextState: GameState = {
      ...current,
      phase: "skills",
      player: {
        ...current.player,
        skillIds: normalizeOwnedSkillIds(current.player.skillIds),
        equippedSkillIds: normalizeEquippedSkillIds(
          current.player.skillIds,
          current.player.equippedSkillIds,
        ),
      },
      lastUpdatedAt: Date.now(),
    };

    set(nextState);
    persistSnapshot(nextState);
  },

  backToIdle: () => {
    const current = snapshotFromStore(get());

    if (
      !current.player ||
      (current.phase !== "inventory" && current.phase !== "skills")
    ) {
      return;
    }

    const nextState: GameState = {
      ...current,
      phase: "idle",
      lastUpdatedAt: Date.now(),
    };

    set(nextState);
    persistSnapshot(nextState);
  },

  useInventoryItem: (inventoryIndex) => {
    const current = snapshotFromStore(get());

    if (!current.player || current.phase !== "inventory") {
      return;
    }

    const resolution = applyInventoryItemUse(current.player, inventoryIndex);

    if (resolution.messages.length === 0) {
      return;
    }

    const nextState: GameState = {
      ...current,
      player: resolution.player,
      logs: appendMessages(current.logs, resolution.messages),
      lastUpdatedAt: Date.now(),
    };

    set(nextState);
    persistSnapshot(nextState);
  },

  toggleInventoryEquipment: (inventoryIndex) => {
    const current = snapshotFromStore(get());

    if (!current.player || current.phase !== "inventory") {
      return;
    }

    const resolution = toggleInventoryEquipmentEntry(current.player, inventoryIndex);

    if (resolution.messages.length === 0) {
      return;
    }

    const nextState: GameState = {
      ...current,
      player: resolution.player,
      logs: appendMessages(current.logs, resolution.messages),
      lastUpdatedAt: Date.now(),
    };

    set(nextState);
    persistSnapshot(nextState);
  },

  toggleSkillEquip: (skillId) => {
    const current = snapshotFromStore(get());

    if (!current.player || current.phase !== "skills") {
      return;
    }

    const ownedSkillIds = normalizeOwnedSkillIds(current.player.skillIds);

    if (!ownedSkillIds.includes(skillId)) {
      return;
    }

    const equippedSkillIds = normalizeEquippedSkillIds(
      ownedSkillIds,
      current.player.equippedSkillIds,
    );
    const skill = getSkillById(skillId);
    const skillName = skill?.name ?? {
      ko: skillId,
      en: skillId,
    };

    if (isMandatoryBattleSkill(skillId)) {
      const nextState: GameState = {
        ...current,
        player: {
          ...current.player,
          skillIds: ownedSkillIds,
          equippedSkillIds,
        },
        logs: appendLog(current.logs, "logs.skillLocked", {
          skill: skillName,
        }),
        lastUpdatedAt: Date.now(),
      };

      set(nextState);
      persistSnapshot(nextState);
      return;
    }

    if (equippedSkillIds.includes(skillId)) {
      const nextState: GameState = {
        ...current,
        player: {
          ...current.player,
          skillIds: ownedSkillIds,
          equippedSkillIds: normalizeEquippedSkillIds(
            ownedSkillIds,
            equippedSkillIds.filter((equippedSkillId) => equippedSkillId !== skillId),
          ),
        },
        logs: appendLog(current.logs, "logs.skillUnequipped", {
          skill: skillName,
        }),
        lastUpdatedAt: Date.now(),
      };

      set(nextState);
      persistSnapshot(nextState);
      return;
    }

    if (getOptionalEquippedSkillCount(equippedSkillIds) >= MAX_OPTIONAL_BATTLE_SKILLS) {
      const nextState: GameState = {
        ...current,
        player: {
          ...current.player,
          skillIds: ownedSkillIds,
          equippedSkillIds,
        },
        logs: appendLog(current.logs, "logs.skillEquipLimit", {
          limit: MAX_OPTIONAL_BATTLE_SKILLS,
        }),
        lastUpdatedAt: Date.now(),
      };

      set(nextState);
      persistSnapshot(nextState);
      return;
    }

    const nextState: GameState = {
      ...current,
      player: {
        ...current.player,
        skillIds: ownedSkillIds,
        equippedSkillIds: normalizeEquippedSkillIds(ownedSkillIds, [
          ...equippedSkillIds,
          skillId,
        ]),
      },
      logs: appendLog(current.logs, "logs.skillEquipped", {
        skill: skillName,
      }),
      lastUpdatedAt: Date.now(),
    };

    set(nextState);
    persistSnapshot(nextState);
  },

  resolveEventOption: (optionId) => {
    const current = snapshotFromStore(get());

    if (!current.player || !current.currentEvent || current.phase !== "event") {
      return;
    }

    const option = current.currentEvent.options.find(
      (eventOption) => eventOption.id === optionId,
    );

    if (!option) {
      return;
    }

    let nextState: GameState = {
      ...current,
      phase: "idle",
      currentEvent: null,
      battle: null,
      records: {
        ...current.records,
        eventsResolved: current.records.eventsResolved + 1,
      },
      lastUpdatedAt: Date.now(),
    };

    for (const outcome of option.outcomes) {
      if (!nextState.player || nextState.player.hp <= 0) {
        break;
      }

      if (outcome.kind === "start_battle") {
        nextState = startBattleFromEnemy(
          nextState,
          outcome.enemyId,
          outcome.logKey,
        );
        break;
      } else {
        nextState = applyNonBattleOutcome(nextState, outcome);
      }
    }

    if (nextState.phase !== "battle" && nextState.player && nextState.player.hp <= 0) {
      nextState = {
        ...nextState,
        phase: "gameover",
        battle: null,
        logs: appendLog(nextState.logs, "logs.gameOver"),
        lastUpdatedAt: Date.now(),
      };
    }

    set(nextState);
    persistSnapshot(nextState);
  },

  useBattleSkill: (skillId) => {
    const current = snapshotFromStore(get());

    if (
      current.phase !== "battle" ||
      !current.battle ||
      current.battle.status !== "ongoing" ||
      current.battle.turn !== "player"
    ) {
      return;
    }

    const resolution = applyPlayerSkillAction(current.battle, skillId);

    if (resolution.messages.length === 0) {
      return;
    }

    const nextState = resolveBattleCycle(
      current,
      resolution.battle,
      resolution.messages,
    );

    set(nextState);
    persistSnapshot(nextState);
  },

  useBattleItem: (itemId) => {
    const current = snapshotFromStore(get());

    if (
      current.phase !== "battle" ||
      !current.battle ||
      current.battle.status !== "ongoing" ||
      current.battle.turn !== "player"
    ) {
      return;
    }

    const resolution = applyBattleItemAction(current.battle, itemId);

    if (resolution.messages.length === 0) {
      return;
    }

    const nextState = resolveBattleCycle(
      current,
      resolution.battle,
      resolution.messages,
    );

    set(nextState);
    persistSnapshot(nextState);
  },

  attemptEscape: () => {
    const current = snapshotFromStore(get());

    if (
      current.phase !== "battle" ||
      !current.battle ||
      current.battle.status !== "ongoing" ||
      current.battle.turn !== "player"
    ) {
      return;
    }

    const resolution = applyEscapeAction(current.battle);
    const nextState = resolveBattleCycle(
      current,
      resolution.battle,
      resolution.messages,
    );

    set(nextState);
    persistSnapshot(nextState);
  },

  resetSave: () => {
    const current = snapshotFromStore(get());
    const nextState: GameState = {
      ...createBaseState(current.language),
      logs: appendLog([], "logs.resetSave"),
      isHydrated: true,
      lastUpdatedAt: Date.now(),
    };

    clearGameSave();
    saveLanguagePreference(current.language);
    set(nextState);
  },
}));
