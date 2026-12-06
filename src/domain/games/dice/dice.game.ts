/**
 * Dice game logic — pure, no side effects.
 */

import { GAMES } from "@config/constants.js";
import { randomInt } from "@core/utils.js";

export function playDice(targetNumber: number): {
  rolled: number;
  won: boolean;
} {
  const rolled = randomInt(1, GAMES.DICE.SIDES);
  return { rolled, won: rolled === targetNumber };
}
