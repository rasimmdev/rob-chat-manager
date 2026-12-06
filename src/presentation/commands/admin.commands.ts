/**
 * Admin command handlers — moderation, roles, settings.
 */

import type { CommandContext, CommandHandler } from "./command.router.js";
import { ModerationService } from "@domain/moderation/moderation.service.js";
import { ChatService } from "@domain/chat/chat.service.js";
import { UserService } from "@domain/user/user.service.js";
import { ValidationError, PermissionError } from "@core/errors.js";
import { t } from "@core/i18n.js";
import { parseDuration } from "@core/utils.js";
import { MODERATION, TIME } from "@config/constants.js";
import { link } from "@presentation/telegram/formatters.js";

export function createAdminCommands(
  moderation: ModerationService,
  chatService: ChatService,
  userService: UserService,
): Record<string, CommandHandler> {
  return {
    ban: async (ctx) => await moderate(ctx, "ban"),
    mute: async (ctx) => await moderate(ctx, "mute"),
    warn: async (ctx) => await moderate(ctx, "warn"),
    unban: async (ctx) => await lift(ctx, "unban"),
    unmute: async (ctx) => await lift(ctx, "unmute"),
    banlist: async (ctx) => await showList(ctx, "ban"),
    mutelist: async (ctx) => await showList(ctx, "mute"),
    logs: async (ctx) => await showLogs(ctx),
    role: async (ctx) => await setRole(ctx),
    rules: async (ctx) => await manageRules(ctx),
  };

  async function moderate(ctx: CommandContext, action: "ban" | "mute" | "warn"): Promise<void> {
    const messages = t(ctx.lang);
    const adminLevel = await getAdminLevel(ctx);
    if (adminLevel < MODERATION.MOD_MIN_LEVEL) return; // Silent ignore

    const targetId = await parseTarget(ctx);
    if (!targetId) {
      await send(ctx, messages.noTarget);
      return;
    }
    if (targetId === ctx.message.from!.id) {
      await send(ctx, messages.cantTarget);
      return;
    }

    const targetLevel = await getUserLevel(ctx, targetId);
    if (targetLevel >= adminLevel) {
      await send(ctx, messages.cantTarget);
      return;
    }

    let duration = { ms: null, label: null };
    let reason = "";
    if (ctx.args.length > 0) {
      const firstArg = ctx.args[0];
      // Check if first arg is duration
      const parsed = parseDuration(firstArg, MODERATION.MAX_DURATION_MS, TIME.FOREVER_WORDS, TIME.UNIT_MS, TIME.UNIT_ALIASES);
      if (parsed) {
        duration = parsed;
        reason = ctx.args.slice(1).join(" ").replace(/^,\s*/, "");
      } else {
        reason = ctx.args.join(" ");
      }
    }

    const until = duration.ms ? Math.floor((Date.now() + duration.ms) / 1000) : null;
    const untilText = until ? moderation.formatUntil(until, messages) : messages.forever;

    try {
      let result;
      if (action === "ban") {
        result = await moderation.applyBan({
          chatId: ctx.message.chat.id,
          adminId: ctx.message.from!.id,
          adminName: ctx.message.from!.first_name || "Admin",
          targetId,
          targetName: "User", // Will be resolved
          action: "ban",
          reason,
          until,
          durationLabel: duration.label,
        });
      } else if (action === "mute") {
        result = await moderation.applyMute({
          chatId: ctx.message.chat.id,
          adminId: ctx.message.from!.id,
          adminName: ctx.message.from!.first_name || "Admin",
          targetId,
          targetName: "User",
          action: "mute",
          reason,
          until,
          durationLabel: duration.label,
        });
      } else {
        const { record, warnCount } = await moderation.applyWarn({
          chatId: ctx.message.chat.id,
          adminId: ctx.message.from!.id,
          adminName: ctx.message.from!.first_name || "Admin",
          targetId,
          targetName: "User",
          action: "warn",
          reason,
          until,
          durationLabel: duration.label,
        });
        result = record;
      }

      const targetLink = link(targetId, "User");
      const adminLink = link(ctx.message.from!.id, ctx.message.from!.first_name || "Admin");
      const lines = [
        action === "ban"
          ? messages.banned(targetLink, untilText)
          : action === "mute"
          ? messages.muted(targetLink, untilText)
          : messages.warned(targetLink, 1, untilText),
        `${messages.adminBy}: ${adminLink}`,
      ];
      if (reason) lines.push(`${messages.reason}: ${reason}`);
      await send(ctx, lines.join("\n"), { parse_mode: "HTML" });
    } catch (e) {
      if (e instanceof ValidationError || e instanceof PermissionError) {
        await send(ctx, messages.cantTarget);
      } else {
        await send(ctx, messages.apiError(String(e)));
      }
    }
  }

  async function lift(ctx: CommandContext, action: "unban" | "unmute"): Promise<void> {
    const messages = t(ctx.lang);
    const adminLevel = await getAdminLevel(ctx);
    if (adminLevel < MODERATION.MOD_MIN_LEVEL) return;

    const targetId = await parseTarget(ctx);
    if (!targetId) {
      await send(ctx, messages.noTarget);
      return;
    }
    if (targetId === ctx.message.from!.id) {
      await send(ctx, messages.cantTarget);
      return;
    }

    const targetLevel = await getUserLevel(ctx, targetId);
    if (targetLevel >= adminLevel) {
      await send(ctx, messages.cantTarget);
      return;
    }

    try {
      if (action === "unban") {
        await moderation.removeBan({
          chatId: ctx.message.chat.id,
          adminId: ctx.message.from!.id,
          adminName: ctx.message.from!.first_name || "Admin",
          targetId,
          targetName: "User",
          action: "unban",
          reason: "",
          until: null,
          durationLabel: null,
        });
      } else {
        await moderation.removeMute({
          chatId: ctx.message.chat.id,
          adminId: ctx.message.from!.id,
          adminName: ctx.message.from!.first_name || "Admin",
          targetId,
          targetName: "User",
          action: "unmute",
          reason: "",
          until: null,
          durationLabel: null,
        });
      }

      const targetLink = link(targetId, "User");
      await send(ctx, action === "unban" ? messages.unbanned(targetLink) : messages.unmuted(targetLink), { parse_mode: "HTML" });
    } catch (e) {
      await send(ctx, messages.apiError(String(e)));
    }
  }

  async function showList(ctx: CommandContext, kind: "ban" | "mute"): Promise<void> {
    const messages = t(ctx.lang);
    const adminLevel = await getAdminLevel(ctx);
    if (adminLevel < MODERATION.MOD_MIN_LEVEL) return;

    const list = kind === "ban" ? await moderation.getBanList(ctx.message.chat.id) : await moderation.getMuteList(ctx.message.chat.id);
    const ids = Object.keys(list);

    if (ids.length === 0) {
      await send(ctx, messages.listEmpty);
      return;
    }

    const lines = ids.map((id) => {
      const rec = list[id];
      const until = rec.until ? moderation.formatUntil(rec.until, messages) : messages.forever;
      return `${link(Number(id), rec.target.name)} — ${until}`;
    });

    const title = kind === "ban" ? messages.banlistTitle : messages.mutelistTitle;
    await send(ctx, `${title}\n${lines.join("\n")}`, { parse_mode: "HTML" });
  }

  async function showLogs(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const adminLevel = await getAdminLevel(ctx);
    if (adminLevel < MODERATION.MOD_MIN_LEVEL) return;

    const logs = await moderation.getLogs(ctx.message.chat.id);
    if (logs.length === 0) {
      await send(ctx, messages.logsEmpty);
      return;
    }

    const lines = logs.map((e) => {
      const duration = e.duration ? ` ${e.duration}` : "";
      return `${fmtDate(e.at)} · ${e.action}${duration} · ${link(e.target.id, e.target.name)} · ${e.reason || "—"} · ${link(e.admin.id, e.admin.name)}`;
    });

    await send(ctx, `${messages.logsTitle}\n${lines.join("\n")}`, { parse_mode: "HTML" });
  }

  async function setRole(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const adminLevel = await getAdminLevel(ctx);
    if (adminLevel < MODERATION.ROLE_MIN_LEVEL) {
      await send(ctx, messages.noAccess);
      return;
    }

    const targetId = await parseTarget(ctx);
    if (!targetId) {
      await send(ctx, messages.noTarget);
      return;
    }
    if (targetId === ctx.message.from!.id) {
      await send(ctx, messages.cantTarget);
      return;
    }

    const roleInput = ctx.args.slice(ctx.args.findIndex((a) => !a.startsWith("@")) + 1).join(" ");
    if (!roleInput) {
      await send(ctx, messages.badRole);
      return;
    }

    const names = await chatService.getRoleNames(ctx.message.chat.id);
    const level = parseLevelInput(roleInput, names);
    if (level === null) {
      await send(ctx, messages.badRole);
      return;
    }
    if (level === MODERATION.OWNER_LEVEL) {
      await send(ctx, messages.ownerOnly);
      return;
    }
    if (level > 0) {
      // Check if target is Telegram admin
      // Would need Telegram API call here
    }

    const currentLevel = await getUserLevel(ctx, targetId);
    if (currentLevel >= adminLevel || level >= adminLevel) {
      await send(ctx, messages.roleTooHigh);
      return;
    }

    // Set level via chat service
    // await chatService.setAdminLevel(ctx.message.chat.id, targetId, level);

    const targetLink = link(targetId, "User");
    const levelName = names[level - 1] || `Level ${level}`;
    await send(ctx, level === 0 ? messages.roleRemoved(targetLink) : messages.roleSet(targetLink, levelName), { parse_mode: "HTML" });
  }

  async function manageRules(ctx: CommandContext): Promise<void> {
    const messages = t(ctx.lang);
    const adminLevel = await getAdminLevel(ctx);
    const text = ctx.message.text || "";

    const setMatch = text.match(/^(?:правила|rules)\s+(?:задать|set)\s+(.+)$/i);
    if (setMatch) {
      if (adminLevel < MODERATION.ROLE_MIN_LEVEL) return;
      const rulesText = setMatch[1].trim();
      if (!rulesText) {
        await send(ctx, messages.rulesNeedText);
        return;
      }
      await chatService.setRules(ctx.message.chat.id, rulesText);
      await send(ctx, messages.rulesSaved);
      return;
    }

    // Show rules
    const rules = await chatService.getRules(ctx.message.chat.id);
    if (!rules) {
      await send(ctx, messages.rulesEmpty);
      return;
    }
    await send(ctx, `${messages.rulesTitle}\n${rules}`, { parse_mode: "HTML" });
  }
}

async function getAdminLevel(ctx: CommandContext): Promise<number> {
  // Would call chatService.getAdminLevel
  return 0; // Placeholder
}

async function getUserLevel(ctx: CommandContext, userId: number): Promise<number> {
  return 0; // Placeholder
}

async function parseTarget(ctx: CommandContext): Promise<number | null> {
  if (ctx.message.reply_to_message?.from?.id) return ctx.message.reply_to_message.from.id;
  const mention = ctx.args.find((a) => a.startsWith("@"));
  if (mention) return null; // Placeholder for username lookup
  return null;
}

function parseLevelInput(input: string, names: string[]): number | null {
  const trimmed = input.trim();
  if (/^[0-7]$/.test(trimmed)) return Number(trimmed);

  const normalized = trimmed.toLowerCase().replace(/[.\s]/g, "");
  if (!normalized) return null;

  for (let i = 0; i < names.length; i++) {
    if (names[i].toLowerCase().replace(/[.\s]/g, "") === normalized) return i + 1;
  }
  return null;
}

function fmtDate(unixSec: number): string {
  return new Date(unixSec * 1000).toISOString().slice(0, 16).replace("T", " ") + " UTC";
}

async function send(ctx: CommandContext, text: string, extra: Record<string, unknown> = {}): Promise<void> {
  console.log(`[ADMIN] ${text}`);
}