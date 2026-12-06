/**
 * Slots game handler.
 */

import type { GameContext, GameResult, GameHandler } from "../game.types.js";
import { EconomyService } from "@domain/economy/economy.service.js";
import { ValidationError } from "@core/errors.js";
import { GAMES } from "@config/constants.js";
import { t } from "@core/i18n.js";
import { spinSlots, SlotsResult } from "./slots.game.js";

export class SlotsHandler implements GameHandler {
  name = "slots";
  aliases = ["slots", "слоты", "slot"];
  minBet = GAMES.SLOTS.MIN_BET;

  constructor(private readonly economy: EconomyService) {}

  helpText(lang: "ru" | "en"): string {
    return `${this.aliases[0]} <amount> — play slots, jackpot up to 100x`;
  }

  async play(ctx: GameContext): Promise<GameResult> {
    const { userId, bet, lang } = ctx;
    const messages = t(lang);

    this.economy.validateBet(
      userId,
      await this.economy.getBalance(userId),
      bet,
      this.minBet,
    );

    const result = spinSlots();
    const winAmount = result.win * bet;
    const newBalance = await this.economy.payoutSlots(userId, winAmount);

    const message = messages.slotsSpin(
      result.reels,
      winAmount,
      newBalance,
      result.combo,
    );

    return { message, balance: newBalance, metadata: result };
  }
}
