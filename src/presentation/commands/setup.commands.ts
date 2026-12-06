/**
 * Setup flow command handlers — founder onboarding in private chat.
 */

import type { CommandContext, CommandHandler } from "./command.router.js";
import { ChatService } from "@domain/chat/chat.service.js";
import { KvStore } from "@core/kv.js";
import { ValidationError } from "@core/errors.js";
import { t } from "@core/i18n.js";
import { parseRoleLines } from "@core/utils.js";
import { SETUP, MODERATION } from "@config/constants.js";

export function createSetupCommands(chatService: ChatService, kv: KvStore): Record<string, CommandHandler> {
  return {
    start: async (ctx) => await handleStart(ctx),
    lang: async (ctx) => await handleLang(ctx),
    roles: async (ctx) => await handleRoles(ctx),
    filters: async (ctx) => await handleFilters(ctx),
    welcome: async (ctx) => await handleWelcome(ctx),
  };

  async function handleStart(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const ownerId = ctx.message.from!.id;

    // Check if user is founder of any chat
    // For now, just show intro
    await send(ctx, messages.setupIntro);
    await setStage(ownerId, ctx.message.chat.id, "start");
  }

  async function handleLang(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const ownerId = ctx.message.from!.id;
    const stage = await getStage(ownerId);

    if (stage !== "lang") {
      await send(ctx, messages.waitStage);
      return;
    }

    const text = ctx.message.text?.trim().toLowerCase();
    if (text === "ru" || text === "русский") {
      await chatService.setLanguage(stage, "ru");
      await setStage(ownerId, stage, "roles");
      await send(ctx, messages.langSet);
      await send(ctx, messages.rolesStep(await chatService.getRoleNames(stage)));
    } else if (text === "en" || text === "english") {
      await chatService.setLanguage(stage, "en");
      await setStage(ownerId, stage, "roles");
      await send(ctx, t("en").langSet);
      await send(ctx, t("en").rolesStep(await chatService.getRoleNames(stage)));
    } else {
      await send(ctx, messages.langPick);
    }
  }

  async function handleRoles(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const ownerId = ctx.message.from!.id;
    const stage = await getStage(ownerId);

    if (stage !== "roles") {
      await send(ctx, messages.waitStage);
      return;
    }

    const text = ctx.message.text?.trim();
    const goNext = /(?:^|\s)(далее|next)$/i.test(text || "");
    const body = goNext ? (text || "").replace(/(?:^|\s)(далее|next)$/i, "").trim() : text || "";

    if (body) {
      const parsed = parseRoleLines(body);
      if (!parsed) {
        await send(ctx, messages.rolesBad);
        return;
      }
      await chatService.mergeRoleNames(stage, parsed);
      if (!goNext) {
        await send(ctx, messages.rolesSaved);
        return;
      }
    }

    if (goNext || !body) {
      await setStage(ownerId, stage, "filters");
      await chatService.setFilters(stage, { links: true, media: true, stickers: true, forwards: true });
      await send(ctx, messages.filtersStep);
      // Would show keyboard here
    }
  }

  async function handleFilters(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const ownerId = ctx.message.from!.id;
    const stage = await getStage(ownerId);

    if (stage !== "filters") {
      await send(ctx, messages.waitStage);
      return;
    }

    // In real implementation, this would be handled via callbacks
    // Text fallback for "next"
    const text = ctx.message.text?.trim().toLowerCase();
    if (text === "далее" || text === "next") {
      await setStage(ownerId, stage, "welcome");
      await send(ctx, messages.welcomeStep);
    }
  }

  async function handleWelcome(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const ownerId = ctx.message.from!.id;
    const stage = await getStage(ownerId);

    if (stage !== "welcome") {
      await send(ctx, messages.waitStage);
      return;
    }

    const text = ctx.message.text?.trim();
    if (text === "-") {
      await chatService.setWelcome(stage, null);
    } else if (text) {
      await chatService.setWelcome(stage, text.slice(0, SETUP.WELCOME_MAX_LENGTH));
    }

    await finishSetup(ctx, stage);
  }

  async function finishSetup(ctx: CommandContext, chatId: number): Promise<void> {
    const messages = t(ctx.lang);
    const ownerId = ctx.message.from!.id;

    await deleteStage(ownerId);
    await send(ctx, messages.setupDone);

    const ownerLink = link(ownerId, ctx.message.from!.first_name || "Owner");
    await send(ctx, messages.founder(ownerLink), { parse_mode: "HTML" });
  }
}

async function getStage(ownerId: number): Promise<number> {
  const data = await kv.get(`st:${ownerId}`, "json");
  return data?.chatId || 0;
}

async function setStage(ownerId: number, chatId: number, stage: string): Promise<void> {
  await kv.setSetupState(ownerId, { chatId, stage: stage as any });
}

async function deleteStage(ownerId: number): Promise<void> {
  await kv.deleteSetupState(ownerId);
}

function link(userId: number, name: string): string {
  return `<a href="tg://user?id=${userId}">${name}</a>`;
}

async function send(ctx: CommandContext, text: string, extra: Record<string, unknown> = {}): Promise<void> {
  console.log(`[SETUP] ${text}`);
}