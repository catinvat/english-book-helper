import { eq, lte, and, ne, desc, like, sql } from 'drizzle-orm';
import { db } from '../client';
import { vocabulary, wordEncounters } from '../schema';
import type {
  Vocabulary,
  NewVocabulary,
  VocabularyStatus,
  SaveWordResult,
} from '../../types/vocabulary';

function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export const vocabularyRepo = {
  async findAll(
    filter?: VocabularyStatus,
    search?: string
  ): Promise<Vocabulary[]> {
    let query = db.select().from(vocabulary);

    if (filter) {
      query = query.where(eq(vocabulary.status, filter)) as typeof query;
    }
    if (search) {
      query = query.where(
        like(vocabulary.word, `%${search}%`)
      ) as typeof query;
    }

    return (await query.orderBy(desc(vocabulary.createdAt))) as Vocabulary[];
  },

  async findById(id: number): Promise<Vocabulary | undefined> {
    const rows = await db
      .select()
      .from(vocabulary)
      .where(eq(vocabulary.id, id))
      .limit(1);
    return rows[0] as Vocabulary | undefined;
  },

  async findByLemma(lemma: string): Promise<Vocabulary | undefined> {
    const rows = await db
      .select()
      .from(vocabulary)
      .where(eq(vocabulary.lemma, lemma.toLowerCase()))
      .limit(1);
    return rows[0] as Vocabulary | undefined;
  },

  async create(data: NewVocabulary): Promise<number> {
    const today = todayStr();
    const result = await db.insert(vocabulary).values({
      word: data.word,
      lemma: data.lemma.toLowerCase(),
      phonetic: data.phonetic ?? null,
      partOfSpeech: data.partOfSpeech ?? null,
      meaningKo: data.meaningKo,
      meaningEn: data.meaningEn ?? null,
      contextSentence: data.contextSentence ?? null,
      contextTranslation: data.contextTranslation ?? null,
      bookTitle: data.bookTitle ?? null,
      pageImageUri: data.pageImageUri ?? null,
      status: 'new',
      repetitions: 0,
      easeFactor: 2.5,
      interval: 0,
      nextReviewDate: today,
      encounterCount: 1,
    });
    return result.lastInsertRowId;
  },

  async saveWord(
    data: NewVocabulary,
    scanId: number
  ): Promise<SaveWordResult> {
    const existing = await this.findByLemma(data.lemma);
    const today = todayStr();

    if (existing) {
      await db
        .update(vocabulary)
        .set({
          encounterCount: existing.encounterCount + 1,
          status:
            existing.status === 'mastered' ? 'review' : existing.status,
          nextReviewDate: today,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(vocabulary.id, existing.id));

      await db.insert(wordEncounters).values({
        vocabularyId: existing.id,
        scanHistoryId: scanId,
        sentence: data.contextSentence ?? null,
      });

      const updated = (await this.findById(existing.id))!;
      return { action: 're-encounter', word: updated };
    } else {
      const id = await this.create(data);

      await db.insert(wordEncounters).values({
        vocabularyId: id,
        scanHistoryId: scanId,
        sentence: data.contextSentence ?? null,
      });

      const created = (await this.findById(id))!;
      return { action: 'new', word: created };
    }
  },

  async updateReview(
    id: number,
    data: {
      repetitions: number;
      easeFactor: number;
      interval: number;
      nextReviewDate: string;
      status: VocabularyStatus;
    }
  ): Promise<void> {
    await db
      .update(vocabulary)
      .set({
        ...data,
        lastReviewDate: todayStr(),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(vocabulary.id, id));
  },

  async getDueForReview(limit = 20): Promise<Vocabulary[]> {
    const today = todayStr();
    return (await db
      .select()
      .from(vocabulary)
      .where(
        and(
          lte(vocabulary.nextReviewDate, today),
          ne(vocabulary.status, 'new')
        )
      )
      .orderBy(vocabulary.nextReviewDate)
      .limit(limit)) as Vocabulary[];
  },

  async getNewWords(limit = 5): Promise<Vocabulary[]> {
    return (await db
      .select()
      .from(vocabulary)
      .where(eq(vocabulary.status, 'new'))
      .orderBy(vocabulary.createdAt)
      .limit(limit)) as Vocabulary[];
  },

  async getCount(): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(vocabulary);
    return result[0]?.count ?? 0;
  },

  async getCountByStatus(): Promise<Record<VocabularyStatus, number>> {
    const rows = await db
      .select({
        status: vocabulary.status,
        count: sql<number>`count(*)`,
      })
      .from(vocabulary)
      .groupBy(vocabulary.status);

    const counts: Record<VocabularyStatus, number> = {
      new: 0,
      learning: 0,
      review: 0,
      mastered: 0,
    };

    for (const row of rows) {
      counts[row.status as VocabularyStatus] = row.count;
    }

    return counts;
  },

  async deleteWord(id: number): Promise<void> {
    await db.delete(vocabulary).where(eq(vocabulary.id, id));
  },
};
