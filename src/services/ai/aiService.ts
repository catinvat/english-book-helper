import { geminiService } from './geminiService';
import { openaiService } from './openaiService';
import { useSettingsStore } from '../../stores/settingsStore';
import { tokenStorage } from '../auth/tokenStorage';
import { AI_MODELS } from '../../types/scan';
import type {
  PageTranslation,
  WordTranslation,
  SentenceTranslation,
  AIModelId,
} from '../../types/scan';

function getProvider(modelId: AIModelId) {
  const model = AI_MODELS.find((m) => m.id === modelId);
  return model?.provider ?? 'gemini';
}

export const aiService = {
  async translatePage(imageBase64: string): Promise<PageTranslation> {
    const modelId = useSettingsStore.getState().selectedModel;
    const provider = getProvider(modelId);

    if (provider === 'openai') {
      const apiKey = await tokenStorage.getOpenAIKey();
      if (!apiKey) {
        throw new Error(
          'OpenAI API 키가 설정되지 않았습니다. 설정에서 API 키를 입력해주세요.'
        );
      }
      return openaiService.translatePage(imageBase64, modelId, apiKey);
    }

    return geminiService.translatePage(imageBase64, modelId);
  },

  async translateWord(
    word: string,
    context: string
  ): Promise<WordTranslation> {
    const modelId = useSettingsStore.getState().selectedModel;
    const provider = getProvider(modelId);

    if (provider === 'openai') {
      const apiKey = await tokenStorage.getOpenAIKey();
      if (!apiKey) {
        throw new Error('OpenAI API 키가 설정되지 않았습니다.');
      }
      return openaiService.translateWord(word, context, modelId, apiKey);
    }

    return geminiService.translateWord(word, context, modelId);
  },

  async translateSentence(
    sentence: string
  ): Promise<SentenceTranslation> {
    const modelId = useSettingsStore.getState().selectedModel;
    const provider = getProvider(modelId);

    if (provider === 'openai') {
      const apiKey = await tokenStorage.getOpenAIKey();
      if (!apiKey) {
        throw new Error('OpenAI API 키가 설정되지 않았습니다.');
      }
      return openaiService.translateSentence(sentence, modelId, apiKey);
    }

    return geminiService.translateSentence(sentence, modelId);
  },
};
