import type { QuantityValue, RandomRange } from "../types/game";

function isRange(value: QuantityValue): value is RandomRange {
  return typeof value === "object";
}

export function randomInt(min: number, max: number): number {
  const lower = Math.ceil(min);
  const upper = Math.floor(max);

  return Math.floor(Math.random() * (upper - lower + 1)) + lower;
}

export function randomChance(probability: number): boolean {
  return Math.random() < probability;
}

export function pickRandom<T>(items: readonly T[]): T {
  if (items.length === 0) {
    throw new Error("pickRandom requires at least one item.");
  }

  return items[randomInt(0, items.length - 1)];
}

export function resolveQuantity(value: QuantityValue): number {
  if (isRange(value)) {
    return randomInt(value.min, value.max);
  }

  return value;
}

export function pickWeighted<T extends { weight: number }>(
  items: readonly T[],
): T {
  if (items.length === 0) {
    throw new Error("pickWeighted requires at least one item.");
  }

  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);

  if (totalWeight <= 0) {
    return items[0];
  }

  let threshold = Math.random() * totalWeight;

  for (const item of items) {
    threshold -= item.weight;

    if (threshold <= 0) {
      return item;
    }
  }

  return items[items.length - 1];
}
