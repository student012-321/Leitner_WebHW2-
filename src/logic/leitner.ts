const INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
export type Box = keyof typeof INTERVALS;

const NEXT_BOX: Record<Box, Box> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 5 };

export function review(box: Box, correct: boolean, now: number, testMode: boolean) {
  const newBox: Box = correct ? NEXT_BOX[box] : 1;
  const unit = testMode ? 60_000 : 86_400_000; // دقیقه یا روز
  return { box: newBox, nextReviewAt: now + INTERVALS[newBox] * unit };
}
