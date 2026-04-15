import { getSkillById } from "../../data/skills";
import {
  getOptionalEquippedSkillCount,
  isMandatoryBattleSkill,
  MAX_OPTIONAL_BATTLE_SKILLS,
} from "../../lib/loadout";
import { getLocalizedText, t } from "../../lib/i18n";
import type { LanguageCode, PlayerState } from "../../types/game";
import { StatusPanel } from "../common/StatusPanel";

interface SkillsScreenProps {
  language: LanguageCode;
  player: PlayerState;
  turn: number;
  areaLevel: number;
  onToggleSkill: (skillId: string) => void;
  onBack: () => void;
}

export function SkillsScreen({
  language,
  player,
  turn,
  areaLevel,
  onToggleSkill,
  onBack,
}: SkillsScreenProps) {
  const optionalSkillCount = getOptionalEquippedSkillCount(player.equippedSkillIds);

  return (
    <section className="space-y-4">
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5">
        <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">
          {t(language, "screens.skills.title")}
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-zinc-100">
          {t(language, "actions.changeSkills")}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          {t(language, "screens.skills.description")}
        </p>
        <p className="mt-4 text-sm text-zinc-300">
          {t(language, "screens.skills.mandatoryNotice")}
        </p>
        <p className="mt-2 text-sm text-zinc-400">
          {t(language, "status.skillLoadoutSummary", {
            equipped: optionalSkillCount,
            limit: MAX_OPTIONAL_BATTLE_SKILLS,
          })}
        </p>
      </div>

      <StatusPanel
        language={language}
        player={player}
        turn={turn}
        areaLevel={areaLevel}
      />

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-400">
          {t(language, "labels.battleLoadout")}
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {player.equippedSkillIds.map((skillId) => {
            const skill = getSkillById(skillId);

            return (
              <span
                key={skillId}
                className="rounded-full border border-zinc-700 bg-zinc-950/80 px-3 py-2 text-sm text-zinc-100"
              >
                {skill ? getLocalizedText(language, skill.name) : skillId}
              </span>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
        <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-zinc-400">
          {t(language, "labels.skills")}
        </h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {player.skillIds.map((skillId) => {
            const skill = getSkillById(skillId);
            const isMandatory = isMandatoryBattleSkill(skillId);
            const isEquipped = player.equippedSkillIds.includes(skillId);

            if (!skill) {
              return null;
            }

            return (
              <article
                key={skill.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-3"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-zinc-100">
                      {getLocalizedText(language, skill.name)}
                    </h4>
                    <p className="mt-2 text-sm text-zinc-400">
                      {getLocalizedText(language, skill.description)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">
                      {isMandatory ? (
                        <span>{t(language, "labels.mandatorySkill")}</span>
                      ) : null}
                      {isEquipped ? (
                        <span>{t(language, "labels.equipped")}</span>
                      ) : null}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleSkill(skill.id)}
                    disabled={isMandatory}
                    className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:border-zinc-800 disabled:bg-zinc-950 disabled:text-zinc-500"
                  >
                    {isMandatory
                      ? t(language, "labels.mandatorySkill")
                      : t(
                          language,
                          isEquipped ? "actions.unequip" : "actions.equip",
                        )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <button
        type="button"
        onClick={onBack}
        className="rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-800"
      >
        {t(language, "actions.back")}
      </button>
    </section>
  );
}
