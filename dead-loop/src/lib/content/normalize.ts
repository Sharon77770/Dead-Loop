import type {
  EnemyDefinition,
  EventDefinition,
  EventOutcome,
  ItemDefinition,
  JobDefinition,
  SkillDefinition,
} from "../../types/game";
import { ContentValidationError } from "./schemas";

interface ContentRegistryInput {
  jobs: readonly JobDefinition[];
  skills: readonly SkillDefinition[];
  items: readonly ItemDefinition[];
  enemies: readonly EnemyDefinition[];
  events: readonly EventDefinition[];
}

export function ensureUniqueIds<T extends { id: string }>(
  label: string,
  entries: readonly T[],
): T[] {
  const seen = new Set<string>();

  for (const entry of entries) {
    if (seen.has(entry.id)) {
      throw new ContentValidationError(
        `${label} contains duplicate id "${entry.id}".`,
      );
    }

    seen.add(entry.id);
  }

  return [...entries];
}

export function createContentMap<T extends { id: string }>(
  entries: readonly T[],
): Map<string, T> {
  return new Map(entries.map((entry) => [entry.id, entry]));
}

export function resolveDefaultJobId(
  jobs: readonly JobDefinition[],
): string {
  if (jobs.length === 0) {
    throw new ContentValidationError("At least one job is required.");
  }

  const defaultJobs = jobs.filter((job) => job.isDefault);

  if (defaultJobs.length > 1) {
    throw new ContentValidationError(
      `Only one job can set "isDefault": found ${defaultJobs.length}.`,
    );
  }

  return defaultJobs[0]?.id ?? jobs[0].id;
}

function validateEventOutcomeReferences(
  eventId: string,
  outcome: EventOutcome,
  itemIds: Set<string>,
  enemyIds: Set<string>,
) {
  switch (outcome.kind) {
    case "gain_item":
    case "lose_item":
      if (!itemIds.has(outcome.itemId)) {
        throw new ContentValidationError(
          `Event "${eventId}" references missing item "${outcome.itemId}".`,
        );
      }
      return;
    case "start_battle":
      if (!enemyIds.has(outcome.enemyId)) {
        throw new ContentValidationError(
          `Event "${eventId}" references missing enemy "${outcome.enemyId}".`,
        );
      }
      return;
    default:
      return;
  }
}

export function validateContentReferences({
  jobs,
  skills,
  items,
  enemies,
  events,
}: ContentRegistryInput): void {
  const skillIds = new Set(skills.map((skill) => skill.id));
  const itemIds = new Set(items.map((item) => item.id));
  const enemyIds = new Set(enemies.map((enemy) => enemy.id));

  for (const job of jobs) {
    for (const skillId of job.startingSkillIds) {
      if (!skillIds.has(skillId)) {
        throw new ContentValidationError(
          `Job "${job.id}" references missing skill "${skillId}".`,
        );
      }
    }

    for (const inventoryEntry of job.startingInventory) {
      const item = items.find((entry) => entry.id === inventoryEntry.itemId);

      if (!item) {
        throw new ContentValidationError(
          `Job "${job.id}" references missing item "${inventoryEntry.itemId}" in startingInventory.`,
        );
      }

      if ((inventoryEntry.equipped || inventoryEntry.durability !== undefined) && !item.equipment) {
        throw new ContentValidationError(
          `Job "${job.id}" uses equipment-only fields on non-equipment item "${inventoryEntry.itemId}".`,
        );
      }

      if (item.equipment && inventoryEntry.quantity !== 1) {
        throw new ContentValidationError(
          `Job "${job.id}" must give equipment item "${inventoryEntry.itemId}" with quantity 1.`,
        );
      }
    }
  }

  for (const enemy of enemies) {
    for (const skillId of enemy.skillIds) {
      if (!skillIds.has(skillId)) {
        throw new ContentValidationError(
          `Enemy "${enemy.id}" references missing skill "${skillId}".`,
        );
      }
    }
  }

  for (const event of events) {
    for (const option of event.options) {
      for (const outcome of option.outcomes) {
        validateEventOutcomeReferences(event.id, outcome, itemIds, enemyIds);
      }
    }
  }
}
