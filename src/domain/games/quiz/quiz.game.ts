/**
 * Quiz/Trivia game logic — pure, no side effects.
 */

import type { QuizQuestion, QuizSession } from "@core/types.js";
import { GAMES } from "@config/constants.js";

export type { QuizQuestion, QuizSession };

// Simple question pool — in production, load from file/database
const QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    question: "What is the capital of France?",
    options: ["London", "Berlin", "Paris", "Madrid"],
    correctIndex: 2,
    category: "Geography",
  },
  {
    id: "q2",
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    correctIndex: 1,
    category: "Science",
  },
  {
    id: "q3",
    question: "Who wrote 'Romeo and Juliet'?",
    options: [
      "Charles Dickens",
      "William Shakespeare",
      "Jane Austen",
      "Mark Twain",
    ],
    correctIndex: 1,
    category: "Literature",
  },
  {
    id: "q4",
    question: "What is the largest mammal in the world?",
    options: ["African Elephant", "Blue Whale", "Giraffe", "Hippopotamus"],
    correctIndex: 1,
    category: "Biology",
  },
  {
    id: "q5",
    question: "In which year did World War II end?",
    options: ["1943", "1944", "1945", "1946"],
    correctIndex: 2,
    category: "History",
  },
  {
    id: "q6",
    question: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    correctIndex: 2,
    category: "Chemistry",
  },
  {
    id: "q7",
    question: "Which ocean is the largest?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correctIndex: 3,
    category: "Geography",
  },
  {
    id: "q8",
    question: "How many continents are there?",
    options: ["5", "6", "7", "8"],
    correctIndex: 2,
    category: "Geography",
  },
  {
    id: "q9",
    question: "What is the hardest natural substance on Earth?",
    options: ["Gold", "Iron", "Diamond", "Platinum"],
    correctIndex: 2,
    category: "Science",
  },
  {
    id: "q10",
    question: "Who painted the Mona Lisa?",
    options: [
      "Vincent van Gogh",
      "Pablo Picasso",
      "Leonardo da Vinci",
      "Michelangelo",
    ],
    correctIndex: 2,
    category: "Art",
  },
];

export function getRandomQuestion(): QuizQuestion {
  const question = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
  if (!question) {
    throw new Error("Quiz question pool is empty");
  }
  return question;
}

export function createQuizSession(
  userId: number,
  chatId: number,
  streak: number = 0,
): QuizSession {
  return {
    userId,
    chatId,
    question: getRandomQuestion(),
    streak,
    at: Math.floor(Date.now() / 1000),
  };
}

export function isExpired(session: QuizSession): boolean {
  return Math.floor(Date.now() / 1000) - session.at > GAMES.QUIZ.QUESTION_TTL_S;
}

export function checkAnswer(
  session: QuizSession,
  answerIndex: number,
): { correct: boolean; reward: number; newStreak: number } {
  const correct = answerIndex === session.question.correctIndex;
  const newStreak = correct ? session.streak + 1 : 0;
  const baseReward = GAMES.QUIZ.CORRECT_REWARD;
  const streakBonus =
    correct && newStreak > 1
      ? Math.min(
          newStreak * GAMES.QUIZ.STREAK_BONUS,
          GAMES.QUIZ.MAX_STREAK_BONUS,
        )
      : 0;
  const reward = correct ? baseReward + streakBonus : 0;
  return { correct, reward, newStreak };
}
