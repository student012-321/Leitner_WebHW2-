import type { Flashcard } from '../types';

export interface QuizAnswer { question: string; given: string; correctAnswer: string; ok: boolean }

// فاصله‌های ابتدا و انتهای پاسخ نادیده گرفته می‌شوند
export function checkAnswer(given: string, correct: string): boolean {
  return given.trim() === correct.trim();
}

export function gradeAnswer(card: Flashcard, given: string): QuizAnswer {
  return { question: card.question, given, correctAnswer: card.answer, ok: checkAnswer(given, card.answer) };
}

export function countCorrect(answers: QuizAnswer[]): number {
  return answers.filter((a) => a.ok).length;
}
