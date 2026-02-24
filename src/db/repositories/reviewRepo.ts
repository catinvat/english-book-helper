import { eq, sql } from 'drizzle-orm';
import { db } from '../client';
import { reviewSessions } from '../schema';
import type { ReviewSession } from '../../types/vocabulary';

export const reviewRepo = {
  async createSession(): Promise<number> {
    const result = await db.insert(reviewSessions).values({
      startedAt: new Date().toISOString(),
      totalCards: 0,
      correctCards: 0,
      averageScore: 0,
    });
    return result.lastInsertRowId;
  },

  async completeSession(
    id: number,
    totalCards: number,
    correctCards: number,
    averageScore: number
  ): Promise<void> {
    await db
      .update(reviewSessions)
      .set({
        completedAt: new Date().toISOString(),
        totalCards,
        correctCards,
        averageScore,
      })
      .where(eq(reviewSessions.id, id));
  },

  async getRecentSessions(limit = 10): Promise<ReviewSession[]> {
    return (await db
      .select()
      .from(reviewSessions)
      .orderBy(sql`${reviewSessions.startedAt} DESC`)
      .limit(limit)) as ReviewSession[];
  },
};
