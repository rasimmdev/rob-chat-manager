/**
 * Coin Flip game logic — pure, no side effects.
 */

import type { GameContext, GameResult } from "../game.types.js";
import { GAMES } from "@config/constants.js";
import { randomInt } from "@core/utils.js";
import { t } from "@core/i18n.js";

export function playCoinFlip(ctx: GameContext): GameResult {
  const { bet, lang } = ctx;
  const messages = t(lang);

  const side = randomInt(0, 1) === 0 ? "heads" : "tails";
  const sideRu = side === "heads" ? "орёл" : "решка";
  const sideEn = side;

  const won = ctx.userName.toLowerCase().includes(side); // This is wrong - user doesn't choose in this version

  // Actually, the user chooses heads/tails as argument
  // The choice should come from the command args
  // This function just does the random part

  return {
    message: "",
    balance: 0,
    metadata: { side, sideRu, sideEn },
  };
}

export function resolveCoinFlip(
  choice: "heads" | "tails",
  bet: number,
  lang: "ru" | "en",
): { won: boolean; side: "heads" | "tails"; message: string } {
  const messages = t(lang);
  const rolled = randomInt(0, 1) === 0 ? "heads" : "tails";
  const won = choice === rolled;

  const sideLabel =
    lang === "ru" ? (rolled === "heads" ? "орёл" : "решка") : rolled;
  const choiceLabel =
    lang === "ru" ? (choice === "heads" ? "орёл" : "решка") : choice;

  let message: string;
  if (won) {
    message = messages.flipWin(sideLabel, bet * GAMES.COIN_FLIP.MULTIPLIER, 0); // balance filled by caller
  } else {
    message = messages.flipLose(sideLabel, bet, 0);
  }

  return { won, side: rolled, message };
}
