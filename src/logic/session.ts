import type { AppData, Flashcard, StudySession } from '../types';
import { review } from './leitner.ts';

// فقط یک جلسهٔ نیمه‌تمام مجاز است؛ جلسهٔ تمام‌شده (در حال نمایش نتیجه) فعال حساب نمی‌شود
export function activeSession(session: StudySession | null): StudySession | null {
  return session !== null && session.endedAt === null ? session : null;
}

export function dueCards(cards: Flashcard[], now: number) {
  return cards.filter((c) => c.nextReviewAt <= now).sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}

export function startSession(deckId: string, due: Flashcard[], now: number, timed: boolean): StudySession {
  return { deckId, queue: due.map((c) => c.id), index: 0, correct: 0, wrong: 0, changed: 0, timedOut: 0, timed, startedAt: now, endedAt: null };
}

export function answerCard(data: AppData, cardId: string, correct: boolean, now: number, timedOut = false): AppData {
  const s = data.session;
  const card = data.cards.find((c) => c.id === cardId);
  // کلیک دوم روی همان کارت نادیده گرفته می‌شود
  if (!s || s.endedAt !== null || s.queue[s.index] !== cardId || !card) return data;
  const next = review(card.box, correct, now, data.settings.testMode);
  const index = s.index + 1;
  return {
    ...data,
    cards: data.cards.map((c) => (c.id === cardId ? { ...c, ...next } : c)),
    session: {
      ...s, index,
      correct: s.correct + (correct ? 1 : 0),
      wrong: s.wrong + (correct ? 0 : 1),
      timedOut: s.timedOut + (timedOut ? 1 : 0),
      changed: s.changed + (next.box !== card.box ? 1 : 0),
      endedAt: index === s.queue.length ? now : null,
    },
  };
}

export function removeCard(data: AppData, cardId: string, now: number): AppData {
  const cards = data.cards.filter((c) => c.id !== cardId);
  const s = data.session;
  if (!s || !s.queue.includes(cardId)) return { ...data, cards };
  const position = s.queue.indexOf(cardId);
  const queue = s.queue.filter((id) => id !== cardId);
  const index = position < s.index ? s.index - 1 : s.index;
  const endedAt = s.endedAt ?? (index >= queue.length ? now : null);
  return { ...data, cards, session: { ...s, queue, index, endedAt } };
}
