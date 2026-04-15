import { t } from "../../lib/i18n";
import type { LanguageCode, LogEntry } from "../../types/game";

interface LogPanelProps {
  language: LanguageCode;
  logs: LogEntry[];
}

export function LogPanel({ language, logs }: LogPanelProps) {
  return (
    <aside className="flex h-full min-h-0 flex-col rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
      <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-400">
        {t(language, "labels.logs")}
      </h2>
      <div className="mt-4 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-1">
        {logs.length === 0 ? (
          <p className="text-sm text-zinc-500">{t(language, "logs.nothing")}</p>
        ) : (
          logs
            .slice()
            .reverse()
            .map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-200"
              >
                {t(language, entry.key, entry.params)}
              </div>
            ))
        )}
      </div>
    </aside>
  );
}
