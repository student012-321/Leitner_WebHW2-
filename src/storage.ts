import type { AppData, Deck, Flashcard, StudySession } from './types';
import type { Box } from './logic/leitner';

const KEY = 'leitner-data';
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const isText = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isBox = (v: unknown): v is Box => v === 1 || v === 2 || v === 3 || v === 4 || v === 5;
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

const isDeck = (v: unknown): v is Deck => isRecord(v) && isText(v.id) && isText(v.name);
const isCard = (v: unknown): v is Flashcard =>
  isRecord(v) && isText(v.id) && isText(v.deckId) && isText(v.question) &&
  isText(v.answer) && isBox(v.box) && isNumber(v.nextReviewAt) &&
  (v.groupId === null || isText(v.groupId)) && (v.source === null || isText(v.source));
const isSession = (v: unknown): v is StudySession =>
  isRecord(v) && isText(v.deckId) && Array.isArray(v.queue) && v.queue.every(isText) &&
  isNumber(v.index) && Number.isInteger(v.index) && v.index >= 0 && v.index <= v.queue.length &&
  isNumber(v.correct) && isNumber(v.wrong) && isNumber(v.changed) && isNumber(v.timedOut) && typeof v.timed === 'boolean' && isNumber(v.startedAt) &&
  (isNumber(v.endedAt) || (v.endedAt === null && v.index < v.queue.length));

export function parseData(raw: string | null): AppData {
  let value: unknown = null;
  try { value = JSON.parse(raw ?? 'null'); } catch { /* دادهٔ خراب: از خالی شروع کن */ }
  const root = isRecord(value) ? value : {};
  const decks = list(root.decks).filter(isDeck);
  const cards = list(root.cards).filter(isCard).filter((c) => decks.some((d) => d.id === c.deckId));
  const s = root.session;
  const session = isSession(s) && s.queue.every((id) => cards.some((c) => c.id === id && c.deckId === s.deckId)) ? s : null;
  const testMode = isRecord(root.settings) && root.settings.testMode === true;
  return { decks, cards, session, settings: { testMode } };
}

export function loadData() {
  try { return parseData(localStorage.getItem(KEY)); } catch { return parseData(null); }
}

export function saveData(data: AppData) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}

export type ImportResult = { ok: true; decks: Deck[]; cards: Flashcard[] } | { ok: false; error: string };

// فایل فقط وقتی پذیرفته می‌شود که همهٔ داده‌هایش معتبر باشند
export function parseImport(text: string): ImportResult {
  let value: unknown;
  try { value = JSON.parse(text); } catch { return { ok: false, error: 'فایل JSON معتبر نیست.' }; }
  if (!isRecord(value) || !Array.isArray(value.decks) || !Array.isArray(value.cards))
    return { ok: false, error: 'ساختار فایل درست نیست.' };
  const decks = value.decks.filter(isDeck);
  const cards = value.cards.filter(isCard);
  const deckIds = new Set(decks.map((d) => d.id));
  const names = new Set(decks.map((d) => d.name.toLowerCase()));
  const valid = decks.length === value.decks.length && cards.length === value.cards.length &&
    deckIds.size === decks.length && names.size === decks.length &&
    new Set(cards.map((c) => c.id)).size === cards.length && cards.every((c) => deckIds.has(c.deckId));
  return valid ? { ok: true, decks, cards } : { ok: false, error: 'فایل شامل دادهٔ نامعتبر یا تکراری است.' };
}
