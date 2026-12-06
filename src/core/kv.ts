/**
 * Typed KV abstraction — all storage operations in one place.
 * Makes the domain layer independent of KV implementation details.
 */

import type { KVNamespace } from "./types.js";
import type {
  User,
  ChatConfig,
  AdminLevel,
  ModerationRecord,
  ExpiryEntry,
  CardChallenge,
  RpsChallenge,
  QuizSession,
  SetupState,
  ChatFilters,
} from "./types.js";
import { KvError } from "./errors.js";

export class KvStore {
  constructor(private readonly kv: KVNamespace) {}

  // --- Users ---
  async getUser(id: number): Promise<User | null> {
    try {
      return (await this.kv.get(`u:${id}`, "json")) as User | null;
    } catch (e) {
      throw new KvError("get", `u:${id}`, e as Error);
    }
  }

  async setUser(user: User): Promise<void> {
    try {
      await this.kv.put(`u:${user.id}`, JSON.stringify(user));
      if (user.username) {
        await this.kv.put(`n:${user.username.toLowerCase()}`, String(user.id));
      }
    } catch (e) {
      throw new KvError("put", `u:${user.id}`, e as Error);
    }
  }

  async getUserIdByUsername(username: string): Promise<number | null> {
    try {
      const key = username.replace(/^@/, "").toLowerCase();
      const id = await this.kv.get(`n:${key}`);
      return id ? Number(id) : null;
    } catch (e) {
      throw new KvError("get", `n:${username}`, e as Error);
    }
  }

  // --- Chat config ---
  async getChatLanguage(chatId: number): Promise<string | null> {
    try {
      return await this.kv.get(`cl:${chatId}`);
    } catch (e) {
      throw new KvError("get", `cl:${chatId}`, e as Error);
    }
  }

  async setChatLanguage(chatId: number, lang: string): Promise<void> {
    try {
      await this.kv.put(`cl:${chatId}`, lang);
    } catch (e) {
      throw new KvError("put", `cl:${chatId}`, e as Error);
    }
  }

  async getChatOwner(chatId: number): Promise<number | null> {
    try {
      const v = await this.kv.get(`ow:${chatId}`);
      return v ? Number(v) : null;
    } catch (e) {
      throw new KvError("get", `ow:${chatId}`, e as Error);
    }
  }

  async setChatOwner(chatId: number, ownerId: number): Promise<void> {
    try {
      await this.kv.put(`ow:${chatId}`, String(ownerId));
    } catch (e) {
      throw new KvError("put", `ow:${chatId}`, e as Error);
    }
  }

  async getRoleNames(chatId: number): Promise<Record<string, string>> {
    try {
      return (
        ((await this.kv.get(`rn:${chatId}`, "json")) as Record<
          string,
          string
        >) ?? {}
      );
    } catch (e) {
      throw new KvError("get", `rn:${chatId}`, e as Error);
    }
  }

  async setRoleNames(
    chatId: number,
    names: Record<string, string>,
  ): Promise<void> {
    try {
      await this.kv.put(`rn:${chatId}`, JSON.stringify(names));
    } catch (e) {
      throw new KvError("put", `rn:${chatId}`, e as Error);
    }
  }

  async mergeRoleNames(
    chatId: number,
    partial: Record<string, string>,
  ): Promise<void> {
    const current = await this.getRoleNames(chatId);
    await this.setRoleNames(chatId, { ...current, ...partial });
  }

  async getFilters(chatId: number): Promise<ChatFilters> {
    try {
      const defaults: ChatFilters = {
        links: true,
        media: true,
        stickers: true,
        forwards: true,
      };
      return (
        ((await this.kv.get(`flt:${chatId}`, "json")) as ChatFilters | null) ??
        defaults
      );
    } catch (e) {
      throw new KvError("get", `flt:${chatId}`, e as Error);
    }
  }

  async setFilters(chatId: number, filters: ChatFilters): Promise<void> {
    try {
      await this.kv.put(`flt:${chatId}`, JSON.stringify(filters));
    } catch (e) {
      throw new KvError("put", `flt:${chatId}`, e as Error);
    }
  }

  async getWelcome(chatId: number): Promise<string | null> {
    try {
      return await this.kv.get(`wel:${chatId}`);
    } catch (e) {
      throw new KvError("get", `wel:${chatId}`, e as Error);
    }
  }

  async setWelcome(chatId: number, text: string | null): Promise<void> {
    try {
      if (text) await this.kv.put(`wel:${chatId}`, text);
      else await this.kv.delete(`wel:${chatId}`);
    } catch (e) {
      throw new KvError(text ? "put" : "delete", `wel:${chatId}`, e as Error);
    }
  }

  async getRules(chatId: number): Promise<string | null> {
    try {
      return await this.kv.get(`rules:${chatId}`);
    } catch (e) {
      throw new KvError("get", `rules:${chatId}`, e as Error);
    }
  }

  async setRules(chatId: number, text: string): Promise<void> {
    try {
      await this.kv.put(`rules:${chatId}`, text);
    } catch (e) {
      throw new KvError("put", `rules:${chatId}`, e as Error);
    }
  }

  // --- Admin levels ---
  async getAdminLevel(chatId: number, userId: number): Promise<number> {
    try {
      const v = await this.kv.get(`adm:${chatId}:${userId}`);
      return v ? Number(v) : 0;
    } catch (e) {
      throw new KvError("get", `adm:${chatId}:${userId}`, e as Error);
    }
  }

  async setAdminLevel(
    chatId: number,
    userId: number,
    level: number,
  ): Promise<void> {
    try {
      if (level === 0) await this.kv.delete(`adm:${chatId}:${userId}`);
      else await this.kv.put(`adm:${chatId}:${userId}`, String(level));
    } catch (e) {
      throw new KvError(
        level === 0 ? "delete" : "put",
        `adm:${chatId}:${userId}`,
        e as Error,
      );
    }
  }

  // --- Moderation records ---
  async getRecords(
    kind: "bl" | "ml",
    chatId: number,
  ): Promise<Record<string, ModerationRecord>> {
    try {
      return (
        ((await this.kv.get(`${kind}:${chatId}`, "json")) as Record<
          string,
          ModerationRecord
        >) ?? {}
      );
    } catch (e) {
      throw new KvError("get", `${kind}:${chatId}`, e as Error);
    }
  }

  async setRecord(
    kind: "bl" | "ml",
    chatId: number,
    userId: number,
    record: ModerationRecord | null,
  ): Promise<void> {
    try {
      const map = await this.getRecords(kind, chatId);
      const key = String(userId);
      if (record) map[key] = record;
      else delete map[key];
      await this.kv.put(`${kind}:${chatId}`, JSON.stringify(map));
    } catch (e) {
      throw new KvError("put", `${kind}:${chatId}`, e as Error);
    }
  }

  async getActiveRecords(
    kind: "bl" | "ml",
    chatId: number,
  ): Promise<Record<string, ModerationRecord>> {
    const map = await this.getRecords(kind, chatId);
    const now = Math.floor(Date.now() / 1000);
    const active: Record<string, ModerationRecord> = {};
    for (const [id, rec] of Object.entries(map)) {
      if (!rec.until || rec.until > now) active[id] = rec;
    }
    if (Object.keys(active).length !== Object.keys(map).length) {
      await this.kv.put(`${kind}:${chatId}`, JSON.stringify(active));
    }
    return active;
  }

  // --- Warnings ---
  async getWarnings(
    chatId: number,
    userId: number,
  ): Promise<(number | null)[]> {
    try {
      const now = Math.floor(Date.now() / 1000);
      const list =
        ((await this.kv.get(`wr:${chatId}:${userId}`, "json")) as (
          number | null
        )[]) ?? [];
      return list.filter((u) => u === null || u > now);
    } catch (e) {
      throw new KvError("get", `wr:${chatId}:${userId}`, e as Error);
    }
  }

  async addWarning(
    chatId: number,
    userId: number,
    until: number | null,
  ): Promise<number> {
    try {
      const list = await this.getWarnings(chatId, userId);
      list.push(until);
      await this.kv.put(`wr:${chatId}:${userId}`, JSON.stringify(list));
      return list.length;
    } catch (e) {
      throw new KvError("put", `wr:${chatId}:${userId}`, e as Error);
    }
  }

  // --- Expiry index ---
  async getExpiryIndex(): Promise<ExpiryEntry[]> {
    try {
      return ((await this.kv.get("exp", "json")) as ExpiryEntry[]) ?? [];
    } catch (e) {
      throw new KvError("get", "exp", e as Error);
    }
  }

  async setExpiryIndex(entries: ExpiryEntry[]): Promise<void> {
    try {
      await this.kv.put("exp", JSON.stringify(entries));
    } catch (e) {
      throw new KvError("put", "exp", e as Error);
    }
  }

  async trackExpiry(entry: ExpiryEntry): Promise<void> {
    const list = await this.getExpiryIndex();
    if (entry.kind === "mute") {
      // Replace existing mute for same user/chat
      const filtered = list.filter(
        (e) =>
          !(
            e.kind === "mute" &&
            e.chatId === entry.chatId &&
            e.user.id === entry.user.id
          ),
      );
      if (entry.at) filtered.push(entry);
      await this.setExpiryIndex(filtered.slice(-2000)); // EXPIRY_LIMIT
    } else if (entry.kind === "warn" && entry.at) {
      list.push(entry);
      await this.setExpiryIndex(list.slice(-2000));
    }
  }

  async removeExpiry(
    chatId: number,
    userId: number,
    kind: "mute" | "warn",
    at: number,
  ): Promise<void> {
    const list = await this.getExpiryIndex();
    const filtered = list.filter(
      (e) =>
        !(
          e.kind === kind &&
          e.chatId === chatId &&
          e.user.id === userId &&
          e.at === at
        ),
    );
    await this.setExpiryIndex(filtered);
  }

  // --- Logs ---
  async addLog(chatId: number, entry: ModerationRecord): Promise<void> {
    try {
      const key = `log:${chatId}`;
      const list =
        ((await this.kv.get(key, "json")) as ModerationRecord[]) ?? [];
      list.push(entry);
      if (list.length > 500) list.splice(0, list.length - 500); // LOG_LIMIT
      await this.kv.put(key, JSON.stringify(list));
    } catch (e) {
      throw new KvError("put", `log:${chatId}`, e as Error);
    }
  }

  async getLogs(chatId: number, limit: number): Promise<ModerationRecord[]> {
    try {
      const list =
        ((await this.kv.get(`log:${chatId}`, "json")) as ModerationRecord[]) ??
        [];
      return list.slice(-limit).reverse();
    } catch (e) {
      throw new KvError("get", `log:${chatId}`, e as Error);
    }
  }

  // --- Setup state ---
  async getSetupState(ownerId: number): Promise<SetupState | null> {
    try {
      return (await this.kv.get(`st:${ownerId}`, "json")) as SetupState | null;
    } catch (e) {
      throw new KvError("get", `st:${ownerId}`, e as Error);
    }
  }

  async setSetupState(ownerId: number, state: SetupState): Promise<void> {
    try {
      await this.kv.put(`st:${ownerId}`, JSON.stringify(state));
    } catch (e) {
      throw new KvError("put", `st:${ownerId}`, e as Error);
    }
  }

  async deleteSetupState(ownerId: number): Promise<void> {
    try {
      await this.kv.delete(`st:${ownerId}`);
    } catch (e) {
      throw new KvError("delete", `st:${ownerId}`, e as Error);
    }
  }

  async getSetupMessageId(chatId: number): Promise<number | null> {
    try {
      const v = await this.kv.get(`sm:${chatId}`);
      return v ? Number(v) : null;
    } catch (e) {
      throw new KvError("get", `sm:${chatId}`, e as Error);
    }
  }

  async setSetupMessageId(chatId: number, messageId: number): Promise<void> {
    try {
      await this.kv.put(`sm:${chatId}`, String(messageId));
    } catch (e) {
      throw new KvError("put", `sm:${chatId}`, e as Error);
    }
  }

  async deleteSetupMessageId(chatId: number): Promise<void> {
    try {
      await this.kv.delete(`sm:${chatId}`);
    } catch (e) {
      throw new KvError("delete", `sm:${chatId}`, e as Error);
    }
  }

  // --- Card challenges ---
  async getCardChallenge(
    chatId: number,
    fromId: number,
  ): Promise<CardChallenge | null> {
    try {
      return (await this.kv.get(
        `chal:${chatId}:${fromId}`,
        "json",
      )) as CardChallenge | null;
    } catch (e) {
      throw new KvError("get", `chal:${chatId}:${fromId}`, e as Error);
    }
  }

  async setCardChallenge(
    chatId: number,
    fromId: number,
    challenge: CardChallenge,
  ): Promise<void> {
    try {
      await this.kv.put(`chal:${chatId}:${fromId}`, JSON.stringify(challenge));
    } catch (e) {
      throw new KvError("put", `chal:${chatId}:${fromId}`, e as Error);
    }
  }

  async deleteCardChallenge(chatId: number, fromId: number): Promise<void> {
    try {
      await this.kv.delete(`chal:${chatId}:${fromId}`);
    } catch (e) {
      throw new KvError("delete", `chal:${chatId}:${fromId}`, e as Error);
    }
  }

  // --- RPS challenges ---
  async getRpsChallenge(
    chatId: number,
    fromId: number,
  ): Promise<RpsChallenge | null> {
    try {
      return (await this.kv.get(
        `rps_chal:${chatId}:${fromId}`,
        "json",
      )) as RpsChallenge | null;
    } catch (e) {
      throw new KvError("get", `rps_chal:${chatId}:${fromId}`, e as Error);
    }
  }

  async setRpsChallenge(
    chatId: number,
    fromId: number,
    challenge: RpsChallenge,
  ): Promise<void> {
    try {
      await this.kv.put(
        `rps_chal:${chatId}:${fromId}`,
        JSON.stringify(challenge),
      );
    } catch (e) {
      throw new KvError("put", `rps_chal:${chatId}:${fromId}`, e as Error);
    }
  }

  async deleteRpsChallenge(chatId: number, fromId: number): Promise<void> {
    try {
      await this.kv.delete(`rps_chal:${chatId}:${fromId}`);
    } catch (e) {
      throw new KvError("delete", `rps_chal:${chatId}:${fromId}`, e as Error);
    }
  }

  // --- Quiz sessions ---
  async getQuizSession(userId: number): Promise<QuizSession | null> {
    try {
      return (await this.kv.get(
        `quiz:${userId}`,
        "json",
      )) as QuizSession | null;
    } catch (e) {
      throw new KvError("get", `quiz:${userId}`, e as Error);
    }
  }

  async setQuizSession(session: QuizSession): Promise<void> {
    try {
      await this.kv.put(`quiz:${session.userId}`, JSON.stringify(session));
    } catch (e) {
      throw new KvError("put", `quiz:${session.userId}`, e as Error);
    }
  }

  async deleteQuizSession(userId: number): Promise<void> {
    try {
      await this.kv.delete(`quiz:${userId}`);
    } catch (e) {
      throw new KvError("delete", `quiz:${userId}`, e as Error);
    }
  }

  // --- Leaderboard ---
  async getAllUsers(): Promise<User[]> {
    try {
      const { keys } = await this.kv.list({ prefix: "u:", limit: 10000 });
      const users = await Promise.all(
        keys.map((k) => this.kv.get(k.name, "json")),
      );
      return users.filter((u): u is User => u !== null);
    } catch (e) {
      throw new KvError("list", "u:", e as Error);
    }
  }
}
