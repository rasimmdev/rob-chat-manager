/**
 * Common types for all games.
 */

import type { UserRef } from "@core/types.js";

export interface GameContext {
  chatId: number;
  userId: number;
  userName: string;
  bet: number;
  lang: "ru" | "en";
}

export interface GameResult {
  message: string;
  balance: number;
  metadata?: Record<string, unknown>;
}

export interface ChallengeGameContext extends GameContext {
  targetId: number;
  targetName: string;
}

export interface ChallengeGameResult extends GameResult {
  challengeId?: string;
  targetId?: number;
}

export type GameHandler = {
  name: string;
  aliases: string[];
  minBet: number;
  helpText: (lang: "ru" | "en") => string;
  play: (ctx: GameContext) => Promise<GameResult>;
  playChallenge?: (ctx: ChallengeGameContext) => Promise<ChallengeGameResult>;
  acceptChallenge?: (ctx: {
    userId: number;
    targetId: number;
    choice?: string;
  }) => Promise<GameResult>;
  declineChallenge?: (ctx: {
    userId: number;
    targetId: number;
  }) => Promise<GameResult>;
  getPendingChallenge?: (
    userId: number,
  ) => Promise<{ targetId: number; bet: number } | null>;
};
