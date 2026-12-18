import type { AppData, Flashcard, StudySession } from '../types';
import { answerCard } from './session.ts';

export interface AnswerRecord { before: Flashcard; after: Flashcard; sessionBefore: StudySession; sessionAfter: StudySession }
export interface History { undo: AnswerRecord[]; redo: AnswerRecord[] }
export interface Store { data: AppData; history: History }

export const emptyHistory: History = { undo: [], redo: [] };

export function answerWithHistory(store: Store, cardId: string, correct: boolean, now: number, timedOut: boolean): Store {
  const { data } = store;
  const next = answerCard(data, cardId, correct, now, timedOut);
  if (next === data) return store; // پاسخ تکراری یا نامعتبر
  const before = data.cards.find((c) => c.id === cardId);
  const after = next.cards.find((c) => c.id === cardId);
  const sessionBefore = data.session;
  const sessionAfter = next.session;
  if (!before || !after || !sessionBefore || !sessionAfter) return { data: next, history: emptyHistory };
  // حالت زمان‌دار Undo ندارد و با پایان جلسه تاریخچه پاک می‌شود
  if (sessionBefore.timed || sessionAfter.endedAt !== null) return { data: next, history: emptyHistory };
  const record: AnswerRecord = { before, after, sessionBefore, sessionAfter };
  return { data: next, history: { undo: [...store.history.undo, record], redo: [] } };
}

function restore(data: AppData, card: Flashcard, session: StudySession): AppData {
  return { ...data, cards: data.cards.map((c) => (c.id === card.id ? card : c)), session };
}

export function undoAnswer(store: Store): Store {
  const record = store.history.undo.at(-1);
  if (!record) return store;
  return {
    data: restore(store.data, record.before, record.sessionBefore),
    history: { undo: store.history.undo.slice(0, -1), redo: [...store.history.redo, record] },
  };
}

export function redoAnswer(store: Store): Store {
  const record = store.history.redo.at(-1);
  if (!record) return store;
  return {
    data: restore(store.data, record.after, record.sessionAfter),
    history: { undo: [...store.history.undo, record], redo: store.history.redo.slice(0, -1) },
  };
}
