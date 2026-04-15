import type {
  ActiveEventState,
  BattleState,
  GameSaveData,
  LanguageCode,
  LocalizedText,
  LogEntry,
  LogValue,
  PlayerState,
  RunRecord,
} from "../types/game";

export const SAVE_VERSION = 4;

const SAVE_KEY = "dead-loop:save";
const LANGUAGE_KEY = "dead-loop:language";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isLanguageCode(value: unknown): value is LanguageCode {
  return value === "ko" || value === "en";
}

function isLocalizedText(value: unknown): value is LocalizedText {
  return (
    isRecord(value) &&
    typeof value.ko === "string" &&
    typeof value.en === "string"
  );
}

function isLogValue(value: unknown): value is LogValue {
  return (
    typeof value === "string" ||
    typeof value === "number" ||
    isLocalizedText(value)
  );
}

function isLogEntry(value: unknown): value is LogEntry {
  if (!isRecord(value)) {
    return false;
  }

  const params = value.params;

  if (
    typeof value.id !== "string" ||
    typeof value.key !== "string" ||
    typeof value.createdAt !== "number"
  ) {
    return false;
  }

  if (params === undefined) {
    return true;
  }

  if (!isRecord(params)) {
    return false;
  }

  return Object.values(params).every((entry) => isLogValue(entry));
}

function isInventoryEntry(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.itemId === "string" &&
    typeof value.quantity === "number" &&
    (value.durability === undefined || typeof value.durability === "number") &&
    (value.equipped === undefined || typeof value.equipped === "boolean")
  );
}

function isPlayerState(value: unknown): value is PlayerState {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.jobId === "string" &&
    typeof value.level === "number" &&
    typeof value.exp === "number" &&
    typeof value.hp === "number" &&
    typeof value.maxHp === "number" &&
    typeof value.hunger === "number" &&
    typeof value.maxHunger === "number" &&
    typeof value.attack === "number" &&
    typeof value.defense === "number" &&
    typeof value.gold === "number" &&
    Array.isArray(value.skillIds) &&
    value.skillIds.every((entry) => typeof entry === "string") &&
    Array.isArray(value.equippedSkillIds) &&
    value.equippedSkillIds.every((entry) => typeof entry === "string") &&
    Array.isArray(value.inventory) &&
    value.inventory.every((entry) => isInventoryEntry(entry))
  );
}

function isActiveEventState(value: unknown): value is ActiveEventState {
  return (
    isRecord(value) &&
    typeof value.eventId === "string" &&
    isLocalizedText(value.title) &&
    isLocalizedText(value.description) &&
    Array.isArray(value.options)
  );
}

function isEnemyInstance(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.templateId === "string" &&
    isLocalizedText(value.name) &&
    isLocalizedText(value.description) &&
    typeof value.level === "number" &&
    typeof value.hp === "number" &&
    typeof value.maxHp === "number" &&
    typeof value.attack === "number" &&
    typeof value.defense === "number" &&
    Array.isArray(value.skillIds) &&
    value.skillIds.every((entry) => typeof entry === "string") &&
    isRecord(value.rewards) &&
    typeof value.rewards.exp === "number" &&
    typeof value.rewards.gold === "number"
  );
}

function isBattleState(value: unknown): value is BattleState {
  return (
    isRecord(value) &&
    isPlayerState(value.player) &&
    isEnemyInstance(value.enemy) &&
    (value.turn === "player" || value.turn === "enemy") &&
    typeof value.playerGuard === "number" &&
    Array.isArray(value.logs) &&
    value.logs.every((entry) => isLogEntry(entry)) &&
    (value.status === "ongoing" ||
      value.status === "win" ||
      value.status === "lose" ||
      value.status === "escaped")
  );
}

function isRunRecord(value: unknown): value is RunRecord {
  return (
    isRecord(value) &&
    typeof value.moves === "number" &&
    typeof value.rests === "number" &&
    typeof value.eventsResolved === "number" &&
    typeof value.itemsFound === "number" &&
    typeof value.goldCollected === "number" &&
    typeof value.damageTaken === "number"
  );
}

function isGameSaveData(value: unknown): value is GameSaveData {
  return (
    isRecord(value) &&
    typeof value.version === "number" &&
    typeof value.phase === "string" &&
    isLanguageCode(value.language) &&
    (value.player === null || isPlayerState(value.player)) &&
    typeof value.turn === "number" &&
    typeof value.areaLevel === "number" &&
    Array.isArray(value.logs) &&
    value.logs.every((entry) => isLogEntry(entry)) &&
    (value.currentEvent === null || isActiveEventState(value.currentEvent)) &&
    (value.battle === null || isBattleState(value.battle)) &&
    isRunRecord(value.records) &&
    typeof value.lastUpdatedAt === "number"
  );
}

function parseStoredJson(value: string | null): unknown {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

export function loadGameSave(): GameSaveData | null {
  if (!isBrowser()) {
    return null;
  }

  const parsed = parseStoredJson(window.localStorage.getItem(SAVE_KEY));

  if (!isGameSaveData(parsed)) {
    return null;
  }

  if (parsed.version !== SAVE_VERSION) {
    return null;
  }

  return parsed;
}

export function saveGameSave(save: GameSaveData): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

export function clearGameSave(): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(SAVE_KEY);
}

export function loadLanguagePreference(): LanguageCode {
  if (!isBrowser()) {
    return "ko";
  }

  const value = window.localStorage.getItem(LANGUAGE_KEY);

  return isLanguageCode(value) ? value : "ko";
}

export function saveLanguagePreference(language: LanguageCode): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(LANGUAGE_KEY, language);
}
