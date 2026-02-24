import type {
  PageTranslation,
  WordTranslation,
  SentenceTranslation,
  AIModelId,
} from '../../types/scan';
import { PROMPTS } from './prompts';
import { parseJSON } from '../translation/translationParser';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

async function callOpenAI(
  apiKey: string,
  modelId: AIModelId,
  messages: any[]
): Promise<string> {
  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelId,
      messages,
      max_tokens: 4096,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    if (response.status === 401) {
      throw new Error('OpenAI API 키가 유효하지 않습니다. 설정에서 확인해주세요.');
    }
    throw new Error(`OpenAI API 오류: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content ?? '';
}

export const openaiService = {
  async translatePage(
    imageBase64: string,
    modelId: AIModelId,
    apiKey: string
  ): Promise<PageTranslation> {
    const text = await callOpenAI(apiKey, modelId, [
      {
        role: 'user',
        content: [
          { type: 'text', text: PROMPTS.FULL_PAGE_TRANSLATION },
          {
            type: 'image_url',
            image_url: {
              url: `data:image/jpeg;base64,${imageBase64}`,
              detail: 'high',
            },
          },
        ],
      },
    ]);

    return parseJSON<PageTranslation>(text, {
      paragraphs: [],
      pageTitle: null,
      pageNumber: null,
    });
  },

  async translateWord(
    word: string,
    context: string,
    modelId: AIModelId,
    apiKey: string
  ): Promise<WordTranslation> {
    const text = await callOpenAI(apiKey, modelId, [
      {
        role: 'user',
        content: PROMPTS.WORD_TRANSLATION(word, context),
      },
    ]);

    return parseJSON<WordTranslation>(text, {
      word,
      lemma: word.toLowerCase(),
      phonetic: '',
      partOfSpeech: '',
      meaningKo: '',
      meaningEn: '',
      exampleSentence: context,
      exampleTranslation: '',
    });
  },

  async translateSentence(
    sentence: string,
    modelId: AIModelId,
    apiKey: string
  ): Promise<SentenceTranslation> {
    const text = await callOpenAI(apiKey, modelId, [
      {
        role: 'user',
        content: PROMPTS.SENTENCE_TRANSLATION(sentence),
      },
    ]);

    return parseJSON<SentenceTranslation>(text, {
      original: sentence,
      translation: '',
    });
  },
};
