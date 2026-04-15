import type { JobDefinition } from "../../types/game";
import { jobContentEntries } from "./generated";
import { createContentMap, ensureUniqueIds, resolveDefaultJobId } from "./normalize";
import { validateJobDefinitions } from "./schemas";

const loadedJobs = ensureUniqueIds(
  "jobs",
  validateJobDefinitions(jobContentEntries),
);
const jobsById = createContentMap<JobDefinition>(loadedJobs);

export const jobs: readonly JobDefinition[] = loadedJobs;
export const defaultJobId = resolveDefaultJobId(jobs);

export function getJobById(jobId: string): JobDefinition | undefined {
  return jobsById.get(jobId);
}
