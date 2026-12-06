/**
 * Economy service — high-level operations combining user service and game payouts.
 */

import { UserService } from "@domain/user/user.service.js";
import { ValidationError } from "@core/errors.js";
import { ECONOMY, GAMES } from "@config/constants.js";

export class EconomyService {
  constructor(private readonly userService: UserService) {}

  async getBalance(userId: number): Promise<number> {
    return this.userService.getBalance(userId);
  }

  async claimDaily(
    userId: number,
  ): Promise<{ balance: number; claimed: boolean }> {
    const { user, claimed } = await this.userService.claimDaily(userId);
    return { balance: user.balance, claimed };
  }

  async transfer(
    fromId: number,
    toId: number,
    amount: number,
  ): Promise<{ fromBalance: number; toBalance: number }> {
    const [from, to] = await this.userService.transfer(fromId, toId, amount);
    return { fromBalance: from.balance, toBalance: to.balance };
  }

  async getLeaderboard(
    limit: number = 10,
  ): Promise<Array<{ id: number; name: string; balance: number }>> {
    const users = await this.userService.getLeaderboard(limit);
    return users.map((u) => ({ id: u.id, name: u.name, balance: u.balance }));
  }

  // Game payouts
  async payoutCoinFlip(
    userId: number,
    won: boolean,
    bet: number,
  ): Promise<number> {
    const user = won
      ? await this.userService.addBalance(
          userId,
          bet * GAMES.COIN_FLIP.MULTIPLIER,
        )
      : await this.userService.subtractBalance(userId, bet);
    return user.balance;
  }

  async payoutCardDuel(
    winnerId: number,
    loserId: number,
    bet: number,
  ): Promise<{ winnerBalance: number; loserBalance: number }> {
    const [winner, loser] = await Promise.all([
      this.userService.addBalance(winnerId, bet),
      this.userService.subtractBalance(loserId, bet),
    ]);
    return { winnerBalance: winner.balance, loserBalance: loser.balance };
  }

  async payoutDice(userId: number, won: boolean, bet: number): Promise<number> {
    const user = won
      ? await this.userService.addBalance(userId, bet * GAMES.DICE.MULTIPLIER)
      : await this.userService.subtractBalance(userId, bet);
    return user.balance;
  }

  async payoutSlots(userId: number, winAmount: number): Promise<number> {
    if (winAmount > 0) {
      const user = await this.userService.addBalance(userId, winAmount);
      return user.balance;
    }
    const user = await this.userService.subtractBalance(
      userId,
      Math.abs(winAmount),
    );
    return user.balance;
  }

  async payoutRps(
    winnerId: number,
    loserId: number,
    bet: number,
  ): Promise<{ winnerBalance: number; loserBalance: number }> {
    const [winner, loser] = await Promise.all([
      this.userService.addBalance(
        winnerId,
        Math.floor(bet * GAMES.RPS.WIN_MULTIPLIER),
      ),
      this.userService.subtractBalance(loserId, bet),
    ]);
    return { winnerBalance: winner.balance, loserBalance: loser.balance };
  }

  async payoutQuiz(userId: number, reward: number): Promise<number> {
    const user = await this.userService.addBalance(userId, reward);
    return user.balance;
  }

  validateBet(
    userId: number,
    balance: number,
    bet: number,
    minBet: number,
  ): void {
    if (bet < minBet)
      throw new ValidationError(`Minimum bet is ${minBet}`, { minBet });
    if (bet > balance)
      throw new ValidationError("Insufficient balance", { balance, bet });
  }
}
