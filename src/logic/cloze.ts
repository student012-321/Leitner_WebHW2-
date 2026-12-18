import type { AppData, Flashcard } from '../types';
import { removeCard } from './session';

const BLANK = /\[\[(.*?)\]\]/g;
export type ClozeParse = { ok: true; blanks: string[] } | { ok: false; error: string };

export function parseCloze(text: string): ClozeParse {
  const blanks = Array.from(text.matchAll(BLANK), (m) => m[1].trim());
  const rest = text.replace(BLANK, '');
  if (rest.includes('[[') || rest.includes(']]')) return { ok: false, error: 'یک جای خالی بسته نشده است.' };
  if (blanks.length === 0) return { ok: false, error: 'متن باید دست‌کم یک [[جای خالی]] داشته باشد.' };
  if (blanks.some((b) => b === '')) return { ok: false, error: 'جای خالی نباید خالی باشد.' };
  return { ok: true, blanks };
}

function render(text: string, hidden: number) {
  let i = -1;
  return text.replace(BLANK, (_all, phrase: string) => { i += 1; return i === hidden ? '[...]' : phrase.trim(); });
}

// کارت‌های قبلی با همان پاسخ حفظ می‌شوند؛ فقط کارت تازه ساخته و کارت حذف‌شده پاک می‌شود
export function applyCloze(data: AppData, deckId: string, groupId: string, text: string, blanks: string[], now: number): AppData {
  const old = data.cards.filter((c) => c.groupId === groupId);
  const pool = [...old];
  const next = blanks.map((phrase, i): Flashcard => {
    const question = render(text, i);
    const at = pool.findIndex((c) => c.answer === phrase);
    if (at < 0) return { id: crypto.randomUUID(), deckId, question, answer: phrase, box: 1, nextReviewAt: now, groupId, source: text };
    const [kept] = pool.splice(at, 1);
    return { ...kept, question, source: text };
  });
  const cleaned = pool.reduce((d, c) => removeCard(d, c.id, now), data);
  return { ...cleaned, cards: [...cleaned.cards.filter((c) => c.groupId !== groupId), ...next] };
}
