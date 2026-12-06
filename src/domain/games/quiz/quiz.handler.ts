/**
 * Quiz/Trivia game handler.
 */

import type { GameContext, GameResult, GameHandler } from "../game.types.js";
import { EconomyService } from "@domain/economy/economy.service.js";
import { KvStore } from "@core/kv.js";
import { ValidationError } from "@core/errors.js";
import { GAMES } from "@config/constants.js";
import { t } from "@core/i18n.js";
import {
  QuizSession,
  createQuizSession,
  isExpired,
  checkAnswer,
} from "./quiz.game.js";

export class QuizHandler implements GameHandler {
  name = "quiz";
  aliases = ["quiz", "викторина", "квиз", "trivia"];
  minBet = 0; // Free to play

  constructor(
    private readonly economy: EconomyService,
    private readonly kv: KvStore,
  ) {}

  helpText(lang: "ru" | "en"): string {
    return `${this.aliases[0]} — trivia quiz, answer questions to earn coins`;
  }

  async play(ctx: GameContext): Promise<GameResult> {
    const { userId, chatId, lang } = ctx;
    const messages = t(lang);

    const existing = await this.kv.getQuizSession(userId);
    if (existing && !isExpired(existing)) {
      throw new ValidationError(messages.quizAlreadyActive);
    }

    const session = createQuizSession(userId, chatId);
    await this.kv.setQuizSession(session);

    const { question, options } = session.question;
    const message = messages.quizStart(question, options);

    return {
      message,
      balance: await this.economy.getBalance(userId),
      metadata: { session },
    };
  }

  async answer(ctx: {
    userId: number;
    answer: number;
    lang: "ru" | "en";
  }): Promise<GameResult> {
    const { userId, answer, lang } = ctx;
    const messages = t(lang);

    const session = await this.kv.getQuizSession(userId);
    if (!session) throw new ValidationError("No active quiz");
    if (isExpired(session)) {
      await this.kv.deleteQuizSession(userId);
      throw new ValidationError(
        messages.quizTimeout(session.question.correctIndex + 1, 0),
      );
    }

    if (answer < 1 || answer > 4)
      throw new ValidationError(messages.quizBadAnswer);

    const { correct, reward, newStreak } = checkAnswer(session, answer - 1);
    await this.kv.deleteQuizSession(userId);

    let message: string;
    let newBalance: number;

    if (correct) {
      newBalance = await this.economy.payoutQuiz(userId, reward);
      message = messages.quizCorrect(newStreak, reward, newBalance);
    } else {
      newBalance = await this.economy.getBalance(userId);
      message = messages.quizWrong(
        session.question.correctIndex + 1,
        newBalance,
      );
    }

    return {
      message,
      balance: newBalance,
      metadata: { correct, reward, streak: newStreak },
    };
  }
}
