/**
 * Expiry notification tracker — runs via cron, notifies users when mute/warn expires.
 */

import type { ExpiryEntry, UserRef } from "@core/types.js";
import { ModerationRepository } from "./moderation.repository.js";
import { ChatService } from "@domain/chat/chat.service.js";
import { TelegramApi } from "@presentation/telegram/api.js";

export class ExpiryTracker {
  constructor(
    private readonly repo: ModerationRepository,
    private readonly chatService: ChatService,
    private readonly telegram: TelegramApi,
  ) {}

  async processExpired(): Promise<void> {
    const due = await this.repo.getDueExpiries();
    if (due.length === 0) return;

    // Clear processed entries atomically
    await this.repo.clearExpiries(due);

    // Group by chat to minimize language lookups
    const byChat = new Map<number, ExpiryEntry[]>();
    for (const entry of due) {
      const arr = byChat.get(entry.chatId) || [];
      arr.push(entry);
      byChat.set(entry.chatId, arr);
    }

    for (const [chatId, entries] of byChat) {
      const lang = await this.chatService.getLanguage(chatId);
      const t = lang === "en" ? EXPIRED_EN : EXPIRED_RU;

      for (const entry of entries) {
        try {
          await this.telegram.sendMessage(chatId, t(entry.user), {
            parse_mode: "HTML",
          });
        } catch (err) {
          console.error("Expiry notification failed:", err);
        }
      }
    }
  }
}

const EXPIRED_RU = (user: UserRef) =>
  `${user.name}, твое наказание уже прошло. Но помни, что его всегда можно выдать повторно...`;

const EXPIRED_EN = (user: UserRef) =>
  `${user.name}, your punishment is over. But remember, it can always be issued again...`;
