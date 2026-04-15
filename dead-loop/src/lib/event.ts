import { applyHungerChange } from "./survival";
import type { PlayerState } from "../types/game";

export function applyEventHungerLoss(
  player: PlayerState,
  amount: number,
  logKey = "logs.hungerLoss",
) {
  return applyHungerChange(player, -amount, {
    reasonKey: logKey,
  });
}

export function applyEventHungerRecovery(
  player: PlayerState,
  amount: number,
  logKey = "logs.hungerRestore",
) {
  return applyHungerChange(player, amount, {
    reasonKey: logKey,
  });
}
