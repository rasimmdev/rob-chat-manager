/**
 * Slots game logic — pure, no side effects.
 */

import { GAMES } from "@config/constants.js";
import { randomInt } from "@core/utils.js";

export interface SlotsResult {
  reels: string[];
  win: number;
  combo: string | undefined;
  [key: string]: unknown;
}

export function spinSlots(): SlotsResult {
  const { SYMBOLS, PAYTABLE } = GAMES.SLOTS;
  const reels = Array.from(
    { length: GAMES.SLOTS.REELS },
    () => SYMBOLS[randomInt(0, SYMBOLS.length - 1)]!,
  );

  // Check for winning combinations
  const combo = reels.join("");
  let win = 0;
  let matchedCombo: string | undefined;

  // Exact matches first (highest payout)
  for (const [pattern, payout] of Object.entries(PAYTABLE)) {
    if (pattern === "any") continue;
    if (combo === pattern) {
      win = payout;
      matchedCombo = pattern;
      break;
    }
  }

  // Any three matching
  if (win === 0 && reels[0] === reels[1] && reels[1] === reels[2]) {
    win = PAYTABLE.any;
    matchedCombo = `${reels[0]}×3`;
  }

  return { reels, win, combo: matchedCombo };
}
