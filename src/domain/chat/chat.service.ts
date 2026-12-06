/**
 * Chat service — orchestrates chat-related business logic.
 */

import type { ChatConfig } from "@core/types.js";
import { ChatRepository } from "./chat.repository.js";
import { ValidationError } from "@core/errors.js";
import {
  createChatConfig,
  mergeRoleNames,
  updateFilters,
  updateLanguage,
  updateWelcome,
  updateRules,
} from "./chat.entity.js";
import { MODERATION } from "@config/constants.js";

export class ChatService {
  constructor(private readonly repo: ChatRepository) {}

  async getOrCreateConfig(
    chatId: number,
    ownerId: number,
  ): Promise<ChatConfig> {
    let config = await this.repo.getConfig(chatId);
    if (!config) {
      config = createChatConfig(chatId, ownerId);
      await this.repo.saveConfig(config);
    }
    return config;
  }

  async getConfig(chatId: number): Promise<ChatConfig | null> {
    return this.repo.getConfig(chatId);
  }

  async getLanguage(chatId: number): Promise<string> {
    const config = await this.repo.getConfig(chatId);
    return config?.language || "ru";
  }

  async setLanguage(chatId: number, lang: string): Promise<void> {
    await this.repo.setLanguage(chatId, lang);
  }

  async getRoleNames(chatId: number): Promise<string[]> {
    const config = await this.repo.getConfig(chatId);
    if (!config) return [...MODERATION.ROLE_LEVELS];

    const custom = config.roleNames;
    return [...MODERATION.ROLE_LEVELS].map(
      (name, i) => custom[String(i + 1)] ?? name,
    );
  }

  async mergeRoleNames(
    chatId: number,
    partial: Record<string, string>,
  ): Promise<void> {
    await this.repo.mergeRoleNames(chatId, partial);
  }

  async getFilters(chatId: number): Promise<ChatConfig["filters"]> {
    const config = await this.repo.getConfig(chatId);
    return (
      config?.filters || {
        links: true,
        media: true,
        stickers: true,
        forwards: true,
      }
    );
  }

  async toggleFilter(
    chatId: number,
    key: keyof ChatConfig["filters"],
  ): Promise<ChatConfig["filters"]> {
    const config = await this.repo.getConfig(chatId);
    if (!config) throw new ValidationError("Chat not configured", { chatId });

    const updated = updateFilters(config, { [key]: !config.filters[key] });
    await this.repo.saveConfig(updated);
    return updated.filters;
  }

  async setFilters(
    chatId: number,
    filters: ChatConfig["filters"],
  ): Promise<void> {
    await this.repo.updateFilters(chatId, filters);
  }

  async getWelcome(chatId: number): Promise<string | null> {
    return this.repo.getWelcome(chatId);
  }

  async setWelcome(chatId: number, text: string | null): Promise<void> {
    await this.repo.setWelcome(chatId, text);
  }

  async getRules(chatId: number): Promise<string | null> {
    return this.repo.getRules(chatId);
  }

  async setRules(chatId: number, text: string): Promise<void> {
    await this.repo.setRules(chatId, text);
  }

  async getOwner(chatId: number): Promise<number | null> {
    return this.repo.getOwner(chatId);
  }

  async setOwner(chatId: number, ownerId: number): Promise<void> {
    await this.repo.setOwner(chatId, ownerId);
  }
}
