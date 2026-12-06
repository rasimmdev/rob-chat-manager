/**
 * Centralized constants — single source of truth for all magic numbers and limits.
 * Changing values here propagates everywhere without code modifications.
 */

export const ECONOMY = {
  START_BALANCE: 1000,
  DAILY_AMOUNT: 500,
  DAILY_COOLDOWN_MS: 24 * 60 * 60 * 1000,
  TRANSFER_MIN_AMOUNT: 1,
} as const;

export const GAMES = {
  COIN_FLIP: {
    MULTIPLIER: 2,
    MIN_BET: 1,
  },
  CARD_DUEL: {
    CHALLENGE_TTL_S: 300,
    MIN_BET: 1,
  },
  DICE: {
    MULTIPLIER: 5,
    MIN_BET: 1,
    SIDES: 6,
  },
  SLOTS: {
    MIN_BET: 10,
    REELS: 3,
    SYMBOLS: ["🍒", "🍋", "🍊", "🍇", "🔔", "⭐", "7️⃣"],
    PAYTABLE: {
      "7️⃣7️⃣7️⃣": 100,
      "⭐⭐⭐": 50,
      "🔔🔔🔔": 25,
      "🍇🍇🍇": 15,
      "🍊🍊🍊": 10,
      "🍋🍋🍋": 8,
      "🍒🍒🍒": 5,
      "any": 2, // any three matching
    },
  },
  RPS: {
    MIN_BET: 10,
    CHALLENGE_TTL_S: 120,
    WIN_MULTIPLIER: 1.9, // slightly less than 2x for house edge
  },
  QUIZ: {
    QUESTION_TTL_S: 30,
    CORRECT_REWARD: 100,
    STREAK_BONUS: 50,
    MAX_STREAK_BONUS: 500,
  },
} as const;

export const ADMIN_LEVELS = [
  "Мл. Модератор",
  "Модератор",
  "Ст. Модератор",
  "Куратор",
  "Администратор",
  "Ст. Администратор",
  "Владелец",
] as const;

export const MODERATION = {
  ROLE_LEVELS: ADMIN_LEVELS,
  MOD_MIN_LEVEL: 1,
  ROLE_MIN_LEVEL: 5,
  OWNER_LEVEL: 7,
  MAX_DURATION_MS: 366 * 24 * 60 * 60 * 1000,
  EXPIRY_INDEX_LIMIT: 2000,
  LOG_LIMIT: 500,
  LOGS_SHOWN: 10,
  DEFAULT_FILTERS: {
    links: true,
    media: true,
    stickers: true,
    forwards: true,
  } as const,
  MEDIA_KEYS: [
    "photo",
    "video",
    "document",
    "audio",
    "voice",
    "video_note",
    "animation",
  ] as const,
  MUTED_PERMISSIONS: {
    can_send_messages: false,
    can_send_audios: false,
    can_send_documents: false,
    can_send_photos: false,
    can_send_videos: false,
    can_send_video_notes: false,
    can_send_voice_notes: false,
    can_send_polls: false,
    can_send_other_messages: false,
    can_add_web_page_previews: false,
  } as const,
  UNMUTED_PERMISSIONS: {
    can_send_messages: true,
    can_send_audios: true,
    can_send_documents: true,
    can_send_photos: true,
    can_send_videos: true,
    can_send_video_notes: true,
    can_send_voice_notes: true,
    can_send_polls: true,
    can_send_other_messages: true,
    can_add_web_page_previews: true,
  } as const,
} as const;

export const SETUP = {
  STAGES: ["start", "lang", "roles", "filters", "welcome"] as const,
  ROLE_NAME_MAX_LENGTH: 30,
  WELCOME_MAX_LENGTH: 1000,
  RULES_MAX_LENGTH: 2000,
} as const;

export const KV_PREFIXES = {
  USER: "u:",
  USERNAME: "n:",
  CHAT_LANG: "cl:",
  CHAT_OWNER: "ow:",
  ADMIN_LEVEL: "adm:",
  ROLE_NAMES: "rn:",
  FILTERS: "flt:",
  WELCOME: "wel:",
  RULES: "rules:",
  WARNINGS: "wr:",
  EXPIRY_INDEX: "exp",
  BAN_LIST: "bl:",
  MUTE_LIST: "ml:",
  LOGS: "log:",
  SETUP_STATE: "st:",
  SETUP_MESSAGE: "sm:",
  CARD_CHALLENGE: "chal:",
  RPS_CHALLENGE: "rps_chal:",
  QUIZ_SESSION: "quiz:",
} as const;

export const TIME = {
  DAY_MS: 24 * 60 * 60 * 1000,
  UNIT_MS: {
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  },
  FOREVER_WORDS: ["inf", "forever", "навсегда"] as const,
} as const;

export const CARD_RANKS = {
  11: "Валет",
  12: "Дама",
  13: "Король",
  14: "Туз",
} as const;

export const SIDE_ALIASES = {
  орёл: "heads",
  орел: "heads",
  heads: "heads",
  решка: "tails",
  tails: "tails",
} as const;

export const UNIT_ALIASES = {
  m: "m",
  м: "m",
  h: "h",
  ч: "h",
  d: "d",
  д: "d",
} as const;

export const ADMIN_ACTIONS = [
  "ban",
  "unban",
  "mute",
  "unmute",
  "warn",
  "banlist",
  "mutelist",
  "logs",
  "role",
] as const;
