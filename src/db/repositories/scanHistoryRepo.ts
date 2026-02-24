import { eq, desc } from 'drizzle-orm';
import { db } from '../client';
import { scanHistory } from '../schema';
import type { ScanHistory } from '../../types/vocabulary';

export const scanHistoryRepo = {
  async findAll(limit = 20): Promise<ScanHistory[]> {
    return (await db
      .select()
      .from(scanHistory)
      .orderBy(desc(scanHistory.createdAt))
      .limit(limit)) as ScanHistory[];
  },

  async findById(id: number): Promise<ScanHistory | undefined> {
    const rows = await db
      .select()
      .from(scanHistory)
      .where(eq(scanHistory.id, id))
      .limit(1);
    return rows[0] as ScanHistory | undefined;
  },

  async create(data: {
    imageUri: string;
    originalText?: string | null;
    translatedText?: string | null;
    bookTitle?: string | null;
    pageNumber?: number | null;
    aiModel?: string | null;
  }): Promise<number> {
    const result = await db.insert(scanHistory).values({
      imageUri: data.imageUri,
      originalText: data.originalText ?? null,
      translatedText: data.translatedText ?? null,
      bookTitle: data.bookTitle ?? null,
      pageNumber: data.pageNumber ?? null,
      aiModel: data.aiModel ?? null,
    });
    return result.lastInsertRowId;
  },

  async updateTranslation(
    id: number,
    originalText: string,
    translatedText: string
  ): Promise<void> {
    await db
      .update(scanHistory)
      .set({ originalText, translatedText })
      .where(eq(scanHistory.id, id));
  },

  async delete(id: number): Promise<void> {
    await db.delete(scanHistory).where(eq(scanHistory.id, id));
  },
};
