/**
 * Chat domain entity — pure, no dependencies.
 */

import type { ChatConfig, ChatFilters } from "@core/types.js";
import { DEFAULT_LANGUAGE } from "@config/messages.js";
import { MODERATION } from "@config/constants.js";

export function createChatConfig(chatId: number, ownerId: number): ChatConfig {
  return {
    id: chatId,
    language: DEFAULT_LANGUAGE,
    ownerId,
    roleNames: {},
    filters: { ...MODERATION.DEFAULT_FILTERS },
    welcomeMessage: null,
    rules: null,
  };
}

export function mergeRoleNames(
  config: ChatConfig,
  partial: Record<string, string>,
): ChatConfig {
  return { ...config, roleNames: { ...config.roleNames, ...partial } };
}

export function updateFilters(
  config: ChatConfig,
  filters: Partial<ChatFilters>,
): ChatConfig {
  return { ...config, filters: { ...config.filters, ...filters } };
}

export function updateLanguage(
  config: ChatConfig,
  language: string,
): ChatConfig {
  return { ...config, language: language as "ru" | "en" };
}

export function updateWelcome(
  config: ChatConfig,
  text: string | null,
): ChatConfig {
  return { ...config, welcomeMessage: text };
}

export function updateRules(config: ChatConfig, text: string): ChatConfig {
  return { ...config, rules: text };
}
