import type { VocabularyStatus } from '../types/vocabulary';

export type ReviewQuality = 0 | 2 | 3 | 5;

export interface ReviewResult {
  repetitions: number;
  easeFactor: number;
  interval: number;
  nextReviewDate: string;
  status: VocabularyStatus;
}

export function calculateNextReview(
  quality: ReviewQuality,
  currentRepetitions: number,
  currentEaseFactor: number,
  currentInterval: number
): ReviewResult {
  let repetitions: number;
  let easeFactor: number;
  let interval: number;

  if (quality < 3) {
    repetitions = 0;
    interval = 1;
    easeFactor = currentEaseFactor;
  } else {
    repetitions = currentRepetitions + 1;

    if (repetitions === 1) {
      interval = 1;
    } else if (repetitions === 2) {
      interval = 6;
    } else {
      interval = Math.round(currentInterval * currentEaseFactor);
    }

    easeFactor =
      currentEaseFactor +
      (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  }

  easeFactor = Math.max(1.3, easeFactor);
  interval = Math.min(interval, 365);

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);
  const nextReviewDate = nextDate.toISOString().split('T')[0];

  let status: VocabularyStatus;
  if (repetitions === 0) {
    status = 'learning';
  } else if (interval < 21) {
    status = 'review';
  } else {
    status = 'mastered';
  }

  return { repetitions, easeFactor, interval, nextReviewDate, status };
}

export const REVIEW_BUTTONS = [
  { quality: 0 as ReviewQuality, label: '다시', color: '#EF4444' },
  { quality: 2 as ReviewQuality, label: '어려움', color: '#F97316' },
  { quality: 3 as ReviewQuality, label: '좋음', color: '#3B82F6' },
  { quality: 5 as ReviewQuality, label: '쉬움', color: '#22C55E' },
] as const;
