/**
 * Rock-Paper-Scissors game logic — pure, no side effects.
 */

import type { UserRef } from "@core/types.js";
import { GAMES } from "@config/constants.js";
import { randomInt } from "@core/utils.js";

export type RpsChoice = "rock" | "paper" | "scissors";

export interface RpsChallengeState {
  from: UserRef;
  to: UserRef;
  bet: number;
  fromChoice: RpsChoice | null;
  toChoice: RpsChoice | null;
  at: number;
}

export function createRpsChallenge(from: UserRef, to: UserRef, bet: number): RpsChallengeState {
  return { from, to, bet, fromChoice: null, toChoice: null, at: Math.floor(Date.now() / 1000) };
}

export function isExpired(challenge: RpsChallengeState): boolean {
  return Math.floor(Date.now() / 1000) - challenge.at > GAMES.RPS.CHALLENGE_TTL_S;
}

export function parseChoice(input: string): RpsChoice | null {
  const normalized = input.toLowerCase().trim();
  if (["rock", "камень", "к"].includes(normalized)) return "rock";
  if (["paper", "бумага", "б", "бумагу"].includes(normalized)) return "paper";
  if (["scissors", "ножницы", "н"].includes(normalized)) return "scissors";
  return null;
}

export function resolveRps(choice1: RpsChoice, choice2: RpsChoice): "player1" | "player2" | "draw" {
  if (choice1 === choice2) return "draw";
  if (
    (choice1 === "rock" && choice2 === "scissors") ||
    (choice1 === "paper" && choice2 === "rock") ||
    (choice1 === "scissors" && choice2 === "paper")
  ) {
    return "player1";
  }
  return "player2";
}

export function choiceLabel(choice: RpsChoice, lang: "ru" | "en"): string {
  if (lang === "ru") {
    return { rock: "камень", paper: "бумага", scissors: "ножницы" }[choice];
  }
  return choice;
}