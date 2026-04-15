export type LanguageCode = "ko" | "en";
export type HungerState = "normal" | "warning" | "danger" | "starving";

export type GamePhase =
  | "title"
  | "idle"
  | "inventory"
  | "skills"
  | "move"
  | "event"
  | "battle"
  | "gameover";

export interface LocalizedText {
  ko: string;
  en: string;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
  durability?: number;
  equipped?: boolean;
}

export interface JobDefinition {
  id: string;
  isDefault?: boolean;
  name: LocalizedText;
  description: LocalizedText;
  baseStats: {
    maxHp: number;
    attack: number;
    defense: number;
  };
  startingGold: number;
  startingSkillIds: string[];
  startingInventory: InventoryEntry[];
}

export interface SkillDefinition {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  type: "attack" | "heal" | "buff";
  target: "self" | "enemy";
  power: number;
  critChance?: number;
}

export interface ItemDefinition {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  category: "consumable" | "resource" | "utility" | "weapon" | "armor";
  maxStack: number;
  battleEffect?: {
    type: "recover";
    hp?: number;
    hunger?: number;
  };
  equipment?: {
    slot: "weapon" | "armor";
    power: number;
    maxDurability: number;
    durabilityLoss: number;
  };
}

export interface EnemyDefinition {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  level: number;
  baseStats: {
    maxHp: number;
    attack: number;
    defense: number;
  };
  skillIds: string[];
  rewards: {
    exp: QuantityValue;
    gold: QuantityValue;
  };
}

export interface RandomRange {
  min: number;
  max: number;
}

export type QuantityValue = number | RandomRange;

export type GameEventType =
  | "find_item"
  | "gain_gold"
  | "lose_hp"
  | "nothing"
  | "choice"
  | "combat";

export type EventOutcome =
  | {
      kind: "gain_item";
      itemId: string;
      amount: QuantityValue;
      logKey?: string;
    }
  | {
      kind: "lose_item";
      itemId: string;
      amount: QuantityValue;
      logKey?: string;
    }
  | {
      kind: "gain_gold";
      amount: QuantityValue;
      logKey?: string;
    }
  | {
      kind: "lose_hp";
      amount: QuantityValue;
      logKey?: string;
    }
  | {
      kind: "restore_hp";
      amount: QuantityValue;
      logKey?: string;
    }
  | {
      kind: "lose_hunger";
      amount: QuantityValue;
      logKey?: string;
    }
  | {
      kind: "gain_hunger";
      amount: QuantityValue;
      logKey?: string;
    }
  | {
      kind: "nothing";
      logKey?: string;
    }
  | {
      kind: "start_battle";
      enemyId: string;
      logKey?: string;
    };

export interface EventOptionDefinition {
  id: string;
  label: LocalizedText;
  description?: LocalizedText;
  outcomes: EventOutcome[];
}

export interface EventDefinition {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  type: GameEventType;
  weight: number;
  pool: "safe" | "combat";
  options: EventOptionDefinition[];
}

export interface ActiveEventState {
  eventId: string;
  title: LocalizedText;
  description: LocalizedText;
  type: GameEventType;
  options: EventOptionDefinition[];
}

export interface PlayerState {
  id: string;
  name: string;
  jobId: string;
  level: number;
  exp: number;
  hp: number;
  maxHp: number;
  hunger: number;
  maxHunger: number;
  attack: number;
  defense: number;
  gold: number;
  skillIds: string[];
  equippedSkillIds: string[];
  inventory: InventoryEntry[];
}

export interface EnemyInstance {
  id: string;
  templateId: string;
  name: LocalizedText;
  description: LocalizedText;
  level: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  skillIds: string[];
  rewards: {
    exp: number;
    gold: number;
  };
}

export type BattleTurn = "player" | "enemy";

export type BattleStatus = "ongoing" | "win" | "lose" | "escaped";

export interface BattleState {
  player: PlayerState;
  enemy: EnemyInstance;
  turn: BattleTurn;
  logs: LogEntry[];
  status: BattleStatus;
  playerGuard: number;
}

export type LogValue = string | number | LocalizedText;

export interface LogEntry {
  id: string;
  key: string;
  params?: Record<string, LogValue>;
  createdAt: number;
}

export interface RunRecord {
  moves: number;
  rests: number;
  eventsResolved: number;
  itemsFound: number;
  goldCollected: number;
  damageTaken: number;
}

export interface GameSaveData {
  version: number;
  phase: GamePhase;
  language: LanguageCode;
  player: PlayerState | null;
  turn: number;
  areaLevel: number;
  logs: LogEntry[];
  currentEvent: ActiveEventState | null;
  battle: BattleState | null;
  records: RunRecord;
  lastUpdatedAt: number;
}

export interface GameState extends GameSaveData {
  isHydrated: boolean;
}
