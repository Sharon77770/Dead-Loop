import { t } from "../../lib/i18n";
import type { LanguageCode } from "../../types/game";

interface TitleScreenProps {
  language: LanguageCode;
  onNewGame: () => void;
}

export function TitleScreen({ language, onNewGame }: TitleScreenProps) {
  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-8">
      <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">
        {t(language, "common.title")}
      </p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-zinc-50">
        {t(language, "common.title")}
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-300">
        {t(language, "screens.title.description")}
      </p>
      <button
        type="button"
        onClick={onNewGame}
        className="mt-8 rounded-full bg-zinc-100 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-white"
      >
        {t(language, "actions.newGame")}
      </button>
    </section>
  );
}
