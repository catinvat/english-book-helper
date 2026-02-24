export type VocabularyStatus = 'new' | 'learning' | 'review' | 'mastered';

export interface Vocabulary {
  id: number;
  word: string;
  lemma: string;
  phonetic: string | null;
  partOfSpeech: string | null;
  meaningKo: string;
  meaningEn: string | null;
  contextSentence: string | null;
  contextTranslation: string | null;
  bookTitle: string | null;
  pageImageUri: string | null;
  repetitions: number;
  easeFactor: number;
  interval: number;
  nextReviewDate: string | null;
  lastReviewDate: string | null;
  status: VocabularyStatus;
  encounterCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface NewVocabulary {
  word: string;
  lemma: string;
  phonetic?: string | null;
  partOfSpeech?: string | null;
  meaningKo: string;
  meaningEn?: string | null;
  contextSentence?: string | null;
  contextTranslation?: string | null;
  bookTitle?: string | null;
  pageImageUri?: string | null;
}

export interface ScanHistory {
  id: number;
  imageUri: string;
  originalText: string | null;
  translatedText: string | null;
  bookTitle: string | null;
  pageNumber: number | null;
  aiModel: string | null;
  createdAt: string;
}

export interface WordEncounter {
  id: number;
  vocabularyId: number;
  scanHistoryId: number;
  sentence: string | null;
  createdAt: string;
}

export interface ReviewSession {
  id: number;
  startedAt: string;
  completedAt: string | null;
  totalCards: number;
  correctCards: number;
  averageScore: number;
}

export interface SaveWordResult {
  action: 'new' | 're-encounter';
  word: Vocabulary;
}
