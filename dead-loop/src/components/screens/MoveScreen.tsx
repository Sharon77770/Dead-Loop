import { t } from "../../lib/i18n";
import type { LanguageCode } from "../../types/game";

interface MoveScreenProps {
  language: LanguageCode;
}

export function MoveScreen({ language }: MoveScreenProps) {
  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
        {t(language, "screens.move.title")}
      </p>
      <p className="mt-3 text-sm leading-7 text-zinc-300">
        {t(language, "screens.move.description")}
      </p>
    </section>
  );
}
