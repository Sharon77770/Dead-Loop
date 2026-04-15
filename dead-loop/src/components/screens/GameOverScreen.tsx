import { t } from "../../lib/i18n";
import type { LanguageCode, PlayerState } from "../../types/game";

interface GameOverScreenProps {
  language: LanguageCode;
  player: PlayerState | null;
  onNewGame: () => void;
  onResetSave: () => void;
}

export function GameOverScreen({
  language,
  player,
  onNewGame,
  onResetSave,
}: GameOverScreenProps) {
  return (
    <section className="rounded-3xl border border-red-950 bg-zinc-900/70 p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-red-400">
        {t(language, "screens.gameover.title")}
      </p>
      <h2 className="mt-3 text-3xl font-semibold text-zinc-50">
        {player?.name ?? t(language, "common.title")}
      </h2>
      <p className="mt-4 text-sm leading-7 text-zinc-300">
        {t(language, "screens.gameover.description")}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onNewGame}
          className="rounded-2xl bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-white"
        >
          {t(language, "actions.newGame")}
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
