import { defaultJobId, getJobById, jobs } from "./loadJobs";
import { enemies, getEnemyById } from "./loadEnemies";
import { events, getEventById, playableEvents, safeEvents } from "./loadEvents";
import { getItemById, items } from "./loadItems";
import { getSkillById, skills } from "./loadSkills";
import { validateContentReferences } from "./normalize";

validateContentReferences({
  jobs,
  skills,
  items,
  enemies,
  events,
});

export {
  defaultJobId,
  enemies,
  events,
  getEnemyById,
  getEventById,
  getItemById,
  getJobById,
  getSkillById,
  items,
  jobs,
  playableEvents,
  safeEvents,
  skills,
};
