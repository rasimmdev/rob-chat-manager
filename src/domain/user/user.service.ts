/**
 * User service — orchestrates user-related business logic.
 * Depends only on repository interfaces, not on KV/Telegram directly.
 */

import type { User, TgUser } from "@core/types.js";
import { UserRepository } from "./user.repository.js";
import { ValidationError } from "@core/errors.js";
import {
  createUser,
  updateUserName,
  canClaimDaily,
  claimDaily,
  transferBalance,
  hasBalance,
} from "./user.entity.js";
import { ECONOMY } from "@config/constants.js";

export class UserService {
  constructor(private readonly repo: UserRepository) {}

  /** Get or create user, updating name/username from Telegram */
  async getOrCreate(tgUser: TgUser): Promise<User> {
    let user = await this.repo.get(tgUser.id);
    if (!user) {
      user = createUser(tgUser);
      await this.repo.save(user);
    } else {
      user = updateUserName(user, tgUser);
      await this.repo.save(user);
    }
    return user;
  }

  async getBalance(userId: number): Promise<number> {
    const user = await this.repo.get(userId);
    return user?.balance ?? ECONOMY.START_BALANCE;
  }

  async claimDaily(userId: number): Promise<{ user: User; claimed: boolean }> {
    const user = await this.repo.get(userId);
    if (!user) throw new ValidationError("User not found", { userId });

    const now = Date.now();
    if (!canClaimDaily(user, now)) {
      return { user, claimed: false };
    }

    const updated = claimDaily(user, now);
    await this.repo.save(updated);
    return { user: updated, claimed: true };
  }

  async transfer(
    fromId: number,
    toId: number,
    amount: number,
  ): Promise<[User, User]> {
    if (fromId === toId) throw new ValidationError("Cannot transfer to self");

    const [from, to] = await Promise.all([
      this.repo.get(fromId),
      this.repo.get(toId),
    ]);
    if (!from)
      throw new ValidationError("Sender not found", { userId: fromId });
    if (!to) throw new ValidationError("Recipient not found", { userId: toId });
    if (!hasBalance(from, amount))
      throw new ValidationError("Insufficient balance", {
        balance: from.balance,
        amount,
      });

    const [updatedFrom, updatedTo] = transferBalance(from, to, amount);
    await Promise.all([this.repo.save(updatedFrom), this.repo.save(updatedTo)]);
    return [updatedFrom, updatedTo];
  }

  async getLeaderboard(limit: number = 10): Promise<User[]> {
    return this.repo.getTop(limit);
  }

  async addBalance(userId: number, amount: number): Promise<User> {
    const user = await this.repo.get(userId);
    if (!user) throw new ValidationError("User not found", { userId });
    const updated = { ...user, balance: user.balance + amount };
    await this.repo.save(updated);
    return updated;
  }

  async subtractBalance(userId: number, amount: number): Promise<User> {
    const user = await this.repo.get(userId);
    if (!user) throw new ValidationError("User not found", { userId });
    if (!hasBalance(user, amount))
      throw new ValidationError("Insufficient balance", {
        balance: user.balance,
        amount,
      });
    const updated = { ...user, balance: user.balance - amount };
    await this.repo.save(updated);
    return updated;
  }
}
