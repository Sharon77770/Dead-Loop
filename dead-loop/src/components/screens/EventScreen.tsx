import { getLocalizedText, t } from "../../lib/i18n";
import type { ActiveEventState, LanguageCode } from "../../types/game";

interface EventScreenProps {
  language: LanguageCode;
  event: ActiveEventState;
  onSelectOption: (optionId: string) => void;
}

export function EventScreen({
  language,
  event,
  onSelectOption,
}: EventScreenProps) {
  return (
    <section className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-6">
      <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
        {t(language, "screens.event.title")}
      </p>
      <h2 className="mt-3 text-2xl font-semibold text-zinc-50">
        {getLocalizedText(language, event.title)}
      </h2>
      <p className="mt-4 text-sm leading-7 text-zinc-300">
        {getLocalizedText(language, event.description)}
      </p>
      <p className="mt-6 text-xs uppercase tracking-[0.25em] text-zinc-500">
        {t(language, "screens.event.chooseAction")}
      </p>
      <div className="mt-4 space-y-3">
        {event.options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelectOption(option.id)}
            className="block w-full rounded-2xl border border-zinc-800 bg-zinc-950/80 px-4 py-4 text-left transition hover:border-zinc-700 hover:bg-zinc-900"
          >
            <span className="block text-sm font-semibold text-zinc-100">
              {getLocalizedText(language, option.label)}
            </span>
            {option.description ? (
              <span className="mt-2 block text-sm text-zinc-400">
                {getLocalizedText(language, option.description)}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </section>
  );
}
