import { t } from "../../lib/i18n";
import { getHungerState, getHungerWarningKey } from "../../lib/survival";
import type { LanguageCode, PlayerState } from "../../types/game";
import { StatusPanel } from "../common/StatusPanel";

interface IdleScreenProps {
  language: LanguageCode;
  player: PlayerState;
  turn: number;
  areaLevel: number;
  onMove: () => void;
  onRest: () => void;
  onOpenInventory: () => void;
  onOpenSkillManagement: () => void;
  onResetSave: () => void;
}

export function IdleScreen({
  language,
  player,
  turn,
  areaLevel,
  onMove,
  onRest,
  onOpenInventory,
  onOpenSkillManagement,
  onResetSave,
}: IdleScreenProps) {
  const hungerState = getHungerState(player.hunger);
  const hungerWarningKey = getHungerWarningKey(hungerState);

  return (
    <section className="space-y-4">
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
          {t(language, "screens.idle.title")}
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-zinc-100">
          {player.name}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          {t(language, "screens.idle.description")}
        </p>
        {hungerWarningKey ? (
          <p className="mt-4 text-sm text-amber-300">
            {t(language, hungerWarningKey)}
          </p>
        ) : null}
      </div>

      <StatusPanel
        language={language}
        player={player}
        turn={turn}
        areaLevel={areaLevel}
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <button
          type="button"
          onClick={onMove}
          className="rounded-2xl bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-white"
        >
          {t(language, "actions.move")}
        </button>
        <button
          type="button"
          onClick={onRest}
          className="rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
        >
          {t(language, "actions.rest")}
        </button>
        <button
          type="button"
          onClick={onOpenInventory}
          className="rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
        >
          {t(language, "actions.inventory")}
        </button>
        <button
          type="button"
          onClick={onOpenSkillManagement}
          className="rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
        >
          {t(language, "actions.changeSkills")}
        </button>
        <button
          type="button"
          onClick={onResetSave}
          className="rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900"
        >
          {t(language, "actions.resetSave")}
        </button>
      </div>
    </section>
  );
}
