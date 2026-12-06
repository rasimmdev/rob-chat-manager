import { describe, it, expect } from 'vitest';
import {
  createUser,
  updateUserName,
  canClaimDaily,
  claimDaily,
  transferBalance,
  addBalance,
  subtractBalance,
  hasBalance,
} from '../../src/domain/user/user.entity.js';
import { ECONOMY } from '../../src/config/constants.js';

describe('User Entity', () => {
  const mockTgUser = {
    id: 12345,
    is_bot: false,
    first_name: 'Test',
    last_name: 'User',
    username: 'testuser',
    language_code: 'en',
  };

  describe('createUser', () => {
    it('creates user with defaults', () => {
      const user = createUser(mockTgUser);
      expect(user.id).toBe(12345);
      expect(user.name).toBe('Test');
      expect(user.username).toBe('testuser');
      expect(user.balance).toBe(ECONOMY.START_BALANCE);
      expect(user.lastDaily).toBe(0);
    });

    it('uses first_name when username missing', () => {
      const user = createUser({ ...mockTgUser, username: undefined });
      expect(user.username).toBeNull();
    });
  });

  describe('updateUserName', () => {
    it('updates name and username from Telegram', () => {
      const user = createUser(mockTgUser);
      const updated = updateUserName(user, { ...mockTgUser, first_name: 'Updated', username: 'newuser' });
      expect(updated.name).toBe('Updated');
      expect(updated.username).toBe('newuser');
      expect(updated.id).toBe(user.id);
      expect(updated.balance).toBe(user.balance);
    });
  });

  describe('canClaimDaily', () => {
    it('allows claim when cooldown passed', () => {
      const user = { ...createUser(mockTgUser), lastDaily: Date.now() - ECONOMY.DAILY_COOLDOWN_MS - 1 };
      expect(canClaimDaily(user, Date.now())).toBe(true);
    });

    it('denies claim when cooldown not passed', () => {
      const user = { ...createUser(mockTgUser), lastDaily: Date.now() - 1000 };
      expect(canClaimDaily(user, Date.now())).toBe(false);
    });
  });

  describe('claimDaily', () => {
    it('increases balance and updates lastDaily', () => {
      const user = { ...createUser(mockTgUser), balance: 1000, lastDaily: 0 };
      const now = Date.now();
      const updated = claimDaily(user, now);
      expect(updated.balance).toBe(1000 + ECONOMY.DAILY_AMOUNT);
      expect(updated.lastDaily).toBe(now);
    });
  });

  describe('transferBalance', () => {
    it('transfers amount between users', () => {
      const from = { ...createUser(mockTgUser), balance: 1000 };
      const to = { ...createUser({ ...mockTgUser, id: 67890 }), balance: 500 };
      const [updatedFrom, updatedTo] = transferBalance(from, to, 300);
      expect(updatedFrom.balance).toBe(700);
      expect(updatedTo.balance).toBe(800);
    });
  });

  describe('addBalance', () => {
    it('adds amount to balance', () => {
      const user = { ...createUser(mockTgUser), balance: 1000 };
      const updated = addBalance(user, 500);
      expect(updated.balance).toBe(1500);
    });
  });

  describe('subtractBalance', () => {
    it('subtracts amount from balance', () => {
      const user = { ...createUser(mockTgUser), balance: 1000 };
      const updated = subtractBalance(user, 300);
      expect(updated.balance).toBe(700);
    });
  });

  describe('hasBalance', () => {
    it('returns true when sufficient', () => {
      const user = { ...createUser(mockTgUser), balance: 1000 };
      expect(hasBalance(user, 500)).toBe(true);
      expect(hasBalance(user, 1000)).toBe(true);
    });

    it('returns false when insufficient', () => {
      const user = { ...createUser(mockTgUser), balance: 1000 };
      expect(hasBalance(user, 1500)).toBe(false);
    });
  });
});