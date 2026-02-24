import * as SecureStore from 'expo-secure-store';

const OPENAI_KEY = 'openai_api_key';

export const tokenStorage = {
  async saveOpenAIKey(key: string): Promise<void> {
    await SecureStore.setItemAsync(OPENAI_KEY, key);
  },

  async getOpenAIKey(): Promise<string | null> {
    return await SecureStore.getItemAsync(OPENAI_KEY);
  },

  async deleteOpenAIKey(): Promise<void> {
    await SecureStore.deleteItemAsync(OPENAI_KEY);
  },

  async hasOpenAIKey(): Promise<boolean> {
    const key = await SecureStore.getItemAsync(OPENAI_KEY);
    return !!key;
  },
};
