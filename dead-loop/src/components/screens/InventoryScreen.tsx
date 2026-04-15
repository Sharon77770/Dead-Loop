import { getItemById } from "../../data/items";
import { getLocalizedText, t } from "../../lib/i18n";
import type { LanguageCode, PlayerState } from "../../types/game";
import { StatusPanel } from "../common/StatusPanel";

interface InventoryScreenProps {
  language: LanguageCode;
  player: PlayerState;
  turn: number;
  areaLevel: number;
  onUseItem: (inventoryIndex: number) => void;
  onToggleEquipment: (inventoryIndex: number) => void;
  onBack: () => void;
}

function getEquippedItemLabel(
  player: PlayerState,
  language: LanguageCode,
  slot: "weapon" | "armor",
): string {
  const entry = player.inventory.find((inventoryEntry) => {
    if (!inventoryEntry.equipped) {
      return false;
    }

    const item = getItemById(inventoryEntry.itemId);

    return item?.equipment?.slot === slot;
  });

  if (!entry) {
    return t(language, "labels.none");
  }

  const item = getItemById(entry.itemId);

  return item ? getLocalizedText(language, item.name) : entry.itemId;
}

export function InventoryScreen({
  language,
  player,
  turn,
  areaLevel,
  onUseItem,
  onToggleEquipment,
  onBack,
}: InventoryScreenProps) {
  return (
    <section className="space-y-4">
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
          {t(language, "screens.inventory.title")}
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-zinc-100">
          {t(language, "labels.inventory")}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          {t(language, "screens.inventory.description")}
        </p>
      </div>

      <StatusPanel
        language={language}
        player={player}
        turn={turn}
        areaLevel={areaLevel}
      />

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.equippedWeapon")}
          </p>
          <p className="mt-2 text-sm font-semibold text-zinc-100">
            {getEquippedItemLabel(player, language, "weapon")}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.equippedArmor")}
          </p>
          <p className="mt-2 text-sm font-semibold text-zinc-100">
            {getEquippedItemLabel(player, language, "armor")}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-400">
            {t(language, "labels.inventory")}
          </h3>
          <p className="text-xs text-zinc-500">
            {t(language, "status.inventorySummary", {
              count: player.inventory.length,
              total: player.inventory.reduce((sum, entry) => sum + entry.quantity, 0),
            })}
          </p>
        </div>

        {player.inventory.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            {t(language, "screens.inventory.empty")}
          </p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {player.inventory.map((entry, index) => {
              const item = getItemById(entry.itemId);
              const itemName = item
                ? getLocalizedText(language, item.name)
                : entry.itemId;
              const itemDescription = item
                ? getLocalizedText(language, item.description)
                : entry.itemId;
              const canUse = item?.category === "consumable" && Boolean(item.battleEffect);
              const canToggleEquipment = Boolean(item?.equipment);

              return (
                <article
                  key={`${entry.itemId}-${index}`}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-100">
                        {itemName} x{entry.quantity}
                      </h4>
                      <p className="mt-2 text-sm text-zinc-400">
                        {itemDescription}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">
                        {entry.durability !== undefined ? (
                          <span>
                            {t(language, "labels.durability")}: {entry.durability}
                          </span>
                        ) : null}
                        {entry.equipped ? (
                          <span>{t(language, "labels.equipped")}</span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      {canUse ? (
                        <button
                          type="button"
                          onClick={() => onUseItem(index)}
                          className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
                        >
                          {t(language, "actions.use")}
                        </button>
                      ) : null}
                      {canToggleEquipment ? (
                        <button
                          type="button"
                          onClick={() => onToggleEquipment(index)}
                          className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
                        >
                          {t(
                            language,
                            entry.equipped ? "actions.unequip" : "actions.equip",
                          )}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={onBack}
        className="rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
      >
        {t(language, "actions.back")}
      </button>
    </section>
  );
}
