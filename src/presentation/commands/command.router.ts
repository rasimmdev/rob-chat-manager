/**
 * Command router — maps user input to handlers.
 */

import type { TgMessage, TgCallbackQuery, Language } from "@core/types.js";
import { findAction, t } from "@core/i18n.js";
import { ADMIN_ACTIONS } from "@config/constants.js";
import { ValidationError } from "@core/errors.js";

export interface CommandContext {
  message: TgMessage;
  args: string[];
  action: string;
  lang: Language;
  isGroup: boolean;
  isPrivate: boolean;
  send: (text: string, extra?: Record<string, unknown>) => Promise<void>;
}

export type CommandHandler = (ctx: CommandContext) => Promise<void>;

export class CommandRouter {
  private userHandlers = new Map<string, CommandHandler>();
  private adminHandlers = new Map<string, CommandHandler>();
  private setupHandlers = new Map<string, CommandHandler>();
  private callbackHandlers = new Map<
    string,
    (cq: TgCallbackQuery, lang: Language) => Promise<void>
  >();

  registerUser(action: string, handler: CommandHandler): void {
    this.userHandlers.set(action, handler);
  }

  registerAdmin(action: string, handler: CommandHandler): void {
    this.adminHandlers.set(action, handler);
  }

  registerSetup(action: string, handler: CommandHandler): void {
    this.setupHandlers.set(action, handler);
  }

  registerCallback(
    dataPrefix: string,
    handler: (cq: TgCallbackQuery, lang: Language) => Promise<void>,
  ): void {
    this.callbackHandlers.set(dataPrefix, handler);
  }

  async routeMessage(
    message: TgMessage,
    lang: Language,
    isGroup: boolean,
  ): Promise<boolean> {
    if (!message.text) return false;

    const text = message.text.trim();
    if (!text) return false;

    // /start with payload
    if (message.chat.type === "private" && /^\/start(\s|$|@)/i.test(text)) {
      return true; // Handled separately
    }

    const [rawCmd = "", ...args] = text.split(/\s+/);
    const word = rawCmd.toLowerCase();
    const action = findAction(lang, word);

    if (!action) return false;

    const send = async (
      text: string,
      extra: Record<string, unknown> = {},
    ): Promise<void> => {
      console.log("Would send:", text, extra);
    };

    const ctx: CommandContext = {
      message,
      args,
      action,
      lang,
      isGroup,
      isPrivate: message.chat.type === "private",
      send,
    };

    // Setup flow
    if (this.setupHandlers.has(action)) {
      await this.setupHandlers.get(action)!(ctx);
      return true;
    }

    // Admin commands
    if (ADMIN_ACTIONS.includes(action as any)) {
      if (!isGroup) {
        await ctx.send(t(lang).groupOnly);
        return true;
      }
      // Admin level check happens in handler
      const handler = this.adminHandlers.get(action);
      if (handler) {
        await handler(ctx);
        return true;
      }
      return true;
    }

    // User commands
    const userHandler = this.userHandlers.get(action);
    if (userHandler) {
      await userHandler(ctx);
      return true;
    }

    return false;
  }

  async routeCallback(cq: TgCallbackQuery, lang: Language): Promise<boolean> {
    if (!cq.data) return false;

    for (const [prefix, handler] of this.callbackHandlers) {
      if (cq.data.startsWith(prefix)) {
        await handler(cq, lang);
        return true;
      }
    }
    return false;
  }

  private async send(
    ctx: CommandContext,
    text: string,
    extra: Record<string, unknown> = {},
  ): Promise<void> {
    // This will be implemented with actual Telegram API in main.ts
    console.log("Would send:", text);
  }
}

export const commandRouter = new CommandRouter();
