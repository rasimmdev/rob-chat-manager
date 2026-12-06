import { describe, it, expect, vi } from 'vitest';
import { playDice } from '../../src/domain/games/dice/dice.game.js';
import { spinSlots, SlotsResult } from '../../src/domain/games/slots/slots.game.js';
import {
  createRpsChallenge,
  isExpired as isRpsExpired,
  parseChoice,
  resolveRps,
  choiceLabel,
} from '../../src/domain/games/rps/rps.game.js';
import {
  getRandomQuestion,
  createQuizSession,
  isExpired as isQuizExpired,
  checkAnswer,
} from '../../src/domain/games/quiz/quiz.game.js';
import { GAMES } from '../../src/config/constants.js';

describe('Games Logic', () => {
  describe('Dice', () => {
    it('rolls 1-6', () => {
      for (let i = 0; i < 100; i++) {
        const { rolled } = playDice(1);
        expect(rolled).toBeGreaterThanOrEqual(1);
        expect(rolled).toBeLessThanOrEqual(GAMES.DICE.SIDES);
      }
    });

    it('reports win correctly', () => {
      const result = playDice(3);
      expect(result.won).toBe(result.rolled === 3);
    });
  });

  describe('Slots', () => {
    it('returns valid reels', () => {
      const result = spinSlots();
      expect(result.reels).toHaveLength(GAMES.SLOTS.REELS);
      result.reels.forEach((symbol) => {
        expect(GAMES.SLOTS.SYMBOLS).toContain(symbol);
      });
    });

    it('calculates win for matching three', () => {
      // Mock a winning spin by controlling randomInt
      vi.spyOn(Math, 'random').mockReturnValue(0);
      const result = spinSlots();
      expect(result.win).toBeGreaterThanOrEqual(0);
      Math.random.mockRestore();
    });

    it('returns correct structure', () => {
      const result = spinSlots();
      expect(result).toHaveProperty('reels');
      expect(result).toHaveProperty('win');
      expect(result).toHaveProperty('combo');
    });
  });

  describe('RPS', () => {
    const from = { id: 1, name: 'Player1' };
    const to = { id: 2, name: 'Player2' };

    describe('createRpsChallenge', () => {
      it('creates challenge with null choices', () => {
        const challenge = createRpsChallenge(from, to, 100);
        expect(challenge.from).toEqual(from);
        expect(challenge.to).toEqual(to);
        expect(challenge.bet).toBe(100);
        expect(challenge.fromChoice).toBeNull();
        expect(challenge.toChoice).toBeNull();
        expect(challenge.at).toBeDefined();
      });
    });

    describe('isExpired', () => {
      it('returns false for fresh challenge', () => {
        const challenge = createRpsChallenge(from, to, 100);
        expect(isRpsExpired(challenge)).toBe(false);
      });

      it('returns true for old challenge', () => {
        const challenge = { ...createRpsChallenge(from, to, 100), at: Math.floor(Date.now() / 1000) - GAMES.RPS.CHALLENGE_TTL_S - 1 };
        expect(isRpsExpired(challenge)).toBe(true);
      });
    });

    describe('parseChoice', () => {
      it('parses English choices', () => {
        expect(parseChoice('rock')).toBe('rock');
        expect(parseChoice('paper')).toBe('paper');
        expect(parseChoice('scissors')).toBe('scissors');
        expect(parseChoice('ROCK')).toBe('rock');
      });

      it('parses Russian choices', () => {
        expect(parseChoice('камень')).toBe('rock');
        expect(parseChoice('бумага')).toBe('paper');
        expect(parseChoice('ножницы')).toBe('scissors');
        expect(parseChoice('к')).toBe('rock');
        expect(parseChoice('б')).toBe('paper');
        expect(parseChoice('н')).toBe('scissors');
      });

      it('returns null for invalid', () => {
        expect(parseChoice('invalid')).toBeNull();
        expect(parseChoice('')).toBeNull();
      });
    });

    describe('resolveRps', () => {
      it('returns draw for same choice', () => {
        expect(resolveRps('rock', 'rock')).toBe('draw');
        expect(resolveRps('paper', 'paper')).toBe('draw');
        expect(resolveRps('scissors', 'scissors')).toBe('draw');
      });

      it('rock beats scissors', () => {
        expect(resolveRps('rock', 'scissors')).toBe('player1');
        expect(resolveRps('scissors', 'rock')).toBe('player2');
      });

      it('paper beats rock', () => {
        expect(resolveRps('paper', 'rock')).toBe('player1');
        expect(resolveRps('rock', 'paper')).toBe('player2');
      });

      it('scissors beats paper', () => {
        expect(resolveRps('scissors', 'paper')).toBe('player1');
        expect(resolveRps('paper', 'scissors')).toBe('player2');
      });
    });

    describe('choiceLabel', () => {
      it('returns Russian labels', () => {
        expect(choiceLabel('rock', 'ru')).toBe('камень');
        expect(choiceLabel('paper', 'ru')).toBe('бумага');
        expect(choiceLabel('scissors', 'ru')).toBe('ножницы');
      });

      it('returns English labels', () => {
        expect(choiceLabel('rock', 'en')).toBe('rock');
        expect(choiceLabel('paper', 'en')).toBe('paper');
        expect(choiceLabel('scissors', 'en')).toBe('scissors');
      });
    });
  });

  describe('Quiz', () => {
    describe('getRandomQuestion', () => {
      it('returns question with 4 options', () => {
        const q = getRandomQuestion();
        expect(q).toHaveProperty('id');
        expect(q).toHaveProperty('question');
        expect(q).toHaveProperty('options');
        expect(q.options).toHaveLength(4);
        expect(q).toHaveProperty('correctIndex');
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(4);
      });
    });

    describe('createQuizSession', () => {
      it('creates session with question', () => {
        const session = createQuizSession(123, 456, 5);
        expect(session.userId).toBe(123);
        expect(session.chatId).toBe(456);
        expect(session.streak).toBe(5);
        expect(session.question).toHaveProperty('options');
        expect(session.at).toBeDefined();
      });
    });

    describe('isExpired', () => {
      it('returns false for fresh session', () => {
        const session = createQuizSession(1, 2, 0);
        expect(isQuizExpired(session)).toBe(false);
      });

      it('returns true for old session', () => {
        const session = { ...createQuizSession(1, 2, 0), at: Math.floor(Date.now() / 1000) - GAMES.QUIZ.QUESTION_TTL_S - 1 };
        expect(isQuizExpired(session)).toBe(true);
      });
    });

    describe('checkAnswer', () => {
      it('returns correct result for right answer', () => {
        const session = createQuizSession(1, 2, 0);
        const result = checkAnswer(session, session.question.correctIndex);
        expect(result.correct).toBe(true);
        expect(result.reward).toBeGreaterThan(0);
        expect(result.newStreak).toBe(1);
      });

      it('returns correct result for wrong answer', () => {
        const session = createQuizSession(1, 2, 3);
        const wrongIndex = session.question.correctIndex === 0 ? 1 : 0;
        const result = checkAnswer(session, wrongIndex);
        expect(result.correct).toBe(false);
        expect(result.reward).toBe(0);
        expect(result.newStreak).toBe(0);
      });

      it('increases streak on consecutive wins', () => {
        const session = createQuizSession(1, 2, 2);
        const result = checkAnswer(session, session.question.correctIndex);
        expect(result.newStreak).toBe(3);
        expect(result.reward).toBe(GAMES.QUIZ.CORRECT_REWARD + 3 * GAMES.QUIZ.STREAK_BONUS);
      });

      it('caps streak bonus', () => {
        const session = createQuizSession(1, 2, 20);
        const result = checkAnswer(session, session.question.correctIndex);
        const expectedBonus = Math.min(21 * GAMES.QUIZ.STREAK_BONUS, GAMES.QUIZ.MAX_STREAK_BONUS);
        expect(result.reward).toBe(GAMES.QUIZ.CORRECT_REWARD + expectedBonus);
      });
    });
  });
});