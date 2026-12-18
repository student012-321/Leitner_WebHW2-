import type { Box } from './logic/leitner';

export interface Deck { id: string; name: string }
export interface Flashcard {
  id: string; deckId: string; question: string; answer: string;
  box: Box; nextReviewAt: number;
  groupId: string | null; // کارت‌های یک متن جای خالی
  source: string | null;  // متن کامل با [[ ]]
}
export interface StudySession {
  deckId: string; queue: string[]; index: number;
  correct: number; wrong: number; changed: number; timedOut: number;
  timed: boolean; startedAt: number; endedAt: number | null;
}
export interface Settings { testMode: boolean }
export interface AppData {
  decks: Deck[]; cards: Flashcard[];
  session: StudySession | null; settings: Settings;
}
export type Update = (change: (data: AppData) => AppData) => void;
