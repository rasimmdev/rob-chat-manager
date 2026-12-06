/**
 * Pure utility functions — no side effects, fully testable.
 * No external dependencies, no I/O.
 */

import type { UserRef } from "./types.js";

/** Cryptographically secure random integer in [min, max] */
export function randomInt(min: number, max: number): number {
  const range = max - min + 1;
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  const val = buf[0];
  return min + (val !== undefined ? val % range : 0);
}

/** Safe regex exec with typed groups */
function execMatch(regex: RegExp, str: string): (string | undefined)[] | null {
  return regex.exec(str);
}

/** Parse amount string to positive integer, null if invalid */
export function parseAmount(raw: string): number | null {
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** Format milliseconds to human-readable "X ч Y мин" */
export function formatDuration(ms: number): string {
  const totalMin = Math.ceil(ms / 60_000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h} ч ${m} мин`;
}

/** Unix seconds -> "YYYY-MM-DD HH:MM UTC" */
export function fmtDate(unixSec: number): string {
  return (
    new Date(unixSec * 1000).toISOString().slice(0, 16).replace("T", " ") +
    " UTC"
  );
}

/** Escape for Telegram HTML parse_mode */
export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/** User mention as HTML link */
export function link(user: UserRef): string {
  return `<a href="tg://user?id=${user.id}">${esc(user.name)}</a>`;
}

/** Card rank -> display name */
export function cardName(rank: number): string {
  const names: Record<number, string> = {
    11: "Валет",
    12: "Дама",
    13: "Король",
    14: "Туз",
  };
  return names[rank] ?? String(rank);
}

/** Normalize level name for comparison */
export function normLevelName(s: string): string {
  return s.toLowerCase().replace(/[.\s]/g, "");
}

/** Parse role lines: "3 Name" -> { "3": "Name" } */
export function parseRoleLines(text: string): Record<string, string> | null {
  const parsed: Record<string, string> = {};
  const regex = /^([1-6])\s+(.{1,30})$/;
  for (const line of text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)) {
    const m = execMatch(regex, line);
    if (!m || !m[1] || !m[2]) return null;
    parsed[m[1]] = m[2].trim();
  }
  return Object.keys(parsed).length > 0 ? parsed : null;
}

/** Parse duration string: "30м", "2ч", "3д", "inf" -> { ms, label } | null */
export function parseDuration(
  raw: string,
  maxMs: number,
  foreverWords: ReadonlySet<string>,
  unitMs: Record<string, number>,
  unitAliases: Record<string, string>,
): { ms: number | null; label: string | null } | null {
  const s = raw.toLowerCase().replace(/,$/, "");
  if (foreverWords.has(s)) return { ms: null, label: "inf" };
  const m = execMatch(/^(\d{1,6})([mhdмчд])$/, s);
  if (!m || !m[1] || !m[2]) return null;
  const numStr = m[1];
  const unitStr = m[2];
  const n = Number(numStr);
  if (n < 1) return null;
  const unit = unitAliases[unitStr];
  if (!unit) return null;
  const ms = n * (unitMs[unit] ?? 0);
  if (ms > maxMs) return null;
  return { ms, label: `${n}${unitStr}` };
}

/** Deep clone (for KV stored objects) */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

/** Sleep utility for tests/retries */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Retry with exponential backoff */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    baseDelayMs?: number;
    maxDelayMs?: number;
    isRetryable?: (error: unknown) => boolean;
  } = {},
): Promise<T> {
  const {
    maxAttempts = 3,
    baseDelayMs = 1000,
    maxDelayMs = 10_000,
    isRetryable = () => true,
  } = options;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts || !isRetryable(error)) throw error;
      const delay = Math.min(baseDelayMs * 2 ** (attempt - 1), maxDelayMs);
      await sleep(delay);
    }
  }

  throw lastError;
}

/** Chunk array into batches */
export function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size)
    result.push(arr.slice(i, i + size));
  return result;
}
