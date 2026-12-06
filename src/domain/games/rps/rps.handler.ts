/**
 * Rock-Paper-Scissors game handler.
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
  RpsChallengeState,
  RpsChoice,
  createRpsChallenge,
  isExpired,
  parseChoice,
  resolveRps,
  choiceLabel,
} from "./rps.game.js";

const RPS_CHALLENGE_PREFIX = "rps_chal:";

export class RpsHandler implements GameHandler {
  name = "rps";
  aliases = ["rps", "рпс", "кнб", "rockpaperscissors"];
  minBet = GAMES.RPS.MIN_BET;

  constructor(
    private readonly economy: EconomyService,
    private readonly kv: KvStore,
  ) {}

  helpText(lang: "ru" | "en"): string {
    return `${this.aliases[0]} @user <amount> — rock-paper-scissors vs player`;
  }

  async play(ctx: GameContext): Promise<GameResult> {
    throw new Error("RPS uses challenge flow");
  }

  async playChallenge(ctx: ChallengeGameContext): Promise<ChallengeGameResult> {
    const { userId, targetId, bet, lang, userName, targetName } = ctx;
    const messages = t(lang);

    if (userId === targetId) throw new ValidationError(messages.rpsSelf);

    this.economy.validateBet(
      userId,
      await this.economy.getBalance(userId),
      bet,
      this.minBet,
    );

    const existing = await this.getOutgoingChallenge(userId);
    if (existing && !isExpired(existing)) {
      throw new ConflictError(messages.rpsAlreadyPending);
    }

    const targetIncoming = await this.getIncomingChallenge(targetId);
    if (targetIncoming && !isExpired(targetIncoming)) {
      throw new ConflictError(messages.rpsTargetPending);
    }

    const challenge = createRpsChallenge(
      { id: userId, name: userName },
      { id: targetId, name: targetName },
      bet,
    );

    await this.kv.setRpsChallenge(ctx.chatId, userId, challenge);

    return {
      message: messages.rpsChallengeSent(userName, targetName, bet),
      balance: await this.economy.getBalance(userId),
      challengeId: `${ctx.chatId}:${userId}`,
      targetId,
    };
  }

  async makeChoice(ctx: {
    userId: number;
    targetId: number;
    choice: string;
    lang: "ru" | "en";
  }): Promise<GameResult> {
    const { userId, targetId, choice: choiceStr, lang } = ctx;
    const messages = t(lang);

    const challenge = await this.kv.getRpsChallenge(0, targetId);
    if (!challenge) throw new ValidationError(messages.rpsNoChallenge);
    if (challenge.to.id !== userId)
      throw new ValidationError("Not your challenge");
    if (isExpired(challenge)) {
      await this.kv.deleteRpsChallenge(0, targetId);
      throw new ValidationError("Challenge expired");
    }

    const choice = parseChoice(choiceStr);
    if (!choice) throw new ValidationError(messages.rpsBadChoice);

    // Determine if user is challenger or target
    const isChallenger = challenge.from.id === userId;
    if (isChallenger) {
      challenge.fromChoice = choice;
    } else {
      challenge.toChoice = choice;
    }

    await this.kv.setRpsChallenge(0, targetId, challenge);

    // Check if both have chosen
    if (challenge.fromChoice && challenge.toChoice) {
      return this.resolveChallenge(challenge, lang);
    }

    return {
      message: `${messages.rpsChallengeSent(challenge.from.name, challenge.to.name, challenge.bet)}\n\n${isChallenger ? "Вы" : "Соперник"} выбрал: ${choiceLabel(choice, lang)}. Ожидаем второго игрока...`,
      balance: await this.economy.getBalance(userId),
      metadata: { waiting: true },
    };
  }

  private async resolveChallenge(
    challenge: RpsChallengeState,
    lang: "ru" | "en",
  ): Promise<GameResult> {
    const messages = t(lang);
    const result = resolveRps(challenge.fromChoice!, challenge.toChoice!);

    let message: string;
    let winnerId: number | null = null;

    if (result === "draw") {
      message = messages.rpsDraw(choiceLabel(challenge.fromChoice!, lang), 0);
    } else {
      winnerId = result === "player1" ? challenge.from.id : challenge.to.id;
      const loserId =
        result === "player1" ? challenge.to.id : challenge.from.id;

      const { winnerBalance } = await this.economy.payoutRps(
        winnerId,
        loserId,
        challenge.bet,
      );
      message = messages.rpsWin(
        result === "player1" ? challenge.from.name : challenge.to.name,
        result === "player1" ? challenge.to.name : challenge.from.name,
        choiceLabel(challenge.fromChoice!, lang),
        choiceLabel(challenge.toChoice!, lang),
        challenge.bet,
        winnerBalance,
      );
    }

    await this.kv.deleteRpsChallenge(0, challenge.from.id);

    return { message, balance: 0, metadata: { result, winner: winnerId } };
  }

  async acceptChallenge(ctx: {
    userId: number;
    targetId: number;
  }): Promise<GameResult> {
    // For RPS, accept means making a choice
    throw new Error("Use makeChoice instead");
  }

  async declineChallenge(ctx: {
    userId: number;
    targetId: number;
  }): Promise<GameResult> {
    const { userId, targetId } = ctx;
    const challenge = await this.kv.getRpsChallenge(0, targetId);
    if (!challenge || challenge.to.id !== userId) {
      throw new ValidationError("No active challenge to you");
    }

    await this.kv.deleteRpsChallenge(0, targetId);

    const messages = t("ru");
    return {
      message: `${challenge.to.name} declined the RPS challenge from ${challenge.from.name}.`,
      balance: 0,
    };
  }

  async getPendingChallenge(
    userId: number,
  ): Promise<{ targetId: number; bet: number } | null> {
    return null;
  }

  private async getOutgoingChallenge(
    userId: number,
  ): Promise<RpsChallengeState | null> {
    return null;
  }

  private async getIncomingChallenge(
    userId: number,
  ): Promise<RpsChallengeState | null> {
    return null;
  }
}
