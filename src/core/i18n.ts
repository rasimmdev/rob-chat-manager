/**
 * Internationalization helpers — language detection, command aliases, formatting.
 * Single source of truth for "what language is this chat/user?".
 */

import type { Language, Messages } from "@config/messages.js";
import { getMessages, DEFAULT_LANGUAGE } from "@config/messages.js";
import { ADMIN_LEVELS } from "@config/constants.js";
import { normLevelName } from "./utils.js";

/** Resolve language for a chat */
export async function resolveChatLanguage(
  store: { getChatLanguage(chatId: number): Promise<string | null> },
  chatId: number,
): Promise<Language> {
  const stored = await store.getChatLanguage(chatId);
  return (stored as Language) ?? DEFAULT_LANGUAGE;
}

/** Get localized messages for a language — only message functions, not command aliases */
export function t(lang: Language): Omit<Messages, keyof CommandAliases> {
  const all = getMessages(lang);
  const {
    cmd_balance,
    cmd_daily,
    cmd_top,
    cmd_give,
    cmd_flip,
    cmd_ace,
    cmd_dice,
    cmd_slots,
    cmd_rps,
    cmd_quiz,
    cmd_accept,
    cmd_decline,
    cmd_ban,
    cmd_unban,
    cmd_mute,
    cmd_unmute,
    cmd_warn,
    cmd_banlist,
    cmd_mutelist,
    cmd_logs,
    cmd_role,
    cmd_rules,
    cmd_help,
    ...messages
  } = all;
  return messages as Omit<Messages, keyof CommandAliases>;
}

/** Get command aliases for a language */
export function getCommandAliases(lang: Language): CommandAliases {
  const all = getMessages(lang);
  return {
    cmd_balance: all.cmd_balance as string[],
    cmd_daily: all.cmd_daily as string[],
    cmd_top: all.cmd_top as string[],
    cmd_give: all.cmd_give as string[],
    cmd_flip: all.cmd_flip as string[],
    cmd_ace: all.cmd_ace as string[],
    cmd_dice: all.cmd_dice as string[],
    cmd_slots: all.cmd_slots as string[],
    cmd_rps: all.cmd_rps as string[],
    cmd_quiz: all.cmd_quiz as string[],
    cmd_accept: all.cmd_accept as string[],
    cmd_decline: all.cmd_decline as string[],
    cmd_ban: all.cmd_ban as string[],
    cmd_unban: all.cmd_unban as string[],
    cmd_mute: all.cmd_mute as string[],
    cmd_unmute: all.cmd_unmute as string[],
    cmd_warn: all.cmd_warn as string[],
    cmd_banlist: all.cmd_banlist as string[],
    cmd_mutelist: all.cmd_mutelist as string[],
    cmd_logs: all.cmd_logs as string[],
    cmd_role: all.cmd_role as string[],
    cmd_rules: all.cmd_rules as string[],
    cmd_help: all.cmd_help as string[],
  };
}

/** Get canonical command name for a language (first alias) */
export function canonicalCommand(lang: Language, action: string): string {
  const aliases = getCommandAliases(lang);
  const key = `cmd_${action}` as keyof CommandAliases;
  return aliases[key]?.[0] ?? action;
}

/** Check if a word matches any alias for an action in a language */
export function matchesCommand(
  lang: Language,
  word: string,
  action: string,
): boolean {
  const aliases = getCommandAliases(lang);
  const key = `cmd_${action}` as keyof CommandAliases;
  return aliases[key]?.includes(word.toLowerCase()) ?? false;
}

/** Find which action a word maps to in a language */
export function findAction(lang: Language, word: string): string | null {
  const aliases = getCommandAliases(lang);
  const lower = word.toLowerCase();
  for (const [key, aliasList] of Object.entries(aliases)) {
    if (key.startsWith("cmd_") && aliasList.includes(lower)) {
      return key.slice(4);
    }
  }
  return null;
}

/** Format admin level name for display */
export function formatLevelName(
  lang: Language,
  level: number,
  customNames: Record<string, string>,
): string {
  const baseNames = lang === "ru" ? ADMIN_LEVELS : ADMIN_LEVELS;
  const custom = customNames[String(level)];
  const base = baseNames[level - 1];
  return custom ?? base ?? `Level ${level}`;
}

/** Parse level from user input (number or name) */
export function parseLevelInput(
  input: string,
  customNames: Record<string, string>,
): number | null {
  const trimmed = input.trim();
  if (/^[0-7]$/.test(trimmed)) return Number(trimmed);

  const normalized = normLevelName(trimmed);
  if (!normalized) return null;

  // Check custom names first
  for (const [level, name] of Object.entries(customNames)) {
    if (normLevelName(name) === normalized) return Number(level);
  }

  // Check base names (RU)
  const baseNames = Array.from(ADMIN_LEVELS).slice(0, 6);
  for (let i = 0; i < baseNames.length; i++) {
    const name = baseNames[i];
    if (name && normLevelName(name) === normalized) return i + 1;
  }

  return null;
}

// Type for command aliases
interface CommandAliases {
  cmd_balance: string[];
  cmd_daily: string[];
  cmd_top: string[];
  cmd_give: string[];
  cmd_flip: string[];
  cmd_ace: string[];
  cmd_dice: string[];
  cmd_slots: string[];
  cmd_rps: string[];
  cmd_quiz: string[];
  cmd_accept: string[];
  cmd_decline: string[];
  cmd_ban: string[];
  cmd_unban: string[];
  cmd_mute: string[];
  cmd_unmute: string[];
  cmd_warn: string[];
  cmd_banlist: string[];
  cmd_mutelist: string[];
  cmd_logs: string[];
  cmd_role: string[];
  cmd_rules: string[];
  cmd_help: string[];
}
