import type { EventDefinition } from "../../types/game";
import { eventContentEntries } from "./generated";
import { createContentMap, ensureUniqueIds } from "./normalize";
import { validateEventDefinitions } from "./schemas";

const loadedEvents = ensureUniqueIds(
  "events",
  validateEventDefinitions(eventContentEntries),
);
const eventsById = createContentMap<EventDefinition>(loadedEvents);

export const events: readonly EventDefinition[] = loadedEvents;
export const safeEvents: readonly EventDefinition[] = events.filter(
  (event) => event.pool === "safe",
);
export const playableEvents: readonly EventDefinition[] = events.filter(
  (event) => event.weight > 0,
);

export function getEventById(eventId: string): EventDefinition | undefined {
  return eventsById.get(eventId);
}
