import type {
  PageTranslation,
  WordTranslation,
  SentenceTranslation,
  AIModelId,
} from '../../types/scan';
import { PROMPTS } from './prompts';
import { parseJSON } from '../translation/translationParser';
import { getAccessToken } from '../auth/authService';

const GEMINI_API_BASE =
  'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Call Gemini API using Google OAuth access token.
 * No API key needed - uses the token from Google Sign-In.
 */
async function callGemini(
  modelId: AIModelId,
  contents: any[]
): Promise<string> {
  const accessToken = await getAccessToken();

  const url = `${GEMINI_API_BASE}/${modelId}:generateContent`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 8192,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    if (response.status === 401 || response.status === 403) {
      throw new Error(
        'Google 인증이 만료되었습니다. 다시 로그인해주세요.'
      );
    }
    throw new Error(`Gemini API 오류: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const text =
    data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

  if (!text) {
    throw new Error('Gemini API에서 응답을 받지 못했습니다.');
  }

  return text;
}

export const geminiService = {
  async translatePage(
    imageBase64: string,
    modelId: AIModelId
  ): Promise<PageTranslation> {
    const text = await callGemini(modelId, [
      {
        role: 'user',
        parts: [
          { text: PROMPTS.FULL_PAGE_TRANSLATION },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: imageBase64,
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
    modelId: AIModelId
  ): Promise<WordTranslation> {
    const text = await callGemini(modelId, [
      {
        role: 'user',
        parts: [{ text: PROMPTS.WORD_TRANSLATION(word, context) }],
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
    modelId: AIModelId
  ): Promise<SentenceTranslation> {
    const text = await callGemini(modelId, [
      {
        role: 'user',
        parts: [{ text: PROMPTS.SENTENCE_TRANSLATION(sentence) }],
      },
    ]);

    return parseJSON<SentenceTranslation>(text, {
      original: sentence,
      translation: '',
    });
  },
};
