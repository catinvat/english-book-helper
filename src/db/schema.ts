import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const vocabulary = sqliteTable('vocabulary', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  word: text('word').notNull(),
  lemma: text('lemma').notNull().unique(),
  phonetic: text('phonetic'),
  partOfSpeech: text('part_of_speech'),
  meaningKo: text('meaning_ko').notNull(),
  meaningEn: text('meaning_en'),
  contextSentence: text('context_sentence'),
  contextTranslation: text('context_translation'),
  bookTitle: text('book_title'),
  pageImageUri: text('page_image_uri'),
  repetitions: integer('repetitions').notNull().default(0),
  easeFactor: real('ease_factor').notNull().default(2.5),
  interval: integer('interval').notNull().default(0),
  nextReviewDate: text('next_review_date'),
  lastReviewDate: text('last_review_date'),
  status: text('status').notNull().default('new'),
  encounterCount: integer('encounter_count').notNull().default(1),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text('updated_at')
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const scanHistory = sqliteTable('scan_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  imageUri: text('image_uri').notNull(),
  originalText: text('original_text'),
  translatedText: text('translated_text'),
  bookTitle: text('book_title'),
  pageNumber: integer('page_number'),
  aiModel: text('ai_model'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const wordEncounters = sqliteTable('word_encounters', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  vocabularyId: integer('vocabulary_id')
    .notNull()
    .references(() => vocabulary.id, { onDelete: 'cascade' }),
  scanHistoryId: integer('scan_history_id')
    .notNull()
    .references(() => scanHistory.id, { onDelete: 'cascade' }),
  sentence: text('sentence'),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const reviewSessions = sqliteTable('review_sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  startedAt: text('started_at').notNull(),
  completedAt: text('completed_at'),
  totalCards: integer('total_cards').notNull().default(0),
  correctCards: integer('correct_cards').notNull().default(0),
  averageScore: real('average_score').notNull().default(0),
});
