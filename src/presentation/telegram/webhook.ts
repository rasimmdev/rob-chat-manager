/**
 * Webhook handling — validation, parsing, routing.
 */

import type { Env, TgUpdate } from "@core/types.js";
import { TelegramApi } from "./api.js";

export interface WebhookContext {
  env: Env;
  api: TelegramApi;
  update: TgUpdate;
}

export async function handleWebhook(
  request: Request,
  env: Env,
): Promise<Response> {
  const url = new URL(request.url);

  // Setup endpoint
  if (url.pathname === "/set-webhook" && request.method === "POST") {
    return handleSetWebhook(request, env);
  }

  // Main webhook
  if (url.pathname !== "/webhook" || request.method !== "POST") {
    return new Response("John Cena bot is running");
  }

  // Verify secret token
  const secretToken = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
  if (secretToken !== env.WEBHOOK_SECRET) {
    return new Response("Forbidden", { status: 403 });
  }

  let update: TgUpdate;
  try {
    update = await request.json();
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  // Process update asynchronously, always return 200 to Telegram
  const api = new TelegramApi(env);
  processUpdate(update, env, api).catch((err) =>
    console.error("Update processing failed:", err),
  );

  return new Response("ok");
}

async function handleSetWebhook(request: Request, env: Env): Promise<Response> {
  const setupKey = request.headers.get("X-Setup-Key");
  if (setupKey !== env.WEBHOOK_SECRET) {
    return new Response("Forbidden", { status: 403 });
  }

  const url = new URL(request.url);
  const api = new TelegramApi(env);
  const result = await api.setWebhook(
    `${url.origin}/webhook`,
    env.WEBHOOK_SECRET,
    ["message", "callback_query", "my_chat_member"],
  );
  return Response.json(result);
}

async function processUpdate(
  update: TgUpdate,
  env: Env,
  api: TelegramApi,
): Promise<void> {
  // This will be wired to the command router in main.ts
  // For now, just log
  console.log("Processing update:", update.update_id);
}
