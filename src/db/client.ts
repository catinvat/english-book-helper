import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './schema';

const DB_NAME = 'english_book_helper.db';

const expoDb = openDatabaseSync(DB_NAME);

export const db = drizzle(expoDb, { schema });

export function initializeDatabase() {
  expoDb.execSync(`
    CREATE TABLE IF NOT EXISTS vocabulary (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL,
      lemma TEXT NOT NULL UNIQUE,
      phonetic TEXT,
      part_of_speech TEXT,
      meaning_ko TEXT NOT NULL,
      meaning_en TEXT,
      context_sentence TEXT,
      context_translation TEXT,
      book_title TEXT,
      page_image_uri TEXT,
      repetitions INTEGER NOT NULL DEFAULT 0,
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval INTEGER NOT NULL DEFAULT 0,
      next_review_date TEXT,
      last_review_date TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      encounter_count INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS scan_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_uri TEXT NOT NULL,
      original_text TEXT,
      translated_text TEXT,
      book_title TEXT,
      page_number INTEGER,
      ai_model TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS word_encounters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      vocabulary_id INTEGER NOT NULL REFERENCES vocabulary(id) ON DELETE CASCADE,
      scan_history_id INTEGER NOT NULL REFERENCES scan_history(id) ON DELETE CASCADE,
      sentence TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS review_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at TEXT NOT NULL,
      completed_at TEXT,
      total_cards INTEGER NOT NULL DEFAULT 0,
      correct_cards INTEGER NOT NULL DEFAULT 0,
      average_score REAL NOT NULL DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_vocabulary_next_review ON vocabulary(next_review_date);
    CREATE INDEX IF NOT EXISTS idx_vocabulary_status ON vocabulary(status);
    CREATE INDEX IF NOT EXISTS idx_scan_history_created ON scan_history(created_at);
    CREATE INDEX IF NOT EXISTS idx_word_encounters_vocab ON word_encounters(vocabulary_id);
  `);
}
