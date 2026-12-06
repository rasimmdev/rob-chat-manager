/**
 * Moderation domain entities — pure, no dependencies.
 */

import type { ModerationRecord, UserRef } from "@core/types.js";
import { MODERATION } from "@config/constants.js";

export interface ModerationAction {
  action: "ban" | "mute" | "warn" | "unban" | "unmute";
  target: UserRef;
  admin: UserRef;
  reason: string;
  until: number | null; // unix seconds, null = forever
  durationLabel: string | null; // human-readable, e.g. "3h"
}

export function createModerationRecord(
  action: ModerationAction,
): ModerationRecord {
  return {
    action: action.action,
    target: action.target,
    admin: action.admin,
    reason: action.reason,
    duration: action.durationLabel,
    until: action.until,
    at: Math.floor(Date.now() / 1000),
  };
}

export function isExpired(record: ModerationRecord, nowSec: number): boolean {
  return record.until !== null && record.until <= nowSec;
}

export function formatUntil(
  until: number | null,
  t: { until: (d: string) => string; forever: string },
): string {
  return until
    ? t.until(
        new Date(until * 1000).toISOString().slice(0, 16).replace("T", " ") +
          " UTC",
      )
    : t.forever;
}

export function canTarget(
  adminLevel: number,
  targetLevel: number,
  minLevel: number,
): boolean {
  return adminLevel >= minLevel && targetLevel < adminLevel;
}

export function getRequiredLevel(action: string): number {
  if (action === "role") return MODERATION.ROLE_MIN_LEVEL;
  return MODERATION.MOD_MIN_LEVEL;
}
