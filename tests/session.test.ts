import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeSession, answerCard, removeCard, startSession } from '../src/logic/session.ts';

function card(id: string) {
  return { id, deckId: 'a', question: 'q' + id, answer: 'a' + id, box: 1, nextReviewAt: 0, groupId: null, source: null };
}
function makeData() {
  const cards = [card('1'), card('2'), card('3')];
  return { decks: [{ id: 'a', name: 'A' }], cards, session: startSession('a', cards, 0, false), settings: { testMode: false } };
}

test('activeSession: جلسهٔ نیمه‌تمام فعال است و جلسهٔ تمام‌شده یا null نه', () => {
  const data = makeData();
  assert.equal(activeSession(data.session)?.deckId, 'a');
  assert.equal(activeSession(null), null);
  assert.equal(activeSession({ ...data.session, endedAt: 10 }), null);
});

test('answerCard: کارت را جابه‌جا می‌کند و پاسخ تکراری را نادیده می‌گیرد', () => {
  const data = makeData();
  const once = answerCard(data, '1', true, 1000);
  assert.equal(once.cards[0].box, 2);
  assert.equal(once.session?.index, 1);
  const twice = answerCard(once, '1', true, 1001);
  assert.equal(twice, once);
});

test('answerCard: با پاسخ آخر جلسه تمام می‌شود', () => {
  let data = makeData();
  for (const id of ['1', '2', '3']) data = answerCard(data, id, id !== '2', 500);
  assert.equal(data.session?.endedAt, 500);
  assert.equal(data.session?.correct, 2);
  assert.equal(data.session?.wrong, 1);
});

test('removeCard: صف و شمارنده با حذف کارت سازگار می‌ماند', () => {
  const answered = answerCard(makeData(), '1', true, 1);
  const afterOld = removeCard(answered, '1', 2); // کارت پاسخ‌داده‌شده
  assert.equal(afterOld.session?.index, 0);
  assert.deepEqual(afterOld.session?.queue, ['2', '3']);
  const afterNext = removeCard(answered, '3', 2); // کارت بعدی
  assert.equal(afterNext.session?.index, 1);
  assert.equal(afterNext.session?.endedAt, null);
  const afterAll = removeCard(removeCard(answered, '3', 2), '2', 3);
  assert.equal(afterAll.session?.endedAt, 3);
});
