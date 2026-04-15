import type { EnemyDefinition } from "../../types/game";
import { enemyContentEntries } from "./generated";
import { createContentMap, ensureUniqueIds } from "./normalize";
import { validateEnemyDefinitions } from "./schemas";

const loadedEnemies = ensureUniqueIds(
  "enemies",
  validateEnemyDefinitions(enemyContentEntries),
);
const enemiesById = createContentMap<EnemyDefinition>(loadedEnemies);

export const enemies: readonly EnemyDefinition[] = loadedEnemies;

export function getEnemyById(enemyId: string): EnemyDefinition | undefined {
  return enemiesById.get(enemyId);
}
