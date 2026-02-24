export interface PageTranslation {
  paragraphs: ParagraphTranslation[];
  pageTitle: string | null;
  pageNumber: number | null;
}

export interface ParagraphTranslation {
  originalText: string;
  translatedText: string;
  words: WordInfo[];
}

export interface WordInfo {
  word: string;
  lemma: string;
  partOfSpeech: string;
  meaningKo: string;
  meaningEn: string;
  phonetic: string;
}

export interface WordTranslation {
  word: string;
  lemma: string;
  phonetic: string;
  partOfSpeech: string;
  meaningKo: string;
  meaningEn: string;
  exampleSentence: string;
  exampleTranslation: string;
}

export interface SentenceTranslation {
  original: string;
  translation: string;
}

export type AIModelId =
  | 'gemini-2.5-flash'
  | 'gemini-2.5-pro'
  | 'gpt-4o'
  | 'gpt-4o-mini';

export type AIProvider = 'gemini' | 'openai';

export interface AIModelOption {
  id: AIModelId;
  name: string;
  provider: AIProvider;
  description: string;
}

export const AI_MODELS: AIModelOption[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    provider: 'gemini',
    description: '빠르고 효율적, 일상 번역에 적합',
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    provider: 'gemini',
    description: '높은 정확도, 복잡한 문장에 적합',
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: '최고 성능, OpenAI API 키 필요',
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    description: '빠르고 저렴, OpenAI API 키 필요',
  },
];
