/**
 * Core domain types — pure TypeScript, no external dependencies.
 * These define the shape of our data across the entire application.
 */

import type { Language } from "../config/messages.js";

export type { Language };

/** Telegram user (minimal subset we care about) */
export interface TgUser {
  id: number;
  is_bot: boolean;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

/** Telegram chat (minimal subset) */
export interface TgChat {
  id: number;
  type: "private" | "group" | "supergroup" | "channel";
  title?: string;
  username?: string;
}

/** Telegram message (minimal subset) */
export interface TgMessage {
  message_id: number;
  from?: TgUser;
  chat: TgChat;
  date: number;
  text?: string;
  entities?: TgMessageEntity[];
  caption_entities?: TgMessageEntity[];
  reply_to_message?: TgMessage;
  new_chat_members?: TgUser[];
  forward_origin?: unknown;
  forward_date?: number;
  photo?: TgPhotoSize[];
  video?: TgVideo;
  document?: TgDocument;
  audio?: TgAudio;
  voice?: TgVoice;
  video_note?: TgVideoNote;
  animation?: TgAnimation;
  sticker?: TgSticker;
}

export interface TgMessageEntity {
  type: string;
  offset: number;
  length: number;
  url?: string;
  user?: TgUser;
}

export interface TgPhotoSize {
  file_id: string;
  width: number;
  height: number;
  file_size?: number;
}

export interface TgVideo {
  file_id: string;
  width: number;
  height: number;
  duration: number;
  file_size?: number;
}

export interface TgDocument {
  file_id: string;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
}

export interface TgAudio {
  file_id: string;
  duration: number;
  performer?: string;
  title?: string;
  file_size?: number;
}

export interface TgVoice {
  file_id: string;
  duration: number;
  mime_type?: string;
  file_size?: number;
}

export interface TgVideoNote {
  file_id: string;
  length: number;
  duration: number;
  file_size?: number;
}

export interface TgAnimation {
  file_id: string;
  width: number;
  height: number;
  duration: number;
  file_size?: number;
}

export interface TgSticker {
  file_id: string;
  width: number;
  height: number;
  is_animated: boolean;
  is_video: boolean;
  file_size?: number;
}

export interface TgChatMember {
  user: TgUser;
  status:
    "creator" | "administrator" | "member" | "restricted" | "left" | "kicked";
  can_restrict_members?: boolean;
  until_date?: number;
}

export interface TgUpdate {
  update_id: number;
  message?: TgMessage;
  callback_query?: TgCallbackQuery;
  my_chat_member?: TgChatMemberUpdate;
}

export interface TgCallbackQuery {
  id: string;
  from: TgUser;
  message?: TgMessage;
  data?: string;
}

export interface TgChatMemberUpdate {
  chat: TgChat;
  from: TgUser;
  date: number;
  old_chat_member: TgChatMember;
  new_chat_member: TgChatMember;
}

/** Telegram API response wrapper */
export interface TgResponse<T> {
  ok: boolean;
  result?: T;
  description?: string;
  error_code?: number;
  parameters?: { retry_after: number };
}

/** User in our system */
export interface User {
  id: number;
  name: string;
  username: string | null;
  balance: number;
  lastDaily: number; // unix ms
}

/** Chat configuration */
export interface ChatConfig {
  id: number;
  language: Language;
  ownerId: number;
  roleNames: Record<string, string>; // level (1-6) -> custom name
  filters: ChatFilters;
  welcomeMessage: string | null;
  rules: string | null;
}

export interface ChatFilters {
  links: boolean;
  media: boolean;
  stickers: boolean;
  forwards: boolean;
}

/** Admin level for a user in a specific chat */
export interface AdminLevel {
  chatId: number;
  userId: number;
  level: number; // 0 = none, 1-7 = role level
}

/** Moderation record (ban/mute/warn/unban/unmute) */
export interface ModerationRecord {
  action: "ban" | "mute" | "warn" | "unban" | "unmute";
  target: UserRef;
  admin: UserRef;
  reason: string;
  duration: string | null; // human-readable, e.g. "3h"
  until: number | null; // unix seconds, null = forever
  at: number; // unix seconds
}

export interface UserRef {
  id: number;
  name: string;
}

/** Expiry index entry for scheduled notifications */
export interface ExpiryEntry {
  chatId: number;
  user: UserRef;
  kind: "mute" | "warn";
  at: number | null; // unix seconds, null = remove from index
}

/** Card duel challenge */
export interface CardChallenge {
  challenger: UserRef;
  target: UserRef;
  bet: number;
  at: number; // unix seconds
}

/** RPS challenge */
export interface RpsChallenge {
  from: UserRef;
  to: UserRef;
  bet: number;
  fromChoice: RpsChoice | null;
  toChoice: RpsChoice | null;
  at: number;
}

export type RpsChoice = "rock" | "paper" | "scissors";

/** Quiz question */
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number; // 0-based
  category?: string;
}

/** Quiz session */
export interface QuizSession {
  userId: number;
  chatId: number;
  question: QuizQuestion;
  streak: number;
  at: number; // unix seconds
}

/** Setup state for founder onboarding */
export interface SetupState {
  chatId: number;
  stage: "start" | "lang" | "roles" | "filters" | "welcome";
  tempRoleNames?: Record<string, string>;
  tempFilters?: ChatFilters;
}

/** KV storage keys (typed) */
export type KvKey =
  | `u:${number}` // User
  | `n:${string}` // Username -> userId
  | `cl:${number}` // Chat language
  | `ow:${number}` // Chat owner
  | `adm:${number}:${number}` // Admin level
  | `rn:${number}` // Role names
  | `flt:${number}` // Filters
  | `wel:${number}` // Welcome message
  | `rules:${number}` // Rules
  | `wr:${number}:${number}` // Warnings
  | `exp` // Expiry index
  | `bl:${number}` // Ban list
  | `ml:${number}` // Mute list
  | `log:${number}` // Logs
  | `st:${number}` // Setup state
  | `sm:${number}` // Setup message ID
  | `chal:${number}:${number}` // Card challenge
  | `rps_chal:${number}:${number}` // RPS challenge
  | `quiz:${number}`; // Quiz session

/** Environment bindings */
export interface Env {
  BOT_TOKEN: string;
  WEBHOOK_SECRET: string;
  BOT_KV: KVNamespace;
}

/** Telegram chat administrators list */
export type TgChatAdministrators = TgChatMember[];

/** KV namespace interface (subset we use) */
export interface KVNamespace {
  get(key: string, type?: "text"): Promise<string | null>;
  get(key: string, type: "json"): Promise<unknown>;
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number; expiration?: number },
  ): Promise<void>;
  delete(key: string): Promise<void>;
  list(options?: {
    prefix?: string;
    limit?: number;
  }): Promise<{ keys: { name: string }[] }>;
}

/** Result of a command handler */
export interface CommandResult {
  handled: boolean;
  response?: TgResponse<unknown>;
}

/** Parsed command */
export interface ParsedCommand {
  action: string | null;
  args: string[];
  rawText: string;
}
