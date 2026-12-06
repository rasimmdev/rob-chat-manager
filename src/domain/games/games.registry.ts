/**
 * Game registry — central place for all available games.
 * Adding a new game = register it here, no other code changes needed.
 */

import type { GameHandler } from "./game.types.js";

export class GameRegistry {
  private handlers = new Map<string, GameHandler>();

  register(name: string, handler: GameHandler): void {
    this.handlers.set(name, handler);
  }

  get(name: string): GameHandler | undefined {
    return this.handlers.get(name);
  }

  getAll(): GameHandler[] {
    return Array.from(this.handlers.values());
  }

  getNames(): string[] {
    return Array.from(this.handlers.keys());
  }
}

export const gameRegistry = new GameRegistry();
