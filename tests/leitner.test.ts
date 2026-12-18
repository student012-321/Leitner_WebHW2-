import { test } from 'node:test';
import assert from 'node:assert/strict';
import { review } from '../src/logic/leitner.ts';

const DAY = 86_400_000;
const MINUTE = 60_000;
const NOW = 1_000_000;

// جدول مرجع از صورت تمرین: برای هر جعبه، جعبهٔ جدید و فاصلهٔ مرور (به روز) برای پاسخ درست و غلط
const table = [
  { box: 1, right: { box: 2, interval: 2 }, wrong: { box: 1, interval: 1 } },
  { box: 2, right: { box: 3, interval: 4 }, wrong: { box: 1, interval: 1 } },
  { box: 3, right: { box: 4, interval: 8 }, wrong: { box: 1, interval: 1 } },
  { box: 4, right: { box: 5, interval: 16 }, wrong: { box: 1, interval: 1 } },
  { box: 5, right: { box: 5, interval: 16 }, wrong: { box: 1, interval: 1 } },
];

for (const row of table) {
  const cases = [
    { name: 'درست', correct: true, expected: row.right },
    { name: 'غلط', correct: false, expected: row.wrong },
  ];
  for (const c of cases) {
    test(`جعبهٔ ${row.box}، پاسخ ${c.name}، حالت عادی (روز)`, () => {
      assert.deepEqual(review(row.box, c.correct, NOW, false), { box: c.expected.box, nextReviewAt: NOW + c.expected.interval * DAY });
    });
    test(`جعبهٔ ${row.box}، پاسخ ${c.name}، حالت آزمایشی (دقیقه)`, () => {
      assert.deepEqual(review(row.box, c.correct, NOW, true), { box: c.expected.box, nextReviewAt: NOW + c.expected.interval * MINUTE });
    });
  }
}
