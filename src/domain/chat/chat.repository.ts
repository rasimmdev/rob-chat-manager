/**
 * Chat repository — abstracts KV storage for ChatConfig entities.
 */

import type { ChatConfig } from "@core/types.js";
import { KvStore } from "@core/kv.js";

export class ChatRepository {
  constructor(private readonly kv: KvStore) {}

  async getConfig(chatId: number): Promise<ChatConfig | null> {
    const [language, ownerId, roleNames, filters, welcome, rules] =
      await Promise.all([
        this.kv.getChatLanguage(chatId),
        this.kv.getChatOwner(chatId),
        this.kv.getRoleNames(chatId),
        this.kv.getFilters(chatId),
        this.kv.getWelcome(chatId),
        this.kv.getRules(chatId),
      ]);

    if (!language && !ownerId) return null;

    return {
      id: chatId,
      language: (language as "ru" | "en") || "ru",
      ownerId: ownerId || 0,
      roleNames: roleNames || {},
      filters: filters || {
        links: true,
        media: true,
        stickers: true,
        forwards: true,
      },
      welcomeMessage: welcome,
      rules,
    };
  }

  async saveConfig(config: ChatConfig): Promise<void> {
    await Promise.all([
      this.kv.setChatLanguage(config.id, config.language),
      this.kv.setChatOwner(config.id, config.ownerId),
      this.kv.setRoleNames(config.id, config.roleNames),
      this.kv.setFilters(config.id, config.filters),
      config.welcomeMessage
        ? this.kv.setWelcome(config.id, config.welcomeMessage)
        : this.kv.setWelcome(config.id, null),
      config.rules
        ? this.kv.setRules(config.id, config.rules)
        : Promise.resolve(),
    ]);
  }

  async mergeRoleNames(
    chatId: number,
    partial: Record<string, string>,
  ): Promise<void> {
    await this.kv.mergeRoleNames(chatId, partial);
  }

  async updateFilters(
    chatId: number,
    filters: Partial<ChatConfig["filters"]>,
  ): Promise<void> {
    const current = await this.kv.getFilters(chatId);
    await this.kv.setFilters(chatId, { ...current, ...filters });
  }

  async setLanguage(chatId: number, lang: string): Promise<void> {
    await this.kv.setChatLanguage(chatId, lang);
  }

  async setWelcome(chatId: number, text: string | null): Promise<void> {
    await this.kv.setWelcome(chatId, text);
  }

  async setRules(chatId: number, text: string): Promise<void> {
    await this.kv.setRules(chatId, text);
  }

  async getRoleNames(chatId: number): Promise<Record<string, string>> {
    return this.kv.getRoleNames(chatId);
  }

  async getFilters(chatId: number): Promise<ChatConfig["filters"]> {
    return this.kv.getFilters(chatId);
  }

  async getWelcome(chatId: number): Promise<string | null> {
    return this.kv.getWelcome(chatId);
  }

  async getRules(chatId: number): Promise<string | null> {
    return this.kv.getRules(chatId);
  }

  async getOwner(chatId: number): Promise<number | null> {
    return this.kv.getChatOwner(chatId);
  }

  async setOwner(chatId: number, ownerId: number): Promise<void> {
    await this.kv.setChatOwner(chatId, ownerId);
  }
}
