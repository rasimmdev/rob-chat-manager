import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EconomyService } from '../../src/domain/economy/economy.service.js';
import { UserService } from '../../src/domain/user/user.service.js';
import { ValidationError } from '../../src/core/errors.js';
import { ECONOMY, GAMES } from '../../src/config/constants.js';

describe('EconomyService', () => {
  let economy: EconomyService;
  let mockUserService: Partial<UserService>;

  beforeEach(() => {
    mockUserService = {
      getBalance: vi.fn(),
      claimDaily: vi.fn(),
      transfer: vi.fn(),
      getLeaderboard: vi.fn(),
      addBalance: vi.fn(),
      subtractBalance: vi.fn(),
    };
    economy = new EconomyService(mockUserService as UserService);
  });

  describe('getBalance', () => {
    it('delegates to userService', async () => {
      mockUserService.getBalance?.mockResolvedValue(1000);
      const balance = await economy.getBalance(123);
      expect(balance).toBe(1000);
      expect(mockUserService.getBalance).toHaveBeenCalledWith(123);
    });
  });

  describe('claimDaily', () => {
    it('returns claimed status and balance', async () => {
      mockUserService.claimDaily?.mockResolvedValue({
        user: { balance: 1500 },
        claimed: true,
      });
      const result = await economy.claimDaily(123);
      expect(result).toEqual({ balance: 1500, claimed: true });
    });
  });

  describe('transfer', () => {
    it('delegates to userService', async () => {
      const mockFrom = { balance: 700 } as any;
      const mockTo = { balance: 800 } as any;
      mockUserService.transfer?.mockResolvedValue([mockFrom, mockTo]);
      const result = await economy.transfer(1, 2, 300);
      expect(result).toEqual({ fromBalance: 700, toBalance: 800 });
    });
  });

  describe('getLeaderboard', () => {
    it('returns formatted leaderboard', async () => {
      mockUserService.getLeaderboard?.mockResolvedValue([
        { id: 1, name: 'Alice', balance: 5000 },
        { id: 2, name: 'Bob', balance: 3000 },
      ]);
      const result = await economy.getLeaderboard(10);
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ id: 1, name: 'Alice', balance: 5000 });
    });
  });

  describe('validateBet', () => {
    it('passes for valid bet', () => {
      expect(() => economy.validateBet(1, 1000, 100, GAMES.COIN_FLIP.MIN_BET)).not.toThrow();
    });

    it('throws for bet below minimum', () => {
      expect(() => economy.validateBet(1, 1000, 0, GAMES.COIN_FLIP.MIN_BET)).toThrow(ValidationError);
      expect(() => economy.validateBet(1, 1000, -5, GAMES.COIN_FLIP.MIN_BET)).toThrow(ValidationError);
    });

    it('throws for bet exceeding balance', () => {
      expect(() => economy.validateBet(1, 100, 200, GAMES.COIN_FLIP.MIN_BET)).toThrow(ValidationError);
    });
  });

  describe('payoutCoinFlip', () => {
    it('adds winnings on win', async () => {
      mockUserService.addBalance?.mockResolvedValue({ balance: 1200 } as any);
      const balance = await economy.payoutCoinFlip(1, true, 100);
      expect(balance).toBe(1200);
      expect(mockUserService.addBalance).toHaveBeenCalledWith(1, 100 * GAMES.COIN_FLIP.MULTIPLIER);
    });

    it('subtracts bet on loss', async () => {
      mockUserService.subtractBalance?.mockResolvedValue({ balance: 800 } as any);
      const balance = await economy.payoutCoinFlip(1, false, 100);
      expect(balance).toBe(800);
      expect(mockUserService.subtractBalance).toHaveBeenCalledWith(1, 100);
    });
  });

  describe('payoutDice', () => {
    it('uses dice multiplier on win', async () => {
      mockUserService.addBalance?.mockResolvedValue({ balance: 1500 } as any);
      const balance = await economy.payoutDice(1, true, 100);
      expect(balance).toBe(1500);
      expect(mockUserService.addBalance).toHaveBeenCalledWith(1, 100 * GAMES.DICE.MULTIPLIER);
    });
  });

  describe('payoutSlots', () => {
    it('adds winnings on win', async () => {
      mockUserService.addBalance?.mockResolvedValue({ balance: 1200 } as any);
      const balance = await economy.payoutSlots(1, 200);
      expect(balance).toBe(1200);
      expect(mockUserService.addBalance).toHaveBeenCalledWith(1, 200);
    });

    it('subtracts bet on loss', async () => {
      mockUserService.subtractBalance?.mockResolvedValue({ balance: 800 } as any);
      const balance = await economy.payoutSlots(1, -100);
      expect(balance).toBe(800);
      expect(mockUserService.subtractBalance).toHaveBeenCalledWith(1, 100);
    });
  });

  describe('payoutQuiz', () => {
    it('adds reward', async () => {
      mockUserService.addBalance?.mockResolvedValue({ balance: 1100 } as any);
      const balance = await economy.payoutQuiz(1, 100);
      expect(balance).toBe(1100);
    });
  });
});