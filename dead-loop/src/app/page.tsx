"use client";

import { useEffect } from "react";

import { LanguageToggle } from "../components/common/LanguageToggle";
import { LogPanel } from "../components/common/LogPanel";
import { BattleScreen } from "../components/screens/BattleScreen";
import { EventScreen } from "../components/screens/EventScreen";
import { GameOverScreen } from "../components/screens/GameOverScreen";
import { IdleScreen } from "../components/screens/IdleScreen";
import { InventoryScreen } from "../components/screens/InventoryScreen";
import { MoveScreen } from "../components/screens/MoveScreen";
import { SkillsScreen } from "../components/screens/SkillsScreen";
import { TitleScreen } from "../components/screens/TitleScreen";
import { t } from "../lib/i18n";
import { useGameStore } from "../store/useGameStore";

export default function DeadLoopPage() {
  const isHydrated = useGameStore((state) => state.isHydrated);
  const phase = useGameStore((state) => state.phase);
  const language = useGameStore((state) => state.language);
  const player = useGameStore((state) => state.player);
  const turn = useGameStore((state) => state.turn);
  const areaLevel = useGameStore((state) => state.areaLevel);
  const logs = useGameStore((state) => state.logs);
  const currentEvent = useGameStore((state) => state.currentEvent);
  const battle = useGameStore((state) => state.battle);
  const hydrateFromStorage = useGameStore((state) => state.hydrateFromStorage);
  const setLanguage = useGameStore((state) => state.setLanguage);
  const startNewGame = useGameStore((state) => state.startNewGame);
  const move = useGameStore((state) => state.move);
  const rest = useGameStore((state) => state.rest);
  const openInventory = useGameStore((state) => state.openInventory);
  const openSkillManagement = useGameStore((state) => state.openSkillManagement);
  const backToIdle = useGameStore((state) => state.backToIdle);
  const useInventoryItem = useGameStore((state) => state.useInventoryItem);
  const toggleInventoryEquipment = useGameStore(
    (state) => state.toggleInventoryEquipment,
  );
  const toggleSkillEquip = useGameStore((state) => state.toggleSkillEquip);
  const resolveEventOption = useGameStore((state) => state.resolveEventOption);
  const useBattleSkill = useGameStore((state) => state.useBattleSkill);
  const useBattleItem = useGameStore((state) => state.useBattleItem);
  const attemptEscape = useGameStore((state) => state.attemptEscape);
  const resetSave = useGameStore((state) => state.resetSave);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  if (!isHydrated) {
    return (
      <main className="h-dvh overflow-hidden bg-zinc-950 px-6 py-10 text-zinc-100">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm text-zinc-400">{t(language, "common.loading")}</p>
        </div>
      </main>
    );
  }

  let screen = <TitleScreen language={language} onNewGame={startNewGame} />;

  if (phase === "idle" && player) {
    screen = (
      <IdleScreen
        language={language}
        player={player}
        turn={turn}
        areaLevel={areaLevel}
        onMove={move}
        onRest={rest}
        onOpenInventory={openInventory}
        onOpenSkillManagement={openSkillManagement}
        onResetSave={resetSave}
      />
    );
  } else if (phase === "inventory" && player) {
    screen = (
      <InventoryScreen
        language={language}
        player={player}
        turn={turn}
        areaLevel={areaLevel}
        onUseItem={useInventoryItem}
        onToggleEquipment={toggleInventoryEquipment}
        onBack={backToIdle}
      />
    );
  } else if (phase === "skills" && player) {
    screen = (
      <SkillsScreen
        language={language}
        player={player}
        turn={turn}
        areaLevel={areaLevel}
        onToggleSkill={toggleSkillEquip}
        onBack={backToIdle}
      />
    );
  } else if (phase === "move") {
    screen = <MoveScreen language={language} />;
  } else if (phase === "event" && currentEvent) {
    screen = (
      <EventScreen
        language={language}
        event={currentEvent}
        onSelectOption={resolveEventOption}
      />
    );
  } else if (phase === "battle" && battle) {
    screen = (
      <BattleScreen
        language={language}
        battle={battle}
        onUseSkill={useBattleSkill}
        onUseItem={useBattleItem}
        onEscape={attemptEscape}
      />
    );
  } else if (phase === "gameover") {
    screen = (
      <GameOverScreen
        language={language}
        player={player}
        onNewGame={startNewGame}
        onResetSave={resetSave}
      />
    );
  }

  return (
    <main className="h-dvh bg-zinc-950 px-4 py-4 text-zinc-100 sm:px-6">
      <div className="mx-auto flex h-full max-w-6xl flex-col gap-4">
        <header className="flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-900/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-zinc-500">
              {t(language, "common.title")}
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-50">
              {t(language, "common.title")}
            </h1>
          </div>
          <LanguageToggle language={language} onChange={setLanguage} />
        </header>

        <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_220px] gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] xl:grid-rows-1">
          <section className="min-h-0">{screen}</section>
          <LogPanel language={language} logs={logs} />
        </div>
      </div>
    </main>
  );
}
