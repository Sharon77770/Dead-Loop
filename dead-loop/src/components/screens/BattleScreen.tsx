import { getItemById } from "../../data/items";
import { getSkillById } from "../../data/skills";
import { getLocalizedText, t } from "../../lib/i18n";
import { getBattleConsumables } from "../../lib/battle";
import { getHungerState, getHungerWarningKey } from "../../lib/survival";
import type { BattleState, LanguageCode } from "../../types/game";

interface BattleScreenProps {
  language: LanguageCode;
  battle: BattleState;
  onUseSkill: (skillId: string) => void;
  onUseItem: (itemId: string) => void;
  onEscape: () => void;
}

export function BattleScreen({
  language,
  battle,
  onUseSkill,
  onUseItem,
  onEscape,
}: BattleScreenProps) {
  const usableItems = getBattleConsumables(battle.player);
  const hungerState = getHungerState(battle.player.hunger);
  const hungerWarningKey = getHungerWarningKey(hungerState);

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
          {t(language, "screens.battle.title")}
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-zinc-100">
          {getLocalizedText(language, battle.enemy.name)}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          {t(language, "screens.battle.description")}
        </p>
        {hungerWarningKey ? (
          <p className="mt-4 text-sm text-amber-300">
            {t(language, hungerWarningKey)}
          </p>
        ) : null}
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {battle.player.name}
          </p>
          <p className="mt-2 text-lg font-semibold text-zinc-100">
            {t(language, "labels.hp")}: {battle.player.hp} / {battle.player.maxHp}
          </p>
          <p className="mt-2 text-sm text-zinc-300">
            {t(language, "labels.hunger")}: {battle.player.hunger} /{" "}
            {battle.player.maxHunger}
          </p>
          {battle.playerGuard > 0 ? (
            <p className="mt-2 text-sm text-zinc-300">
              {t(language, "labels.guard")}: +{battle.playerGuard}
            </p>
          ) : null}
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.enemy")}
          </p>
          <p className="mt-2 text-lg font-semibold text-zinc-100">
            {t(language, "labels.enemyHp")}: {battle.enemy.hp} / {battle.enemy.maxHp}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
        <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
          {t(language, "screens.battle.yourTurn")}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {battle.player.equippedSkillIds.map((skillId) => {
            const skill = getSkillById(skillId);

            if (!skill) {
              return null;
            }

            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => onUseSkill(skill.id)}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/80 px-4 py-4 text-left transition hover:border-zinc-700 hover:bg-zinc-900"
              >
                <span className="block text-sm font-semibold text-zinc-100">
                  {getLocalizedText(language, skill.name)}
                </span>
                <span className="mt-2 block text-sm text-zinc-400">
                  {getLocalizedText(language, skill.description)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
        <h3 className="text-xs uppercase tracking-[0.25em] text-zinc-500">
          {t(language, "screens.battle.itemSection")}
        </h3>
        {usableItems.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">
            {t(language, "screens.battle.noConsumables")}
          </p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {usableItems.map((entry, index) => {
              const item = getItemById(entry.itemId);

              if (!item) {
                return null;
              }

              return (
                <button
                  key={`${entry.itemId}-${entry.quantity}-${index}`}
                  type="button"
                  onClick={() => onUseItem(entry.itemId)}
                  className="rounded-2xl border border-zinc-800 bg-zinc-950/80 px-4 py-4 text-left transition hover:border-zinc-700 hover:bg-zinc-900"
                >
                  <span className="block text-sm font-semibold text-zinc-100">
                    {getLocalizedText(language, item.name)} x{entry.quantity}
                  </span>
                  <span className="mt-2 block text-sm text-zinc-400">
                    {getLocalizedText(language, item.description)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={onEscape}
          className="mt-4 rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
        >
          {t(language, "actions.escape")}
        </button>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
        <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-400">
          {t(language, "labels.battleLog")}
        </h3>
        <div className="mt-4 max-h-[280px] space-y-3 overflow-y-auto pr-1">
          {battle.logs
            .slice()
            .reverse()
            .map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-200"
              >
                {t(language, entry.key, entry.params)}
              </div>
            ))}
        </div>
      </section>
    </section>
  );
}
