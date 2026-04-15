import { resolveQuantity } from "./random";
import type { EnemyDefinition, EnemyInstance } from "../types/game";

export function scaleEnemy(
  template: EnemyDefinition,
  areaLevel: number,
  turn: number,
): EnemyInstance {
  const scaledLevel = Math.max(
    template.level,
    areaLevel + Math.floor(turn / 4),
  );
  const levelDelta = Math.max(0, scaledLevel - template.level);
  const maxHp = template.baseStats.maxHp + levelDelta * 4 + areaLevel;
  const attack = template.baseStats.attack + Math.floor(levelDelta / 2) + 1;
  const defense = template.baseStats.defense + Math.floor(levelDelta / 3);

  return {
    id: `${template.id}-${turn}-${Date.now()}`,
    templateId: template.id,
    name: template.name,
    description: template.description,
    level: scaledLevel,
    hp: maxHp,
    maxHp,
    attack,
    defense,
    skillIds: [...template.skillIds],
    rewards: {
      exp: resolveQuantity(template.rewards.exp) + levelDelta * 2,
      gold: resolveQuantity(template.rewards.gold) + areaLevel - 1,
    },
  };
}
