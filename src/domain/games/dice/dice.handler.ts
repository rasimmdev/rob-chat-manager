/**
 * Dice game handler.
 */

import type { GameContext, GameResult, GameHandler } from "../game.types.js";
import { EconomyService } from "@domain/economy/economy.service.js";
import { ValidationError } from "@core/errors.js";
import { GAMES } from "@config/constants.js";
import { t } from "@core/i18n.js";
import { playDice } from "./dice.game.js";

export class DiceHandler implements GameHandler {
  name = "dice";
  aliases = ["dice", "кубик", "dice"];
  minBet = GAMES.DICE.MIN_BET;

  constructor(private readonly economy: EconomyService) {}

  helpText(lang: "ru" | "en"): string {
    return `${this.aliases[0]} <1-6> <amount> — guess dice number, win 5x`;
  }

  async play(ctx: GameContext): Promise<GameResult> {
    throw new Error("Use playWithNumber instead");
  }

  async playWithNumber(
    ctx: GameContext,
    targetNumber: number,
  ): Promise<GameResult> {
    const { userId, bet, lang } = ctx;
    const messages = t(lang);

    if (targetNumber < 1 || targetNumber > GAMES.DICE.SIDES) {
      throw new ValidationError(messages.diceBadNumber);
    }

    this.economy.validateBet(
      userId,
      await this.economy.getBalance(userId),
      bet,
      this.minBet,
    );

    const { rolled, won } = playDice(targetNumber);
    const newBalance = await this.economy.payoutDice(userId, won, bet);

    const message = won
      ? messages.diceWin(
          rolled,
          targetNumber,
          bet * GAMES.DICE.MULTIPLIER,
          newBalance,
        )
      : messages.diceLose(rolled, targetNumber, bet, newBalance);

    return {
      message,
      balance: newBalance,
      metadata: { rolled, target: targetNumber, won },
    };
  }

  parseNumber(arg: string): number {
    const n = parseInt(arg, 10);
    if (isNaN(n)) throw new ValidationError("Invalid number");
    return n;
  }
}
