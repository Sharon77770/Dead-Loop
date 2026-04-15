import type { PlayerState } from "../types/game";

export const BASIC_ATTACK_SKILL_ID = "basic_attack";
export const BASIC_DEFENSE_SKILL_ID = "basic_defense";

export const MANDATORY_BATTLE_SKILL_IDS = [
  BASIC_ATTACK_SKILL_ID,
  BASIC_DEFENSE_SKILL_ID,
] as const;

export const MAX_OPTIONAL_BATTLE_SKILLS = 4;

export function isMandatoryBattleSkill(skillId: string): boolean {
  return MANDATORY_BATTLE_SKILL_IDS.includes(
    skillId as (typeof MANDATORY_BATTLE_SKILL_IDS)[number],
  );
}

export function normalizeOwnedSkillIds(skillIds: readonly string[]): string[] {
  const uniqueSkillIds = Array.from(new Set(skillIds));
  const optionalSkillIds = uniqueSkillIds.filter(
    (skillId) => !isMandatoryBattleSkill(skillId),
  );

  return [...MANDATORY_BATTLE_SKILL_IDS, ...optionalSkillIds];
}

export function normalizeEquippedSkillIds(
  ownedSkillIds: readonly string[],
  equippedSkillIds?: readonly string[],
): string[] {
  const normalizedOwned = normalizeOwnedSkillIds(ownedSkillIds);
  const allowedOptional = normalizedOwned.filter(
    (skillId) => !isMandatoryBattleSkill(skillId),
  );
  const requestedOptional = Array.from(
    new Set((equippedSkillIds ?? []).filter((skillId) => !isMandatoryBattleSkill(skillId))),
  ).filter((skillId) => allowedOptional.includes(skillId));

  return [
    ...MANDATORY_BATTLE_SKILL_IDS,
    ...requestedOptional.slice(0, MAX_OPTIONAL_BATTLE_SKILLS),
  ];
}

export function createInitialEquippedSkillIds(
  ownedSkillIds: readonly string[],
): string[] {
  const normalizedOwned = normalizeOwnedSkillIds(ownedSkillIds);
  const optionalSkillIds = normalizedOwned.filter(
    (skillId) => !isMandatoryBattleSkill(skillId),
  );

  return [
    ...MANDATORY_BATTLE_SKILL_IDS,
    ...optionalSkillIds.slice(0, MAX_OPTIONAL_BATTLE_SKILLS),
  ];
}

export function getOptionalEquippedSkillCount(
  equippedSkillIds: readonly string[],
): number {
  return equippedSkillIds.filter((skillId) => !isMandatoryBattleSkill(skillId))
    .length;
}

export function isSkillEquipped(
  player: Pick<PlayerState, "equippedSkillIds">,
  skillId: string,
): boolean {
  return player.equippedSkillIds.includes(skillId);
}
