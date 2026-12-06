/**
 * Moderation service — orchestrates moderation business logic.
 */

import type { ModerationRecord, UserRef } from "@core/types.js";
import { ModerationRepository } from "./moderation.repository.js";
import { UserService } from "@domain/user/user.service.js";
import { ChatService } from "@domain/chat/chat.service.js";
import { ValidationError, PermissionError } from "@core/errors.js";
import {
  createModerationRecord,
  canTarget,
  getRequiredLevel,
  formatUntil,
} from "./moderation.entity.js";
import { MODERATION } from "@config/constants.js";

export interface ModerationContext {
  chatId: number;
  adminId: number;
  adminName: string;
  adminLevel: number;
  targetId: number;
  targetName: string;
  targetLevel: number;
  action: "ban" | "mute" | "warn" | "unban" | "unmute";
  reason: string;
  until: number | null;
  durationLabel: string | null;
}

export class ModerationService {
  constructor(
    private readonly repo: ModerationRepository,
    private readonly userService: UserService,
    private readonly chatService: ChatService,
  ) {}

  async checkPermission(context: ModerationContext): Promise<void> {
    const requiredLevel = getRequiredLevel(context.action);
    if (context.adminLevel < requiredLevel) {
      throw new PermissionError("Insufficient admin level", {
        required: requiredLevel,
        current: context.adminLevel,
      });
    }
    if (!canTarget(context.adminLevel, context.targetLevel, requiredLevel)) {
      throw new PermissionError(
        "Cannot target user with equal or higher level",
        {
          adminLevel: context.adminLevel,
          targetLevel: context.targetLevel,
        },
      );
    }
  }

  async applyBan(context: ModerationContext): Promise<ModerationRecord> {
    await this.checkPermission(context);
    const record = createModerationRecord({
      action: "ban",
      target: { id: context.targetId, name: context.targetName },
      admin: { id: context.adminId, name: context.adminName },
      reason: context.reason,
      until: context.until,
      durationLabel: context.durationLabel,
    });
    await this.repo.addBanRecord(context.chatId, context.targetId, record);
    await this.repo.addLog(context.chatId, record);
    return record;
  }

  async applyMute(context: ModerationContext): Promise<ModerationRecord> {
    await this.checkPermission(context);
    const record = createModerationRecord({
      action: "mute",
      target: { id: context.targetId, name: context.targetName },
      admin: { id: context.adminId, name: context.adminName },
      reason: context.reason,
      until: context.until,
      durationLabel: context.durationLabel,
    });
    await this.repo.addMuteRecord(context.chatId, context.targetId, record);
    await this.repo.trackMuteExpiry(
      context.chatId,
      record.target,
      context.until,
    );
    await this.repo.addLog(context.chatId, record);
    return record;
  }

  async applyWarn(
    context: ModerationContext,
  ): Promise<{ record: ModerationRecord; warnCount: number }> {
    await this.checkPermission(context);
    const warnCount = await this.repo.addWarning(
      context.chatId,
      context.targetId,
      context.until,
    );
    const record = createModerationRecord({
      action: "warn",
      target: { id: context.targetId, name: context.targetName },
      admin: { id: context.adminId, name: context.adminName },
      reason: context.reason,
      until: context.until,
      durationLabel: context.durationLabel,
    });
    if (context.until)
      await this.repo.trackWarnExpiry(
        context.chatId,
        record.target,
        context.until,
      );
    await this.repo.addLog(context.chatId, record);
    return { record, warnCount };
  }

  async removeBan(context: ModerationContext): Promise<ModerationRecord> {
    await this.checkPermission(context);
    await this.repo.removeBanRecord(context.chatId, context.targetId);
    const record = createModerationRecord({
      action: "unban",
      target: { id: context.targetId, name: context.targetName },
      admin: { id: context.adminId, name: context.adminName },
      reason: "",
      until: null,
      durationLabel: null,
    });
    await this.repo.addLog(context.chatId, record);
    return record;
  }

  async removeMute(context: ModerationContext): Promise<ModerationRecord> {
    await this.checkPermission(context);
    await this.repo.removeMuteRecord(context.chatId, context.targetId);
    // Remove from expiry index
    const now = Math.floor(Date.now() / 1000);
    const expiries = await this.repo.getDueExpiries();
    for (const e of expiries) {
      if (
        e.kind === "mute" &&
        e.chatId === context.chatId &&
        e.user.id === context.targetId
      ) {
        await this.repo.removeMuteExpiry(
          context.chatId,
          context.targetId,
          e.at!,
        );
      }
    }
    const record = createModerationRecord({
      action: "unmute",
      target: { id: context.targetId, name: context.targetName },
      admin: { id: context.adminId, name: context.adminName },
      reason: "",
      until: null,
      durationLabel: null,
    });
    await this.repo.addLog(context.chatId, record);
    return record;
  }

  async getBanList(chatId: number): Promise<Record<string, ModerationRecord>> {
    return this.repo.getBanList(chatId);
  }

  async getMuteList(chatId: number): Promise<Record<string, ModerationRecord>> {
    return this.repo.getMuteList(chatId);
  }

  async getLogs(
    chatId: number,
    limit: number = MODERATION.LOGS_SHOWN,
  ): Promise<ModerationRecord[]> {
    return this.repo.getLogs(chatId, limit);
  }

  formatUntil(
    until: number | null,
    t: { until: (d: string) => string; forever: string },
  ): string {
    return formatUntil(until, t);
  }
}
