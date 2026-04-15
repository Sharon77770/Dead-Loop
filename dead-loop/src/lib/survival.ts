import type { HungerState, LogValue, PlayerState } from "../types/game";

export const DEFAULT_MAX_HUNGER = 100;

export const HUNGER_COSTS = {
  move: 8,
  rest: 5,
  playerBattleAction: 2,
  enemyBattleTurn: 1,
} as const;

export const STARVATION_DAMAGE = 3;

const DANGER_ATTACK_PENALTY = 2;
const DANGER_DEFENSE_PENALTY = 1;

const HUNGER_SEVERITY: Record<HungerState, number> = {
  normal: 0,
  warning: 1,
  danger: 2,
  starving: 3,
};

export interface SurvivalMessage {
  key: string;
  params?: Record<string, LogValue>;
}

export interface HungerResolution {
  player: PlayerState;
  messages: SurvivalMessage[];
  actualChange: number;
  starvationDamage: number;
}

interface HungerChangeOptions {
  reasonKey?: string;
  suppressChangeMessage?: boolean;
  allowStarvationDamage?: boolean;
}

export function clampHunger(
  hunger: number,
  maxHunger: number,
): number {
  return Math.max(0, Math.min(hunger, maxHunger));
}

export function getHungerState(hunger: number): HungerState {
  if (hunger <= 0) {
    return "starving";
  }

  if (hunger < 30) {
    return "danger";
  }

  if (hunger < 60) {
    return "warning";
  }

  return "normal";
}

export function getHungerWarningKey(
  hungerState: HungerState,
): string | null {
  switch (hungerState) {
    case "warning":
      return "warnings.hungerWarning";
    case "danger":
      return "warnings.hungerDanger";
    case "starving":
      return "warnings.starving";
    default:
      return null;
  }
}

export function getHungerStateLabelKey(
  hungerState: HungerState,
): string {
  return `status.hungerStates.${hungerState}`;
}

export function getHungerPenalty(player: PlayerState): {
  attackPenalty: number;
  defensePenalty: number;
} {
  const hungerState = getHungerState(player.hunger);

  if (hungerState === "danger" || hungerState === "starving") {
    return {
      attackPenalty: DANGER_ATTACK_PENALTY,
      defensePenalty: DANGER_DEFENSE_PENALTY,
    };
  }

  return {
    attackPenalty: 0,
    defensePenalty: 0,
  };
}

function getStateLogKey(hungerState: HungerState): string | null {
  switch (hungerState) {
    case "warning":
      return "logs.hungerWarning";
    case "danger":
      return "logs.hungerDanger";
    case "starving":
      return "logs.starving";
    default:
      return null;
  }
}

export function applyHungerChange(
  player: PlayerState,
  delta: number,
  options: HungerChangeOptions = {},
): HungerResolution {
  const previousState = getHungerState(player.hunger);
  const nextHunger = clampHunger(player.hunger + delta, player.maxHunger);
  const actualChange = nextHunger - player.hunger;
  const messages: SurvivalMessage[] = [];

  if (!options.suppressChangeMessage && actualChange !== 0 && options.reasonKey) {
    messages.push({
      key: options.reasonKey,
      params: {
        amount: Math.abs(actualChange),
      },
    });
  }

  const nextState = getHungerState(nextHunger);

  if (HUNGER_SEVERITY[nextState] > HUNGER_SEVERITY[previousState]) {
    const stateLogKey = getStateLogKey(nextState);

    if (stateLogKey) {
      messages.push({
        key: stateLogKey,
      });
    }
  }

  let nextPlayer: PlayerState = {
    ...player,
    hunger: nextHunger,
  };
  let starvationDamage = 0;

  if (
    delta < 0 &&
    nextHunger === 0 &&
    options.allowStarvationDamage !== false
  ) {
    const nextHp = Math.max(0, nextPlayer.hp - STARVATION_DAMAGE);
    starvationDamage = nextPlayer.hp - nextHp;
    nextPlayer = {
      ...nextPlayer,
      hp: nextHp,
    };

    messages.push({
      key: "logs.starvationDamage",
      params: {
        damage: starvationDamage,
      },
    });
  }

  return {
    player: nextPlayer,
    messages,
    actualChange,
    starvationDamage,
  };
}

export function consumeMoveHunger(player: PlayerState): HungerResolution {
  return applyHungerChange(player, -HUNGER_COSTS.move, {
    reasonKey: "logs.hungerMove",
  });
}

export function consumeRestHunger(player: PlayerState): HungerResolution {
  return applyHungerChange(player, -HUNGER_COSTS.rest, {
    reasonKey: "logs.hungerRest",
  });
}

export function consumePlayerBattleHunger(
  player: PlayerState,
): HungerResolution {
  return applyHungerChange(player, -HUNGER_COSTS.playerBattleAction, {
    reasonKey: "logs.hungerBattleAction",
  });
}

export function consumeEnemyBattleHunger(
  player: PlayerState,
): HungerResolution {
  return applyHungerChange(player, -HUNGER_COSTS.enemyBattleTurn, {
    reasonKey: "logs.hungerEnemyTurn",
  });
}
