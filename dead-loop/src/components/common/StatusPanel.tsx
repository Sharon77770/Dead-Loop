import { getJobById } from "../../data/jobs";
import { getPlayerCombatStats } from "../../lib/battle";
import { getLocalizedText, t } from "../../lib/i18n";
import { getHungerState, getHungerStateLabelKey } from "../../lib/survival";
import type { LanguageCode, PlayerState } from "../../types/game";

interface StatusPanelProps {
  language: LanguageCode;
  player: PlayerState;
  turn: number;
  areaLevel: number;
}

export function StatusPanel({
  language,
  player,
  turn,
  areaLevel,
}: StatusPanelProps) {
  const job = getJobById(player.jobId);
  const combatStats = getPlayerCombatStats(player);
  const hungerState = getHungerState(player.hunger);

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.job")}
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-100">
            {job ? getLocalizedText(language, job.name) : player.jobId}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.turn")}
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-100">{turn}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.hp")}
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-100">
            {player.hp} / {player.maxHp}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.hunger")}
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-100">
            {player.hunger} / {player.maxHunger}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            {t(language, getHungerStateLabelKey(hungerState))}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.areaLevel")}
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-100">{areaLevel}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.attack")}
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-100">
            {combatStats.attack}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.exp")}
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-100">{player.exp}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">
            {t(language, "labels.defense")}
          </p>
          <p className="mt-1 text-lg font-semibold text-zinc-100">
            {combatStats.defense}
          </p>
        </div>
      </div>
    </section>
  );
}
