import { describe, it, expect } from 'vitest';
import {
  randomInt,
  parseAmount,
  formatDuration,
  fmtDate,
  esc,
  link,
  cardName,
  normLevelName,
  parseRoleLines,
  parseDuration,
  deepClone,
  sleep,
  retry,
  chunk,
} from '../../src/core/utils.js';

describe('Core Utilities', () => {
  describe('randomInt', () => {
    it('returns integer within range', () => {
      for (let i = 0; i < 100; i++) {
        const result = randomInt(1, 6);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(6);
        expect(Number.isInteger(result)).toBe(true);
      }
    });

    it('handles single value range', () => {
      expect(randomInt(5, 5)).toBe(5);
    });
  });

  describe('parseAmount', () => {
    it('parses valid positive integers', () => {
      expect(parseAmount('100')).toBe(100);
      expect(parseAmount('1')).toBe(1);
      expect(parseAmount('999999')).toBe(999999);
    });

    it('returns null for invalid inputs', () => {
      expect(parseAmount('0')).toBeNull();
      expect(parseAmount('-5')).toBeNull();
      expect(parseAmount('3.14')).toBeNull();
      expect(parseAmount('abc')).toBeNull();
      expect(parseAmount('')).toBeNull();
      expect(parseAmount('  ')).toBeNull();
    });
  });

  describe('formatDuration', () => {
    it('formats milliseconds to human readable', () => {
      expect(formatDuration(60_000)).toBe('0 ч 1 мин');
      expect(formatDuration(90_000)).toBe('0 ч 2 мин'); // rounds up
      expect(formatDuration(3_600_000)).toBe('1 ч 0 мин');
      expect(formatDuration(3_660_000)).toBe('1 ч 1 мин');
    });
  });

  describe('fmtDate', () => {
    it('formats unix seconds to ISO-like string', () => {
      const date = new Date('2026-01-15T14:30:00Z');
      const unixSec = Math.floor(date.getTime() / 1000);
      expect(fmtDate(unixSec)).toBe('2026-01-15 14:30 UTC');
    });
  });

  describe('esc', () => {
    it('escapes HTML special characters', () => {
      expect(esc('a & b')).toBe('a &amp; b');
      expect(esc('a < b')).toBe('a &lt; b');
      expect(esc('a > b')).toBe('a &gt; b');
      expect(esc('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');
    });
  });

  describe('link', () => {
    it('creates Telegram user mention link', () => {
      const user = { id: 12345, name: 'Test User' };
      expect(link(user)).toBe('<a href="tg://user?id=12345">Test User</a>');
    });

    it('escapes name in link', () => {
      const user = { id: 123, name: 'Test <User> & Co' };
      expect(link(user)).toBe('<a href="tg://user?id=123">Test &lt;User&gt; &amp; Co</a>');
    });
  });

  describe('cardName', () => {
    it('returns face card names', () => {
      expect(cardName(11)).toBe('Валет');
      expect(cardName(12)).toBe('Дама');
      expect(cardName(13)).toBe('Король');
      expect(cardName(14)).toBe('Туз');
    });

    it('returns number for regular cards', () => {
      expect(cardName(2)).toBe('2');
      expect(cardName(10)).toBe('10');
    });
  });

  describe('normLevelName', () => {
    it('normalizes level names for comparison', () => {
      expect(normLevelName('Мл. Модератор')).toBe('млмодератор');
      expect(normLevelName('Ст. Администратор')).toBe('стадминистратор');
      expect(normLevelName('  Mod  ')).toBe('mod');
    });
  });

  describe('parseRoleLines', () => {
    it('parses valid role lines', () => {
      const input = '1 Junior\n2 Senior\n3 Lead';
      const result = parseRoleLines(input);
      expect(result).toEqual({ '1': 'Junior', '2': 'Senior', '3': 'Lead' });
    });

    it('handles extra whitespace', () => {
      const input = '  1  Junior  \n  2  Senior  ';
      const result = parseRoleLines(input);
      expect(result).toEqual({ '1': 'Junior', '2': 'Senior' });
    });

    it('returns null for invalid format', () => {
      expect(parseRoleLines('invalid')).toBeNull();
      expect(parseRoleLines('8 Name')).toBeNull();
      expect(parseRoleLines('1')).toBeNull();
    });

    it('limits name length to 30 chars', () => {
      const longName = 'A'.repeat(30); // exactly 30 chars - should pass
      const result = parseRoleLines(`1 ${longName}`);
      expect(result && result['1'].length).toBe(30);

      const tooLongName = 'A'.repeat(31); // 31 chars - should fail
      const result2 = parseRoleLines(`1 ${tooLongName}`);
      expect(result2).toBeNull();
    });
  });

  describe('parseDuration', () => {
    const foreverWords = new Set(['inf', 'forever', 'навсегда']);
    const unitMs = { m: 60_000, h: 3_600_000, d: 86_400_000 };
    const unitAliases = { m: 'm', м: 'm', h: 'h', ч: 'h', d: 'd', д: 'd' };
    const maxMs = 366 * 86_400_000;

    it('parses minutes', () => {
      const result = parseDuration('30м', maxMs, foreverWords, unitMs, unitAliases);
      expect(result).toEqual({ ms: 30 * 60_000, label: '30м' });
    });

    it('parses hours', () => {
      const result = parseDuration('2ч', maxMs, foreverWords, unitMs, unitAliases);
      expect(result).toEqual({ ms: 2 * 3_600_000, label: '2ч' });
    });

    it('parses days', () => {
      const result = parseDuration('3д', maxMs, foreverWords, unitMs, unitAliases);
      expect(result).toEqual({ ms: 3 * 86_400_000, label: '3д' });
    });

    it('parses Latin aliases', () => {
      expect(parseDuration('30m', maxMs, foreverWords, unitMs, unitAliases)?.ms).toBe(30 * 60_000);
      expect(parseDuration('2h', maxMs, foreverWords, unitMs, unitAliases)?.ms).toBe(2 * 3_600_000);
      expect(parseDuration('3d', maxMs, foreverWords, unitMs, unitAliases)?.ms).toBe(3 * 86_400_000);
    });

    it('handles forever', () => {
      expect(parseDuration('inf', maxMs, foreverWords, unitMs, unitAliases)).toEqual({ ms: null, label: 'inf' });
      expect(parseDuration('forever', maxMs, foreverWords, unitMs, unitAliases)).toEqual({ ms: null, label: 'inf' });
      expect(parseDuration('навсегда', maxMs, foreverWords, unitMs, unitAliases)).toEqual({ ms: null, label: 'inf' });
    });

    it('returns null for invalid', () => {
      expect(parseDuration('0м', maxMs, foreverWords, unitMs, unitAliases)).toBeNull();
      expect(parseDuration('abc', maxMs, foreverWords, unitMs, unitAliases)).toBeNull();
      expect(parseDuration('5x', maxMs, foreverWords, unitMs, unitAliases)).toBeNull();
    });

    it('rejects duration exceeding max', () => {
      const result = parseDuration('400д', maxMs, foreverWords, unitMs, unitAliases);
      expect(result).toBeNull();
    });
  });

  describe('deepClone', () => {
    it('creates independent copy', () => {
      const original = { a: 1, b: { c: 2 } };
      const cloned = deepClone(original);
      cloned.b.c = 999;
      expect(original.b.c).toBe(2);
    });

    it('handles arrays', () => {
      const original = [1, [2, 3]];
      const cloned = deepClone(original);
      cloned[1][0] = 999;
      expect(original[1][0]).toBe(2);
    });
  });

  describe('sleep', () => {
    it('resolves after specified time', async () => {
      const start = Date.now();
      await sleep(50);
      expect(Date.now() - start).toBeGreaterThanOrEqual(40);
    });
  });

  describe('retry', () => {
    it('succeeds on first attempt', async () => {
      const result = await retry(async () => 'success');
      expect(result).toBe('success');
    });

    it('retries on failure', async () => {
      let attempts = 0;
      await expect(
        retry(async () => {
          attempts++;
          if (attempts < 3) throw new Error('fail');
          return 'success';
        }, { maxAttempts: 3, baseDelayMs: 10 }),
      ).resolves.toBe('success');
      expect(attempts).toBe(3);
    });

    it('fails after max attempts', async () => {
      await expect(
        retry(async () => { throw new Error('always fail'); }, { maxAttempts: 2, baseDelayMs: 10 }),
      ).rejects.toThrow('always fail');
    });

    it('does not retry non-retryable errors', async () => {
      let attempts = 0;
      await expect(
        retry(
          async () => {
            attempts++;
            throw new Error('non-retryable');
          },
          { maxAttempts: 3, baseDelayMs: 10, isRetryable: () => false },
        ),
      ).rejects.toThrow('non-retryable');
      expect(attempts).toBe(1);
    });
  });

  describe('chunk', () => {
    it('splits array into chunks', () => {
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
      expect(chunk([1, 2, 3], 3)).toEqual([[1, 2, 3]]);
      expect(chunk([], 2)).toEqual([]);
    });
  });
});