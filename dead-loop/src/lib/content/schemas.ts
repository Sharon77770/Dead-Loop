import type {
  EnemyDefinition,
  EventDefinition,
  EventOptionDefinition,
  EventOutcome,
  InventoryEntry,
  ItemDefinition,
  JobDefinition,
  LocalizedText,
  QuantityValue,
  SkillDefinition,
} from "../../types/game";

type UnknownRecord = Record<string, unknown>;

export class ContentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentValidationError";
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null;
}

function assertCondition(
  condition: boolean,
  message: string,
): asserts condition {
  if (!condition) {
    throw new ContentValidationError(message);
  }
}

function readRecord(value: unknown, path: string): UnknownRecord {
  assertCondition(isRecord(value), `${path} must be an object.`);

  return value;
}

function readString(value: unknown, path: string): string {
  assertCondition(typeof value === "string", `${path} must be a string.`);
  assertCondition(value.trim().length > 0, `${path} must not be empty.`);

  return value;
}

function readBoolean(value: unknown, path: string): boolean {
  assertCondition(typeof value === "boolean", `${path} must be a boolean.`);

  return value;
}

function readNumber(value: unknown, path: string): number {
  assertCondition(
    typeof value === "number" && Number.isFinite(value),
    `${path} must be a finite number.`,
  );

  return value;
}

function readInteger(
  value: unknown,
  path: string,
  minimum = 0,
): number {
  const number = readNumber(value, path);
  assertCondition(Number.isInteger(number), `${path} must be an integer.`);
  assertCondition(number >= minimum, `${path} must be at least ${minimum}.`);

  return number;
}

function readStringArray(value: unknown, path: string): string[] {
  assertCondition(Array.isArray(value), `${path} must be an array.`);

  return value.map((entry, index) =>
    readString(entry, `${path}[${index}]`),
  );
}

function readLocalizedText(value: unknown, path: string): LocalizedText {
  const record = readRecord(value, path);

  return {
    ko: readString(record.ko, `${path}.ko`),
    en: readString(record.en, `${path}.en`),
  };
}

function readQuantityValue(value: unknown, path: string): QuantityValue {
  if (typeof value === "number") {
    return readInteger(value, path, 0);
  }

  const record = readRecord(value, path);
  const min = readInteger(record.min, `${path}.min`, 0);
  const max = readInteger(record.max, `${path}.max`, min);

  return {
    min,
    max,
  };
}

function readInventoryEntry(value: unknown, path: string): InventoryEntry {
  const record = readRecord(value, path);

  return {
    itemId: readString(record.itemId, `${path}.itemId`),
    quantity: readInteger(record.quantity, `${path}.quantity`, 1),
    durability:
      record.durability === undefined
        ? undefined
        : readInteger(record.durability, `${path}.durability`, 0),
    equipped:
      record.equipped === undefined
        ? undefined
        : readBoolean(record.equipped, `${path}.equipped`),
  };
}

function readItemBattleEffect(
  value: unknown,
  path: string,
): ItemDefinition["battleEffect"] {
  const record = readRecord(value, path);
  const type = readString(record.type, `${path}.type`);
  assertCondition(type === "recover", `${path}.type must be "recover".`);

  const hp =
    record.hp === undefined
      ? undefined
      : readInteger(record.hp, `${path}.hp`, 0);
  const hunger =
    record.hunger === undefined
      ? undefined
      : readInteger(record.hunger, `${path}.hunger`, 0);

  assertCondition(
    (hp ?? 0) > 0 || (hunger ?? 0) > 0,
    `${path} must restore hp, hunger, or both.`,
  );

  return {
    type: "recover",
    hp,
    hunger,
  };
}

function readEquipment(
  value: unknown,
  path: string,
): ItemDefinition["equipment"] {
  const record = readRecord(value, path);
  const slot = readString(record.slot, `${path}.slot`);
  assertCondition(
    slot === "weapon" || slot === "armor",
    `${path}.slot must be "weapon" or "armor".`,
  );

  return {
    slot,
    power: readInteger(record.power, `${path}.power`, 1),
    maxDurability: readInteger(record.maxDurability, `${path}.maxDurability`, 1),
    durabilityLoss: readInteger(record.durabilityLoss, `${path}.durabilityLoss`, 1),
  };
}

function readEventOutcome(value: unknown, path: string): EventOutcome {
  const record = readRecord(value, path);
  const kind = readString(record.kind, `${path}.kind`);
  const logKey =
    record.logKey === undefined
      ? undefined
      : readString(record.logKey, `${path}.logKey`);

  switch (kind) {
    case "gain_item":
    case "lose_item":
      return {
        kind,
        itemId: readString(record.itemId, `${path}.itemId`),
        amount: readQuantityValue(record.amount, `${path}.amount`),
        logKey,
      };
    case "gain_gold":
    case "lose_hp":
    case "restore_hp":
    case "gain_hunger":
    case "lose_hunger":
      return {
        kind,
        amount: readQuantityValue(record.amount, `${path}.amount`),
        logKey,
      };
    case "nothing":
      return {
        kind,
        logKey,
      };
    case "start_battle":
      return {
        kind,
        enemyId: readString(record.enemyId, `${path}.enemyId`),
        logKey,
      };
    default:
      throw new ContentValidationError(`${path}.kind has unsupported value "${kind}".`);
  }
}

function readEventOption(
  value: unknown,
  path: string,
): EventOptionDefinition {
  const record = readRecord(value, path);
  const rawEffects = record.effects;

  assertCondition(Array.isArray(rawEffects), `${path}.effects must be an array.`);
  assertCondition(rawEffects.length > 0, `${path}.effects must not be empty.`);

  return {
    id: readString(record.id, `${path}.id`),
    label: readLocalizedText(record.label, `${path}.label`),
    description:
      record.description === undefined
        ? undefined
        : readLocalizedText(record.description, `${path}.description`),
    outcomes: rawEffects.map((effect, index) =>
      readEventOutcome(effect, `${path}.effects[${index}]`),
    ),
  };
}

export function validateJobDefinitions(entries: readonly unknown[]): JobDefinition[] {
  return entries.map((entry, index) => {
    const path = `jobs[${index}]`;
    const record = readRecord(entry, path);
    const rawStartingInventory = record.startingInventory;

    assertCondition(
      Array.isArray(rawStartingInventory),
      `${path}.startingInventory must be an array.`,
    );

    return {
      id: readString(record.id, `${path}.id`),
      isDefault:
        record.isDefault === undefined
          ? undefined
          : readBoolean(record.isDefault, `${path}.isDefault`),
      name: readLocalizedText(record.name, `${path}.name`),
      description: readLocalizedText(record.description, `${path}.description`),
      baseStats: {
        maxHp: readInteger(record.baseStats && readRecord(record.baseStats, `${path}.baseStats`).maxHp, `${path}.baseStats.maxHp`, 1),
        attack: readInteger(readRecord(record.baseStats, `${path}.baseStats`).attack, `${path}.baseStats.attack`, 0),
        defense: readInteger(readRecord(record.baseStats, `${path}.baseStats`).defense, `${path}.baseStats.defense`, 0),
      },
      startingGold: readInteger(record.startingGold, `${path}.startingGold`, 0),
      startingSkillIds: readStringArray(record.startingSkillIds, `${path}.startingSkillIds`),
      startingInventory: rawStartingInventory.map((inventoryEntry, inventoryIndex) =>
        readInventoryEntry(
          inventoryEntry,
          `${path}.startingInventory[${inventoryIndex}]`,
        ),
      ),
    };
  });
}

export function validateSkillDefinitions(
  entries: readonly unknown[],
): SkillDefinition[] {
  return entries.map((entry, index) => {
    const path = `skills[${index}]`;
    const record = readRecord(entry, path);
    const type = readString(record.type, `${path}.type`);
    const target = readString(record.target, `${path}.target`);

    assertCondition(
      type === "attack" || type === "heal" || type === "buff",
      `${path}.type must be "attack", "heal", or "buff".`,
    );
    assertCondition(
      target === "self" || target === "enemy",
      `${path}.target must be "self" or "enemy".`,
    );

    const critChance =
      record.critChance === undefined
        ? undefined
        : readNumber(record.critChance, `${path}.critChance`);

    if (critChance !== undefined) {
      assertCondition(
        critChance >= 0 && critChance <= 1,
        `${path}.critChance must be between 0 and 1.`,
      );
    }

    return {
      id: readString(record.id, `${path}.id`),
      name: readLocalizedText(record.name, `${path}.name`),
      description: readLocalizedText(record.description, `${path}.description`),
      type,
      target,
      power: readInteger(record.power, `${path}.power`, 0),
      critChance,
    };
  });
}

export function validateItemDefinitions(entries: readonly unknown[]): ItemDefinition[] {
  return entries.map((entry, index) => {
    const path = `items[${index}]`;
    const record = readRecord(entry, path);
    const category = readString(record.category, `${path}.category`);

    assertCondition(
      category === "consumable" ||
        category === "resource" ||
        category === "utility" ||
        category === "weapon" ||
        category === "armor",
      `${path}.category has unsupported value "${category}".`,
    );

    const battleEffect =
      record.battleEffect === undefined
        ? undefined
        : readItemBattleEffect(record.battleEffect, `${path}.battleEffect`);
    const equipment =
      record.equipment === undefined
        ? undefined
        : readEquipment(record.equipment, `${path}.equipment`);

    if (battleEffect) {
      assertCondition(
        category === "consumable",
        `${path}.battleEffect can only be used on consumable items.`,
      );
    }

    if (equipment) {
      assertCondition(
        category === equipment.slot,
        `${path}.category must match equipment slot "${equipment.slot}".`,
      );
      assertCondition(
        readInteger(record.maxStack, `${path}.maxStack`, 1) === 1,
        `${path}.maxStack must be 1 for equipment items.`,
      );
    }

    return {
      id: readString(record.id, `${path}.id`),
      name: readLocalizedText(record.name, `${path}.name`),
      description: readLocalizedText(record.description, `${path}.description`),
      category,
      maxStack: readInteger(record.maxStack, `${path}.maxStack`, 1),
      battleEffect,
      equipment,
    };
  });
}

export function validateEnemyDefinitions(
  entries: readonly unknown[],
): EnemyDefinition[] {
  return entries.map((entry, index) => {
    const path = `enemies[${index}]`;
    const record = readRecord(entry, path);
    const rawRewards = readRecord(record.rewards, `${path}.rewards`);
    const rawBaseStats = readRecord(record.baseStats, `${path}.baseStats`);

    return {
      id: readString(record.id, `${path}.id`),
      name: readLocalizedText(record.name, `${path}.name`),
      description: readLocalizedText(record.description, `${path}.description`),
      level: readInteger(record.level, `${path}.level`, 1),
      baseStats: {
        maxHp: readInteger(rawBaseStats.maxHp, `${path}.baseStats.maxHp`, 1),
        attack: readInteger(rawBaseStats.attack, `${path}.baseStats.attack`, 0),
        defense: readInteger(rawBaseStats.defense, `${path}.baseStats.defense`, 0),
      },
      skillIds: readStringArray(record.skillIds, `${path}.skillIds`),
      rewards: {
        exp: readQuantityValue(rawRewards.exp, `${path}.rewards.exp`),
        gold: readQuantityValue(rawRewards.gold, `${path}.rewards.gold`),
      },
    };
  });
}

export function validateEventDefinitions(
  entries: readonly unknown[],
): EventDefinition[] {
  return entries.map((entry, index) => {
    const path = `events[${index}]`;
    const record = readRecord(entry, path);
    const type = readString(record.type, `${path}.type`);
    const pool = readString(record.pool, `${path}.pool`);
    const rawOptions = record.options;

    assertCondition(
      type === "find_item" ||
        type === "gain_gold" ||
        type === "lose_hp" ||
        type === "nothing" ||
        type === "choice" ||
        type === "combat",
      `${path}.type has unsupported value "${type}".`,
    );
    assertCondition(
      pool === "safe" || pool === "combat",
      `${path}.pool must be "safe" or "combat".`,
    );
    assertCondition(Array.isArray(rawOptions), `${path}.options must be an array.`);
    assertCondition(rawOptions.length > 0, `${path}.options must not be empty.`);

    return {
      id: readString(record.id, `${path}.id`),
      title: readLocalizedText(record.title, `${path}.title`),
      description: readLocalizedText(record.description, `${path}.description`),
      type,
      weight: readInteger(record.weight, `${path}.weight`, 0),
      pool,
      options: rawOptions.map((option, optionIndex) =>
        readEventOption(option, `${path}.options[${optionIndex}]`),
      ),
    };
  });
}
