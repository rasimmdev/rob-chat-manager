/**
 * Coin Flip game handler — orchestrates the game flow.
 */

import type { GameContext, GameResult, GameHandler } from "../game.types.js";
import { EconomyService } from "@domain/economy/economy.service.js";
import { ValidationError } from "@core/errors.js";
import { GAMES } from "@config/constants.js";
import { t } from "@core/i18n.js";
import { resolveCoinFlip } from "./coin-flip.game.js";

export class CoinFlipHandler implements GameHandler {
  name = "flip";
  aliases = ["flip", "монетка", "coin"];
  minBet = GAMES.COIN_FLIP.MIN_BET;

  constructor(private readonly economy: EconomyService) {}

  helpText(lang: "ru" | "en"): string {
    const alias = this.aliases[0] ?? "flip";
    return `${alias} heads|tails <amount> — coin flip, win 2x`;
  }

  async play(ctx: GameContext): Promise<GameResult> {
    // This is called via command with args parsed elsewhere
    throw new Error("Use playWithChoice instead");
  }

  async playWithChoice(
    ctx: GameContext,
    choice: "heads" | "tails",
  ): Promise<GameResult> {
    const { userId, bet, lang } = ctx;
    const messages = t(lang);

    this.economy.validateBet(
      userId,
      await this.economy.getBalance(userId),
      bet,
      this.minBet,
    );

    const {
      won,
      side,
      message: baseMessage,
    } = resolveCoinFlip(choice, bet, lang);
    const newBalance = await this.economy.payoutCoinFlip(userId, won, bet);

    const sideLabel =
      lang === "ru" ? (side === "heads" ? "орёл" : "решка") : side;
    const finalMessage = baseMessage.replace("0", String(newBalance));

    return {
      message: finalMessage,
      balance: newBalance,
      metadata: { side, won },
    };
  }

  async parseChoice(
    args: string[],
    lang: "ru" | "en",
  ): Promise<"heads" | "tails"> {
    const messages = t(lang);
    const choice = args[0]?.toLowerCase();
    if (choice === "heads" || choice === "орёл" || choice === "орел")
      return "heads";
    if (choice === "tails" || choice === "решка") return "tails";
    throw new ValidationError(messages.flipBadSide);
  }
}
