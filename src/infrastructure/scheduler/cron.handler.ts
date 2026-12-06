/**
 * Scheduled tasks handler — runs via Cloudflare Workers cron trigger.
 */

import type { Env } from "@core/types.js";
import { ExpiryTracker } from "@domain/moderation/expiry.tracker.js";
import { ModerationRepository } from "@domain/moderation/moderation.repository.js";
import { ChatService } from "@domain/chat/chat.service.js";
import { TelegramApi } from "@presentation/telegram/api.js";
import { KvStore } from "@core/kv.js";

export async function handleCron(env: Env): Promise<void> {
  const kv = new KvStore(env.BOT_KV);
  const moderationRepo = new ModerationRepository(kv);
  const chatService = new ChatService(new (class extends ChatService {
    constructor() { super(null as any); }
  })(kv)); // Placeholder - will be properly wired in main

  const telegram = new TelegramApi(env);
  const tracker = new ExpiryTracker(moderationRepo, chatService, telegram);

  await tracker.processExpired();
}

export async function handleScheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
  ctx.waitUntil(handleCron(env));
}