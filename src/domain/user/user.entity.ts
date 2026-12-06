/**
 * User domain entity — pure, no dependencies.
 */

import type { User, TgUser } from "@core/types.js";
import { ECONOMY } from "@config/constants.js";

export function createUser(from: TgUser): User {
  return {
    id: from.id,
    name: from.first_name || "Player",
    username: from.username ?? null,
    balance: ECONOMY.START_BALANCE,
    lastDaily: 0,
  };
}

export function updateUserName(user: User, from: TgUser): User {
  return {
    ...user,
    name: from.first_name || user.name,
    username: from.username ?? null,
  };
}

export function canClaimDaily(user: User, now: number): boolean {
  return user.lastDaily + ECONOMY.DAILY_COOLDOWN_MS <= now;
}

export function claimDaily(user: User, now: number): User {
  return {
    ...user,
    balance: user.balance + ECONOMY.DAILY_AMOUNT,
    lastDaily: now,
  };
}

export function transferBalance(
  from: User,
  to: User,
  amount: number,
): [User, User] {
  return [
    { ...from, balance: from.balance - amount },
    { ...to, balance: to.balance + amount },
  ];
}

export function addBalance(user: User, amount: number): User {
  return { ...user, balance: user.balance + amount };
}

export function subtractBalance(user: User, amount: number): User {
  return { ...user, balance: user.balance - amount };
}

export function hasBalance(user: User, amount: number): boolean {
  return user.balance >= amount;
}
