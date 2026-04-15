import type { ItemDefinition } from "../../types/game";
import { itemContentEntries } from "./generated";
import { createContentMap, ensureUniqueIds } from "./normalize";
import { validateItemDefinitions } from "./schemas";

const loadedItems = ensureUniqueIds(
  "items",
  validateItemDefinitions(itemContentEntries),
);
const itemsById = createContentMap<ItemDefinition>(loadedItems);

export const items: readonly ItemDefinition[] = loadedItems;

export function getItemById(itemId: string): ItemDefinition | undefined {
  return itemsById.get(itemId);
}
