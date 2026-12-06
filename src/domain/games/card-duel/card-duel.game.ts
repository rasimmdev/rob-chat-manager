/**
 * Card Duel game logic — pure, no side effects.
 */

import type { CardChallenge, UserRef } from "@core/types.js";
import { GAMES } from "@config/constants.js";
import { randomInt, cardName } from "@core/utils.js";

export type CardDuelState = CardChallenge;

export function createChallenge(
  challenger: UserRef,
  target: UserRef,
  bet: number,
): CardDuelState {
  return { challenger, target, bet, at: Math.floor(Date.now() / 1000) };
}

export function isExpired(challenge: CardDuelState): boolean {
  return (
    Math.floor(Date.now() / 1000) - challenge.at >
    GAMES.CARD_DUEL.CHALLENGE_TTL_S
  );
}

export function drawCards(): { card1: number; card2: number } {
  return { card1: randomInt(2, 14), card2: randomInt(2, 14) };
}

export function resolveDuel(
  card1: number,
  card2: number,
): {
  winner: "challenger" | "target" | "draw";
  card1Name: string;
  card2Name: string;
} {
  if (card1 > card2)
    return {
      winner: "challenger",
      card1Name: cardName(card1),
      card2Name: cardName(card2),
    };
  if (card2 > card1)
    return {
      winner: "target",
      card1Name: cardName(card1),
      card2Name: cardName(card2),
    };
  return {
    winner: "draw",
    card1Name: cardName(card1),
    card2Name: cardName(card2),
  };
}
