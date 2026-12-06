/**
 * User repository — abstracts KV storage for User entities.
 */

import type { User } from "@core/types.js";
import { KvStore } from "@core/kv.js";

export class UserRepository {
  constructor(private readonly kv: KvStore) {}

  async get(id: number): Promise<User | null> {
    return this.kv.getUser(id);
  }

  async save(user: User): Promise<void> {
    await this.kv.setUser(user);
  }

  async findByUsername(username: string): Promise<User | null> {
    const id = await this.kv.getUserIdByUsername(username);
    if (!id) return null;
    return this.kv.getUser(id);
  }

  async getTop(limit: number): Promise<User[]> {
    const all = await this.kv.getAllUsers();
    return all.sort((a, b) => b.balance - a.balance).slice(0, limit);
  }
}
