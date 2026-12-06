import { describe, it, expect } from 'vitest';
import {
  createModerationRecord,
  isExpired,
  formatUntil,
  canTarget,
  getRequiredLevel,
} from '../../src/domain/moderation/moderation.entity.js';
import { MODERATION } from '../../src/config/constants.js';

describe('Moderation Entity', () => {
  const admin = { id: 1, name: 'Admin' };
  const target = { id: 2, name: 'Target' };

  describe('createModerationRecord', () => {
    it('creates ban record', () => {
      const action = {
        action: 'ban' as const,
        target,
        admin,
        reason: 'Spam',
        until: Math.floor(Date.now() / 1000) + 3600,
        durationLabel: '1h',
      };
      const record = createModerationRecord(action);
      expect(record.action).toBe('ban');
      expect(record.target).toEqual(target);
      expect(record.admin).toEqual(admin);
      expect(record.reason).toBe('Spam');
      expect(record.duration).toBe('1h');
      expect(record.until).toBe(action.until);
      expect(record.at).toBeDefined();
    });

    it('creates mute record without expiry', () => {
      const action = {
        action: 'mute' as const,
        target,
        admin,
        reason: '',
        until: null,
        durationLabel: null,
      };
      const record = createModerationRecord(action);
      expect(record.action).toBe('mute');
      expect(record.until).toBeNull();
      expect(record.duration).toBeNull();
    });
  });

  describe('isExpired', () => {
    it('returns true for expired record', () => {
      const record = {
        action: 'mute' as const,
        target,
        admin,
        reason: '',
        duration: '1h',
        until: Math.floor(Date.now() / 1000) - 100,
        at: Math.floor(Date.now() / 1000) - 200,
      };
      expect(isExpired(record, Math.floor(Date.now() / 1000))).toBe(true);
    });

    it('returns false for active record', () => {
      const record = {
        action: 'mute' as const,
        target,
        admin,
        reason: '',
        duration: '1h',
        until: Math.floor(Date.now() / 1000) + 3600,
        at: Math.floor(Date.now() / 1000),
      };
      expect(isExpired(record, Math.floor(Date.now() / 1000))).toBe(false);
    });

    it('returns false for permanent record', () => {
      const record = {
        action: 'ban' as const,
        target,
        admin,
        reason: '',
        duration: null,
        until: null,
        at: Math.floor(Date.now() / 1000),
      };
      expect(isExpired(record, Math.floor(Date.now() / 1000))).toBe(false);
    });
  });

  describe('formatUntil', () => {
    it('formats timestamp', () => {
      const ts = Math.floor(Date.now() / 1000) + 3600;
      const t = {
        until: (d: string) => `до ${d}`,
        forever: 'навсегда',
      };
      const result = formatUntil(ts, t);
      expect(result).toContain('до ');
    });

    it('returns forever for null', () => {
      const t = { until: (d: string) => d, forever: 'навсегда' };
      expect(formatUntil(null, t)).toBe('навсегда');
    });
  });

  describe('canTarget', () => {
    it('allows targeting lower level', () => {
      expect(canTarget(5, 3, MODERATION.MOD_MIN_LEVEL)).toBe(true);
      expect(canTarget(7, 1, MODERATION.MOD_MIN_LEVEL)).toBe(true);
    });

    it('denies targeting equal or higher level', () => {
      expect(canTarget(3, 3, MODERATION.MOD_MIN_LEVEL)).toBe(false);
      expect(canTarget(2, 5, MODERATION.MOD_MIN_LEVEL)).toBe(false);
    });

    it('requires minimum level', () => {
      expect(canTarget(0, 1, MODERATION.MOD_MIN_LEVEL)).toBe(false);
    });
  });

  describe('getRequiredLevel', () => {
    it('returns role min level for role action', () => {
      expect(getRequiredLevel('role')).toBe(MODERATION.ROLE_MIN_LEVEL);
    });

    it('returns mod min level for other actions', () => {
      expect(getRequiredLevel('ban')).toBe(MODERATION.MOD_MIN_LEVEL);
      expect(getRequiredLevel('mute')).toBe(MODERATION.MOD_MIN_LEVEL);
      expect(getRequiredLevel('warn')).toBe(MODERATION.MOD_MIN_LEVEL);
    });
  });
});