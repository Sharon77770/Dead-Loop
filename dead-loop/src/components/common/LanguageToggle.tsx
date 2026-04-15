import type { LanguageCode } from "../../types/game";

interface LanguageToggleProps {
  language: LanguageCode;
  onChange: (language: LanguageCode) => void;
}

const languages: readonly LanguageCode[] = ["ko", "en"];

export function LanguageToggle({
  language,
  onChange,
}: LanguageToggleProps) {
  return (
    <div className="inline-flex rounded-full border border-zinc-700 bg-zinc-900/70 p-1">
      {languages.map((entry) => {
        const active = entry === language;

        return (
          <button
            key={entry}
            type="button"
            onClick={() => onChange(entry)}
            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] transition ${
              active
                ? "bg-zinc-100 text-zinc-950"
                : "text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            {entry}
          </button>
        );
      })}
    </div>
  );
}
