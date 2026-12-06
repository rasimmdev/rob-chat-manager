/**
 * Card Duel game handler — orchestrates challenge/accept/decline flow.
 */

import type {
  GameContext,
  GameResult,
  ChallengeGameContext,
  ChallengeGameResult,
  GameHandler,
} from "../game.types.js";
import { EconomyService } from "@domain/economy/economy.service.js";
import { KvStore } from "@core/kv.js";
import { ValidationError, ConflictError } from "@core/errors.js";
import { GAMES } from "@config/constants.js";
import { t } from "@core/i18n.js";
import {
  CardDuelState,
  createChallenge,
  isExpired,
  drawCards,
  resolveDuel,
} from "./card-duel.game.js";

const CHALLENGE_PREFIX = "chal:";

export class CardDuelHandler implements GameHandler {
  name = "duel";
  aliases = ["duel", "дуэль", "ace", "дуель"];
  minBet = GAMES.CARD_DUEL.MIN_BET;

  constructor(
    private readonly economy: EconomyService,
    private readonly kv: KvStore,
  ) {}

  helpText(lang: "ru" | "en"): string {
    return `${this.aliases[0]} @user <amount> — card duel: higher card wins`;
  }

  async play(ctx: GameContext): Promise<GameResult> {
    throw new Error("Card duel uses challenge flow");
  }

  async playChallenge(ctx: ChallengeGameContext): Promise<ChallengeGameResult> {
    const { userId, targetId, bet, lang, userName, targetName } = ctx;
    const messages = t(lang);

    if (userId === targetId) throw new ValidationError(messages.aceSelf);

    this.economy.validateBet(
      userId,
      await this.economy.getBalance(userId),
      bet,
      this.minBet,
    );

    // Check for existing outgoing challenge
    const existing = await this.getOutgoingChallenge(userId);
    if (existing && !isExpired(existing)) {
      throw new ConflictError(messages.aceAlreadyPending);
    }

    // Check if target has incoming challenge
    const targetIncoming = await this.getIncomingChallenge(targetId);
    if (targetIncoming && !isExpired(targetIncoming)) {
      throw new ConflictError(messages.aceTargetPending);
    }

    const challenge = createChallenge(
      { id: userId, name: userName },
      { id: targetId, name: targetName },
      bet,
    );

    await this.kv.setCardChallenge(ctx.chatId, userId, challenge);

    return {
      message: messages.aceChallengeSent(userName, targetName, bet),
      balance: await this.economy.getBalance(userId),
      challengeId: `${ctx.chatId}:${userId}`,
      targetId,
    };
  }

  async acceptChallenge(ctx: {
    userId: number;
    targetId: number;
  }): Promise<GameResult> {
    const { userId, targetId } = ctx; // userId = target accepting, targetId = challenger
    const challenge = await this.kv.getCardChallenge(0, targetId); // chatId not needed for key
    if (!challenge || challenge.target.id !== userId) {
      throw new ValidationError("No active challenge to you");
    }
    if (isExpired(challenge)) {
      await this.kv.deleteCardChallenge(0, targetId);
      throw new ValidationError("Challenge expired");
    }

    const { card1, card2 } = drawCards();
    const result = resolveDuel(card1, card2);

    let message: string;
    const messages = t("ru"); // TODO: get lang from context

    if (result.winner === "draw") {
      message = messages.aceDraw(result.card1Name, result.card2Name, 0);
    } else {
      const winnerId =
        result.winner === "challenger"
          ? challenge.challenger.id
          : challenge.target.id;
      const loserId =
        result.winner === "challenger"
          ? challenge.target.id
          : challenge.challenger.id;

      const { winnerBalance } = await this.economy.payoutCardDuel(
        winnerId,
        loserId,
        challenge.bet,
      );
      message = messages.aceWin(
        result.winner === "challenger"
          ? challenge.challenger.name
          : challenge.target.name,
        result.winner === "challenger"
          ? challenge.target.name
          : challenge.challenger.name,
        result.card1Name,
        result.card2Name,
        challenge.bet,
        winnerBalance,
      );
    }

    await this.kv.deleteCardChallenge(0, targetId);

    return {
      message,
      balance: 0,
      metadata: { winner: result.winner, card1: card1, card2: card2 },
    };
  }

  async declineChallenge(ctx: {
    userId: number;
    targetId: number;
  }): Promise<GameResult> {
    const { userId, targetId } = ctx;
    const challenge = await this.kv.getCardChallenge(0, targetId);
    if (!challenge || challenge.target.id !== userId) {
      throw new ValidationError("No active challenge to you");
    }

    await this.kv.deleteCardChallenge(0, targetId);

    const messages = t("ru"); // TODO: get lang
    return {
      message: messages.aceDeclined(
        challenge.challenger.name,
        challenge.target.name,
      ),
      balance: 0,
    };
  }

  async getPendingChallenge(
    userId: number,
  ): Promise<{ targetId: number; bet: number } | null> {
    // This would need to scan all challenges - simplified for now
    return null;
  }

  private async getOutgoingChallenge(
    userId: number,
  ): Promise<CardDuelState | null> {
    // In real implementation, we'd need to track by chatId too
    // For now, simplified
    return null;
  }

  private async getIncomingChallenge(
    userId: number,
  ): Promise<CardDuelState | null> {
    return null;
  }
}
