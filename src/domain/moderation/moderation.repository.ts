/**
 * Moderation repository — abstracts KV storage for moderation records.
 */

import type { ModerationRecord, ExpiryEntry, UserRef } from "@core/types.js";
import { KvStore } from "@core/kv.js";

export class ModerationRepository {
  constructor(private readonly kv: KvStore) {}

  // Ban/Mute lists
  async getBanList(chatId: number): Promise<Record<string, ModerationRecord>> {
    return this.kv.getActiveRecords("bl", chatId);
  }

  async getMuteList(chatId: number): Promise<Record<string, ModerationRecord>> {
    return this.kv.getActiveRecords("ml", chatId);
  }

  async addBanRecord(
    chatId: number,
    userId: number,
    record: ModerationRecord,
  ): Promise<void> {
    await this.kv.setRecord("bl", chatId, userId, record);
  }

  async addMuteRecord(
    chatId: number,
    userId: number,
    record: ModerationRecord,
  ): Promise<void> {
    await this.kv.setRecord("ml", chatId, userId, record);
  }

  async removeBanRecord(chatId: number, userId: number): Promise<void> {
    await this.kv.setRecord("bl", chatId, userId, null);
  }

  async removeMuteRecord(chatId: number, userId: number): Promise<void> {
    await this.kv.setRecord("ml", chatId, userId, null);
  }

  // Warnings
  async getWarnings(
    chatId: number,
    userId: number,
  ): Promise<(number | null)[]> {
    return this.kv.getWarnings(chatId, userId);
  }

  async addWarning(
    chatId: number,
    userId: number,
    until: number | null,
  ): Promise<number> {
    return this.kv.addWarning(chatId, userId, until);
  }

  // Expiry index
  async trackMuteExpiry(
    chatId: number,
    user: UserRef,
    at: number | null,
  ): Promise<void> {
    await this.kv.trackExpiry({ chatId, user, kind: "mute", at });
  }

  async trackWarnExpiry(
    chatId: number,
    user: UserRef,
    at: number,
  ): Promise<void> {
    await this.kv.trackExpiry({ chatId, user, kind: "warn", at });
  }

  async removeMuteExpiry(
    chatId: number,
    userId: number,
    at: number,
  ): Promise<void> {
    await this.kv.removeExpiry(chatId, userId, "mute", at);
  }

  async getDueExpiries(): Promise<ExpiryEntry[]> {
    const now = Math.floor(Date.now() / 1000);
    const all = await this.kv.getExpiryIndex();
    return all.filter((e) => e.at !== null && e.at <= now);
  }

  async clearExpiries(entries: ExpiryEntry[]): Promise<void> {
    const all = await this.kv.getExpiryIndex();
    const idsToRemove = new Set(
      entries.map((e) => `${e.kind}:${e.chatId}:${e.user.id}:${e.at}`),
    );
    const filtered = all.filter(
      (e) => !idsToRemove.has(`${e.kind}:${e.chatId}:${e.user.id}:${e.at}`),
    );
    await this.kv.setExpiryIndex(filtered);
  }

  // Logs
  async addLog(chatId: number, entry: ModerationRecord): Promise<void> {
    await this.kv.addLog(chatId, entry);
  }

  async getLogs(chatId: number, limit: number): Promise<ModerationRecord[]> {
    return this.kv.getLogs(chatId, limit);
  }
}
