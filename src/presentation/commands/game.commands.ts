/**
 * Game command handlers — challenge acceptance, callbacks.
 */

import type { CommandContext, CommandHandler } from "./command.router.js";
import { CardDuelHandler } from "@domain/games/card-duel/card-duel.handler.js";
import { RpsHandler } from "@domain/games/rps/rps.handler.js";
import { QuizHandler } from "@domain/games/quiz/quiz.handler.js";
import { ValidationError } from "@core/errors.js";
import { t } from "@core/i18n.js";

export function createGameCommands(
  cardDuel: CardDuelHandler,
  rps: RpsHandler,
  quiz: QuizHandler,
): Record<string, CommandHandler> {
  return {
    accept: async (ctx) => await handleAccept(ctx),
    decline: async (ctx) => await handleDecline(ctx),
    quiz_answer: async (ctx) => await handleQuizAnswer(ctx),
  };

  async function handleAccept(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const userId = ctx.message.from!.id;

    // Try card duel first
    try {
      const result = await cardDuel.acceptChallenge({ userId, targetId: 0 }); // targetId from context
      await send(ctx, result.message, { parse_mode: "HTML" });
      return;
    } catch (e) {
      // Not a card duel challenge
    }

    // Try RPS
    try {
      const result = await rps.acceptChallenge({ userId, targetId: 0 });
      await send(ctx, result.message, { parse_mode: "HTML" });
      return;
    } catch (e) {
      // Not an RPS challenge
    }

    await send(ctx, messages.aceNoChallenge);
  }

  async function handleDecline(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const userId = ctx.message.from!.id;

    try {
      const result = await cardDuel.declineChallenge({ userId, targetId: 0 });
      await send(ctx, result.message, { parse_mode: "HTML" });
      return;
    } catch (e) {
      // Not a card duel challenge
    }

    try {
      const result = await rps.declineChallenge({ userId, targetId: 0 });
      await send(ctx, result.message, { parse_mode: "HTML" });
      return;
    } catch (e) {
      // Not an RPS challenge
    }

    await send(ctx, messages.aceNoChallenge);
  }

  async function handleQuizAnswer(ctx: CommandContext): Promise<void> {
    const answer = parseInt(ctx.args[0] ?? "", 10);
    if (isNaN(answer) || answer < 1 || answer > 4) {
      await send(ctx, t(ctx.lang).quizBadAnswer);
      return;
    }

    const result = await quiz.answer({
      userId: ctx.message.from!.id,
      answer,
      lang: ctx.lang,
    });
    await send(ctx, result.message, { parse_mode: "HTML" });
  }
}

async function send(
  ctx: CommandContext,
  text: string,
  extra: Record<string, unknown> = {},
): Promise<void> {
  console.log(`[GAME] ${text}`);
}
