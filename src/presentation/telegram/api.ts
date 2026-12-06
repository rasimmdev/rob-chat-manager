/**
 * Telegram Bot API wrapper — typed, with retry logic.
 */

import type {
  Env,
  TgResponse,
  TgUser,
  TgChat,
  TgMessage,
  TgChatMember,
  TgChatAdministrators,
} from "@core/types.js";
import { TelegramApiError } from "@core/errors.js";
import { retry } from "@core/utils.js";

export class TelegramApi {
  constructor(private readonly env: Env) {}

  private async call<T>(
    method: string,
    body: Record<string, unknown>,
  ): Promise<TgResponse<T>> {
    return retry(
      async () => {
        const res = await fetch(
          `https://api.telegram.org/bot${this.env.BOT_TOKEN}/${method}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          },
        );
        const data = (await res.json()) as TgResponse<T>;

        if (!data.ok) {
          throw new TelegramApiError(
            method,
            data.description ?? "Unknown error",
            data.error_code ?? 500,
            data.parameters,
          );
        }
        return data;
      },
      { isRetryable: (e) => e instanceof TelegramApiError && e.isRetryable },
    );
  }

  async sendMessage(
    chatId: number | string,
    text: string,
    extra: Record<string, unknown> = {},
  ): Promise<TgResponse<TgMessage>> {
    return this.call("sendMessage", { chat_id: chatId, text, ...extra });
  }

  async editMessageText(
    chatId: number | string,
    messageId: number,
    text: string,
    extra: Record<string, unknown> = {},
  ): Promise<TgResponse<TgMessage>> {
    return this.call("editMessageText", {
      chat_id: chatId,
      message_id: messageId,
      text,
      ...extra,
    });
  }

  async editMessageReplyMarkup(
    chatId: number | string,
    messageId: number,
    replyMarkup: Record<string, unknown>,
  ): Promise<TgResponse<TgMessage>> {
    return this.call("editMessageReplyMarkup", {
      chat_id: chatId,
      message_id: messageId,
      reply_markup: replyMarkup,
    });
  }

  async deleteMessage(
    chatId: number | string,
    messageId: number,
  ): Promise<TgResponse<boolean>> {
    return this.call("deleteMessage", {
      chat_id: chatId,
      message_id: messageId,
    });
  }

  async answerCallbackQuery(
    callbackQueryId: string,
    extra: Record<string, unknown> = {},
  ): Promise<TgResponse<boolean>> {
    return this.call("answerCallbackQuery", {
      callback_query_id: callbackQueryId,
      ...extra,
    });
  }

  async getMe(): Promise<TgResponse<TgUser>> {
    return this.call("getMe", {});
  }

  async getChatMember(
    chatId: number | string,
    userId: number,
  ): Promise<TgResponse<TgChatMember>> {
    return this.call("getChatMember", { chat_id: chatId, user_id: userId });
  }

  async getChatAdministrators(
    chatId: number | string,
  ): Promise<TgResponse<TgChatAdministrators>> {
    return this.call("getChatAdministrators", { chat_id: chatId });
  }

  async banChatMember(
    chatId: number | string,
    userId: number,
    untilDate?: number,
  ): Promise<TgResponse<boolean>> {
    return this.call("banChatMember", {
      chat_id: chatId,
      user_id: userId,
      ...(untilDate ? { until_date: untilDate } : {}),
    });
  }

  async unbanChatMember(
    chatId: number | string,
    userId: number,
    onlyIfBanned = true,
  ): Promise<TgResponse<boolean>> {
    return this.call("unbanChatMember", {
      chat_id: chatId,
      user_id: userId,
      only_if_banned: onlyIfBanned,
    });
  }

  async restrictChatMember(
    chatId: number | string,
    userId: number,
    permissions: Record<string, boolean>,
    untilDate?: number,
  ): Promise<TgResponse<boolean>> {
    return this.call("restrictChatMember", {
      chat_id: chatId,
      user_id: userId,
      permissions,
      ...(untilDate ? { until_date: untilDate } : {}),
    });
  }

  async setWebhook(
    url: string,
    secretToken: string,
    allowedUpdates: string[],
  ): Promise<TgResponse<boolean>> {
    return this.call("setWebhook", {
      url,
      secret_token: secretToken,
      allowed_updates: allowedUpdates,
    });
  }
}
