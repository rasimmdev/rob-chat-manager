/**
 * Main entry point — composition root, wires all dependencies.
 * Cloudflare Worker with scheduled cron and webhook endpoints.
 */

import type {
  Env,
  TgUpdate,
  TgMessage,
  TgCallbackQuery,
  TgChatMemberUpdate,
  TgChatMember,
  Language,
} from "./core/types.js";
import { KvStore } from "./core/kv.js";
import { TelegramApi } from "./presentation/telegram/api.js";
import { handleWebhook } from "./presentation/telegram/webhook.js";
import { handleHealth } from "./infrastructure/health/health.check.js";
import { handleScheduled } from "./infrastructure/scheduler/cron.handler.js";
import { UserService } from "./domain/user/user.service.js";
import { UserRepository } from "./domain/user/user.repository.js";
import { ChatService } from "./domain/chat/chat.service.js";
import { ChatRepository } from "./domain/chat/chat.repository.js";
import { ModerationService } from "./domain/moderation/moderation.service.js";
import { ModerationRepository } from "./domain/moderation/moderation.repository.js";
import { EconomyService } from "./domain/economy/economy.service.js";
import { ExpiryTracker } from "./domain/moderation/expiry.tracker.js";
import { CoinFlipHandler } from "./domain/games/coin-flip/coin-flip.handler.js";
import { DiceHandler } from "./domain/games/dice/dice.handler.js";
import { SlotsHandler } from "./domain/games/slots/slots.handler.js";
import { QuizHandler } from "./domain/games/quiz/quiz.handler.js";
import { CardDuelHandler } from "./domain/games/card-duel/card-duel.handler.js";
import { RpsHandler } from "./domain/games/rps/rps.handler.js";
import { commandRouter } from "./presentation/commands/command.router.js";
import { createUserCommands } from "./presentation/commands/user.commands.js";
import { createAdminCommands } from "./presentation/commands/admin.commands.js";
import { createSetupCommands } from "./presentation/commands/setup.commands.js";
import { createGameCommands } from "./presentation/commands/game.commands.js";
import { findAction, resolveChatLanguage, t } from "./core/i18n.js";
import { ADMIN_ACTIONS, MODERATION } from "./config/constants.js";
import { link, esc } from "./presentation/telegram/formatters.js";
import { parseDuration } from "./core/utils.js";
import { TIME } from "./config/constants.js";

// --- Dependency Container ---
interface Container {
  kv: KvStore;
  telegram: TelegramApi;
  userService: UserService;
  chatService: ChatService;
  moderation: ModerationService;
  economy: EconomyService;
  expiryTracker: ExpiryTracker;
  coinFlip: CoinFlipHandler;
  dice: DiceHandler;
  slots: SlotsHandler;
  quiz: QuizHandler;
  cardDuel: CardDuelHandler;
  rps: RpsHandler;
}

function createContainer(env: Env): Container {
  const kv = new KvStore(env.BOT_KV);
  const telegram = new TelegramApi(env);

  // Repositories
  const userRepo = new UserRepository(kv);
  const chatRepo = new ChatRepository(kv);
  const moderationRepo = new ModerationRepository(kv);

  // Services
  const userService = new UserService(userRepo);
  const chatService = new ChatService(chatRepo);
  const moderation = new ModerationService(
    moderationRepo,
    userService,
    chatService,
  );
  const economy = new EconomyService(userService);
  const expiryTracker = new ExpiryTracker(
    moderationRepo,
    chatService,
    telegram,
  );

  // Game handlers
  const coinFlip = new CoinFlipHandler(economy);
  const dice = new DiceHandler(economy);
  const slots = new SlotsHandler(economy);
  const quiz = new QuizHandler(economy, kv);
  const cardDuel = new CardDuelHandler(economy, kv);
  const rps = new RpsHandler(economy, kv);

  return {
    kv,
    telegram,
    userService,
    chatService,
    moderation,
    economy,
    expiryTracker,
    coinFlip,
    dice,
    slots,
    quiz,
    cardDuel,
    rps,
  };
}

// --- Command Router Setup ---
function setupRouter(container: Container): void {
  const {
    userService,
    economy,
    coinFlip,
    dice,
    slots,
    quiz,
    cardDuel,
    rps,
    moderation,
    chatService,
    telegram,
  } = container;

  // User commands
  const userCmds = createUserCommands(
    userService,
    economy,
    coinFlip,
    dice,
    slots,
    quiz,
    cardDuel,
    rps,
  );
  for (const [action, handler] of Object.entries(userCmds)) {
    commandRouter.registerUser(action, async (ctx) => {
      await handler({
        ...ctx,
        send: (text, extra) => sendMessage(container, ctx, text, extra),
      });
    });
  }

  // Admin commands
  const adminCmds = createAdminCommands(moderation, chatService, userService);
  for (const [action, handler] of Object.entries(adminCmds)) {
    commandRouter.registerAdmin(action, async (ctx) => {
      await handler({
        ...ctx,
        send: (text, extra) => sendMessage(container, ctx, text, extra),
      });
    });
  }

  // Setup commands
  const setupCmds = createSetupCommands(chatService, container.kv);
  for (const [action, handler] of Object.entries(setupCmds)) {
    commandRouter.registerSetup(action, async (ctx) => {
      await handler({
        ...ctx,
        send: (text, extra) => sendMessage(container, ctx, text, extra),
      });
    });
  }

  // Game commands
  const gameCmds = createGameCommands(cardDuel, rps, quiz);
  for (const [action, handler] of Object.entries(gameCmds)) {
    commandRouter.registerUser(action, async (ctx) => {
      await handler({
        ...ctx,
        send: (text, extra) => sendMessage(container, ctx, text, extra),
      });
    });
  }
}

// --- Message Sending Helper ---
async function sendMessage(
  container: Container,
  ctx: { message: TgMessage; lang: Language },
  text: string,
  extra: Record<string, unknown> = {},
): Promise<void> {
  await container.telegram.sendMessage(ctx.message.chat.id, text, {
    parse_mode: "HTML",
    ...extra,
  });
}

// --- Update Handlers ---
async function handleMyChatMember(
  update: TgChatMemberUpdate,
  container: Container,
): Promise<void> {
  const { telegram, chatService } = container;
  const chat = update.chat;
  if (!chat || (chat.type !== "group" && chat.type !== "supergroup")) return;

  const next = update.new_chat_member?.status;
  const prev = update.old_chat_member?.status;
  const joined =
    (next === "member" || next === "administrator") &&
    (prev === "left" || prev === "kicked");
  const hadRights =
    prev === "administrator" &&
    update.old_chat_member?.can_restrict_members === true;
  const gotRights =
    next === "administrator" &&
    update.new_chat_member?.can_restrict_members === true;

  if (!joined && gotRights && !hadRights) {
    const lang = (await chatService.getLanguage(chat.id)) as Language;
    await telegram.sendMessage(chat.id, t(lang).ready);
    return;
  }

  if (!joined) return;

  // Find founder
  const admins = await telegram.getChatAdministrators(chat.id);
  const founder =
    admins.ok && admins.result
      ? admins.result.find((m: TgChatMember) => m.status === "creator")
      : null;
  if (!founder) {
    await telegram.sendMessage(chat.id, t("ru" as Language).noFounder);
    return;
  }

  const ownerId = founder.user.id;
  await container.kv.setChatOwner(chat.id, ownerId);
  await container.kv.setAdminLevel(chat.id, ownerId, MODERATION.OWNER_LEVEL);
  await container.kv.setSetupState(ownerId, {
    chatId: chat.id,
    stage: "start",
  });

  // Try DM founder
  const intro = await telegram.sendMessage(
    ownerId,
    t("ru" as Language).setupIntro,
  );
  if (intro.ok) return;

  // Fallback: button in group
  const me = await telegram.getMe();
  if (!me.ok || !me.result?.username) return;
  const lang = (await chatService.getLanguage(chat.id)) as Language;
  const T = t(lang);
  const note = await telegram.sendMessage(chat.id, T.setupHint, {
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: T.setupOpen,
            url: `https://t.me/${me.result!.username}?start=setup_${chat.id}`,
          },
        ],
      ],
    },
  });
  if (note.ok && note.result?.message_id)
    await container.kv.setSetupMessageId(chat.id, note.result.message_id);
}

async function handleCallback(
  cq: TgCallbackQuery,
  container: Container,
): Promise<void> {
  const { telegram, chatService, kv, cardDuel, rps, quiz } = container;
  const ack = (extra: Record<string, unknown> = {}) => {
    telegram.answerCallbackQuery(cq.id, extra);
  };
  const msg = cq.message;
  if (!msg?.chat || msg.chat.type !== "private") return ack();

  const st = await kv.getSetupState(cq.from.id);
  if (!st) return ack();
  if ((await kv.getChatOwner(st.chatId)) !== cq.from.id) return ack();

  const data = cq.data ?? "";
  const dmId = msg.chat.id;

  // Language selection
  const langMatch = /^lang:(ru|en)$/.exec(data);
  if (langMatch && st.stage === "lang") {
    const lang = langMatch[1] as Language;
    await kv.setChatLanguage(st.chatId, lang);
    await kv.setSetupState(cq.from.id, { chatId: st.chatId, stage: "roles" });
    await ack();
    await telegram.editMessageText(dmId, msg.message_id, t(lang).langSet);
    await telegram.sendMessage(
      dmId,
      t(lang).rolesStep(await chatService.getRoleNames(st.chatId)),
    );
    return;
  }

  const lang = (await chatService.getLanguage(st.chatId)) as Language;
  const T = t(lang);

  // Filter toggles
  const fMatch = /^flt:(links|media|stickers|forwards)$/.exec(data);
  if (fMatch && st.stage === "filters") {
    const filters = await chatService.getFilters(st.chatId);
    filters[fMatch[1] as keyof typeof filters] =
      !filters[fMatch[1] as keyof typeof filters];
    await chatService.toggleFilter(
      st.chatId,
      fMatch[1] as keyof typeof filters,
    );
    await ack();
    await telegram.editMessageReplyMarkup(dmId, msg.message_id, {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: `${filters.links ? "✅" : "🚫"} ${T.fLinks}`,
              callback_data: "flt:links",
            },
            {
              text: `${filters.media ? "✅" : "🚫"} ${T.fMedia}`,
              callback_data: "flt:media",
            },
          ],
          [
            {
              text: `${filters.stickers ? "✅" : "🚫"} ${T.fStickers}`,
              callback_data: "flt:stickers",
            },
            {
              text: `${filters.forwards ? "✅" : "🚫"} ${T.fForwards}`,
              callback_data: "flt:forwards",
            },
          ],
          [{ text: T.fNext, callback_data: "flt:next" }],
        ],
      },
    });
    return;
  }

  if (data === "flt:next" && st.stage === "filters") {
    await kv.setSetupState(cq.from.id, { chatId: st.chatId, stage: "welcome" });
    await ack();
    await telegram.sendMessage(dmId, T.welcomeStep);
    return;
  }

  // Game callbacks
  if (data.startsWith("rps:")) {
    const choice = data.slice(4) as "rock" | "paper" | "scissors";
    // Find challenge where user is target
    // Simplified - would need proper challenge lookup
    return ack();
  }

  if (data.startsWith("quiz:")) {
    const answer = parseInt(data.slice(5), 10);
    if (answer >= 1 && answer <= 4) {
      const result = await quiz.answer({ userId: cq.from.id, answer, lang });
      await telegram.editMessageText(dmId, msg.message_id, result.message, {
        parse_mode: "HTML",
      });
    }
    return ack();
  }

  return ack();
}

async function handleMessage(
  msg: TgMessage,
  container: Container,
): Promise<void> {
  const { telegram, chatService, userService, moderation, economy, kv } =
    container;

  if (!msg.from || msg.from.is_bot) return;
  if (typeof msg.text !== "string") return;

  const chatId = msg.chat.id;
  const isGroup = msg.chat.type === "group" || msg.chat.type === "supergroup";
  const isPrivate = msg.chat.type === "private";
  const text = msg.text.trim();
  if (!text) return;

  // New members
  if (isGroup && msg.new_chat_members?.length) {
    const welcome = await chatService.getWelcome(chatId);
    if (welcome) {
      for (const member of msg.new_chat_members) {
        if (member.is_bot) continue;
        await telegram.sendMessage(
          chatId,
          welcome.replace(
            "{user}",
            link(member.id, member.first_name || "User"),
          ),
          { parse_mode: "HTML" },
        );
      }
    }
    return;
  }

  // Auto-filters
  if (isGroup) {
    const filters = await chatService.getFilters(chatId);
    const entities = [...(msg.entities ?? []), ...(msg.caption_entities ?? [])];
    const violates =
      (!filters.links &&
        entities.some((e) => e.type === "url" || e.type === "text_link")) ||
      (!filters.media &&
        [
          "photo",
          "video",
          "document",
          "audio",
          "voice",
          "video_note",
          "animation",
        ].some((k) => msg[k as keyof TgMessage])) ||
      (!filters.stickers && msg.sticker) ||
      (!filters.forwards && (msg.forward_origin || msg.forward_date));

    if (violates) {
      const level = await getAdminLevel(container, chatId, msg.from.id);
      if (level < MODERATION.MOD_MIN_LEVEL) {
        await telegram.deleteMessage(chatId, msg.message_id);
        return;
      }
    }
  }

  // Setup flow in private
  if (isPrivate && (await kv.getSetupState(msg.from.id))) {
    // Handled via command router
    const lang = await resolveChatLanguage(kv, msg.chat.id);
    await commandRouter.routeMessage(msg, lang, false);
    return;
  }

  // /start with payload
  if (isPrivate && /^\/start(\s|$|@)/i.test(text)) {
    const param = text.split(/\s+/)[1] ?? "";
    if (param.startsWith("setup_")) {
      const chatId = Number(param.slice("setup_".length));
      if (
        Number.isSafeInteger(chatId) &&
        (await kv.getChatOwner(chatId)) === msg.from.id
      ) {
        await kv.deleteSetupMessageId(chatId);
        await kv.setSetupState(msg.from.id, { chatId, stage: "start" });
        await telegram.sendMessage(msg.chat.id, t("ru").setupIntro);
        return;
      }
      await telegram.sendMessage(msg.chat.id, t("ru").setupOwnerOnly);
      return;
    }
    const lang = await resolveChatLanguage(kv, msg.chat.id);
    const messages = t(lang);
    await telegram.sendMessage(
      msg.chat.id,
      messages.help((a) => (messages as any)[`cmd_${a}`]?.[0] ?? a),
    );
    return;
  }

  // Regular commands
  const lang = await resolveChatLanguage(kv, chatId);
  await commandRouter.routeMessage(msg, lang, isGroup);
}

async function getAdminLevel(
  container: Container,
  chatId: number,
  userId: number,
): Promise<number> {
  if (userId === (await container.kv.getChatOwner(chatId)))
    return MODERATION.OWNER_LEVEL;
  const member = await container.telegram.getChatMember(chatId, userId);
  if (
    member.ok &&
    member.result &&
    (member.result.status === "creator" ||
      member.result.status === "administrator")
  ) {
    return await container.kv.getAdminLevel(chatId, userId);
  }
  return 0;
}

// --- Cloudflare Worker Export ---
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Health check
    if (url.pathname === "/health") {
      return handleHealth(env);
    }

    // Webhook & setup
    return handleWebhook(request, env);
  },

  async scheduled(
    event: ScheduledEvent,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    const container = createContainer(env);
    const { expiryTracker } = container;
    ctx.waitUntil(expiryTracker.processExpired());
  },
};

// Initialize router on module load (for fetch handler)
function initRouter(env: Env): void {
  const container = createContainer(env);
  setupRouter(container);
}

// We need to initialize per-request since env is not available at module level
// The fetch handler will create container and setup router
