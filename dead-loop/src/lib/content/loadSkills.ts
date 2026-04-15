import type { SkillDefinition } from "../../types/game";
import { skillContentEntries } from "./generated";
import { createContentMap, ensureUniqueIds } from "./normalize";
import { validateSkillDefinitions } from "./schemas";

const loadedSkills = ensureUniqueIds(
  "skills",
  validateSkillDefinitions(skillContentEntries),
);
const skillsById = createContentMap<SkillDefinition>(loadedSkills);

export const skills: readonly SkillDefinition[] = loadedSkills;

export function getSkillById(skillId: string): SkillDefinition | undefined {
  return skillsById.get(skillId);
}
