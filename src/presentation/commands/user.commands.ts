/**
 * User command handlers — economy, info, games.
 */

import type { CommandContext, CommandHandler } from "./command.router.js";
import { UserService } from "@domain/user/user.service.js";
import { EconomyService } from "@domain/economy/economy.service.js";
import { CoinFlipHandler } from "@domain/games/coin-flip/coin-flip.handler.js";
import { DiceHandler } from "@domain/games/dice/dice.handler.js";
import { SlotsHandler } from "@domain/games/slots/slots.handler.js";
import { QuizHandler } from "@domain/games/quiz/quiz.handler.js";
import { CardDuelHandler } from "@domain/games/card-duel/card-duel.handler.js";
import { RpsHandler } from "@domain/games/rps/rps.handler.js";
import { ValidationError } from "@core/errors.js";
import { t } from "@core/i18n.js";
import { link } from "@presentation/telegram/formatters.js";

export function createUserCommands(
  userService: UserService,
  economy: EconomyService,
  coinFlip: CoinFlipHandler,
  dice: DiceHandler,
  slots: SlotsHandler,
  quiz: QuizHandler,
  cardDuel: CardDuelHandler,
  rps: RpsHandler,
): Record<string, CommandHandler> {
  return {
    balance: async (ctx) => {
      const user = await userService.getOrCreate(ctx.message.from!);
      await send(ctx, t(ctx.lang).balance(user.name, user.balance));
    },

    daily: async (ctx) => {
      const user = await userService.getOrCreate(ctx.message.from!);
      const { user: updated, claimed } = await userService.claimDaily(user.id);
      if (!claimed) {
        await send(ctx, t(ctx.lang).dailyWait("24 ч 0 мин")); // TODO: format remaining time
        return;
      }
      await send(ctx, t(ctx.lang).dailyReady(500, updated.balance));
    },

    top: async (ctx) => {
      const top = await economy.getLeaderboard(10);
      if (top.length === 0) {
        await send(ctx, t(ctx.lang).topEmpty);
        return;
      }
      const lines = top.map(
        (u, i) => `${i + 1}. ${link(u.id, u.name)} — ${u.balance}`,
      );
      await send(ctx, `${t(ctx.lang).topTitle}\n${lines.join("\n")}`, {
        parse_mode: "HTML",
      });
    },

    give: async (ctx) => {
      const sender = await userService.getOrCreate(ctx.message.from!);
      // Parse target from reply or @mention
      const targetId = await parseTarget(ctx);
      if (!targetId) {
        await send(ctx, t(ctx.lang).giveNoTarget);
        return;
      }
      if (targetId === sender.id) {
        await send(ctx, t(ctx.lang).giveSelf);
        return;
      }

      const amount = parseAmount(ctx.args[0]);
      if (!amount) {
        await send(ctx, t(ctx.lang).giveBadAmount);
        return;
      }

      try {
        const { fromBalance, toBalance } = await economy.transfer(
          sender.id,
          targetId,
          amount,
        );
        const recipient = await userService.getOrCreate({
          id: targetId,
          is_bot: false,
          first_name: "User",
        } as any);
        await send(
          ctx,
          t(ctx.lang).giveSuccess(sender.name, recipient.name, amount),
        );
      } catch (e) {
        if (e instanceof ValidationError) {
          await send(
            ctx,
            t(ctx.lang).giveInsufficient.replace(
              "{balance}",
              String(sender.balance),
            ),
          );
        }
      }
    },

    flip: async (ctx) => {
      const choice = await coinFlip.parseChoice(ctx.args, ctx.lang);
      const user = await userService.getOrCreate(ctx.message.from!);
      const result = await coinFlip.playWithChoice(
        {
          chatId: ctx.message.chat.id,
          userId: user.id,
          userName: user.name,
          bet: parseAmount(ctx.args[1])!,
          lang: ctx.lang,
        },
        choice,
      );
      await send(ctx, result.message, { parse_mode: "HTML" });
    },

    dice: async (ctx) => {
      const targetNumber = dice.parseNumber(ctx.args[0] ?? "");
      const bet = parseAmount(ctx.args[1]);
      if (!bet) throw new ValidationError(t(ctx.lang).diceBadAmount);

      const user = await userService.getOrCreate(ctx.message.from!);
      const result = await dice.playWithNumber(
        {
          chatId: ctx.message.chat.id,
          userId: user.id,
          userName: user.name,
          bet,
          lang: ctx.lang,
        },
        targetNumber,
      );
      await send(ctx, result.message, { parse_mode: "HTML" });
    },

    slots: async (ctx) => {
      const bet = parseAmount(ctx.args[0]);
      if (!bet) throw new ValidationError(t(ctx.lang).slotsBadAmount);

      const user = await userService.getOrCreate(ctx.message.from!);
      const result = await slots.play({
        chatId: ctx.message.chat.id,
        userId: user.id,
        userName: user.name,
        bet,
        lang: ctx.lang,
      });
      await send(ctx, result.message, { parse_mode: "HTML" });
    },

    quiz: async (ctx) => {
      const user = await userService.getOrCreate(ctx.message.from!);
      const result = await quiz.play({
        chatId: ctx.message.chat.id,
        userId: user.id,
        userName: user.name,
        bet: 0,
        lang: ctx.lang,
      });
      await send(ctx, result.message, { parse_mode: "HTML" });
    },

    duel: async (ctx) => {
      const targetId = await parseTarget(ctx);
      if (!targetId) {
        await send(ctx, t(ctx.lang).aceUsage);
        return;
      }
      const bet = parseAmount(
        ctx.args[ctx.args.findIndex((a) => !a.startsWith("@")) + 1] ||
          ctx.args[1],
      );
      if (!bet) throw new ValidationError(t(ctx.lang).aceBadAmount);

      const user = await userService.getOrCreate(ctx.message.from!);
      const result = await cardDuel.playChallenge({
        chatId: ctx.message.chat.id,
        userId: user.id,
        targetId,
        targetName: "User", // Will be resolved in handler
        bet,
        lang: ctx.lang,
        userName: user.name,
      });
      await send(ctx, result.message, { parse_mode: "HTML" });
    },

    rps: async (ctx) => {
      const targetId = await parseTarget(ctx);
      if (!targetId) {
        await send(ctx, t(ctx.lang).rpsUsage);
        return;
      }
      const bet = parseAmount(
        ctx.args[ctx.args.findIndex((a) => !a.startsWith("@")) + 1] ||
          ctx.args[1],
      );
      if (!bet) throw new ValidationError(t(ctx.lang).rpsBadAmount);

      const user = await userService.getOrCreate(ctx.message.from!);
      const result = await rps.playChallenge({
        chatId: ctx.message.chat.id,
        userId: user.id,
        targetId,
        targetName: "User",
        bet,
        lang: ctx.lang,
        userName: user.name,
      });
      await send(ctx, result.message, { parse_mode: "HTML" });
    },

    accept: async (ctx) => {
      // Handle challenge acceptance for duel/rps
      await send(ctx, "Challenge acceptance handled via callbacks");
    },

    decline: async (ctx) => {
      await send(ctx, "Challenge decline handled via callbacks");
    },

    rules: async (ctx) => {
      // Handled in admin commands for setting, here just show
      await send(ctx, "Rules display - implement in chat service");
    },

    help: async (ctx) => {
      const messages = t(ctx.lang);
      await send(
        ctx,
        messages.help(
          (action) => (messages as any)[`cmd_${action}`]?.[0] ?? action,
        ),
      );
    },
  };
}

async function parseTarget(ctx: CommandContext): Promise<number | null> {
  // Reply to message
  if (ctx.message.reply_to_message?.from?.id) {
    return ctx.message.reply_to_message.from.id;
  }
  // @mention in args
  const mention = ctx.args.find((a) => a.startsWith("@"));
  if (mention) {
    // Would need username lookup
    return null; // Placeholder
  }
  return null;
}

function parseAmount(raw: string | undefined): number | null {
  if (!raw) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

async function send(
  ctx: CommandContext,
  text: string,
  extra: Record<string, unknown> = {},
): Promise<void> {
  // Implemented in main.ts with actual Telegram API
  console.log(`[${ctx.lang}] ${text}`);
}
