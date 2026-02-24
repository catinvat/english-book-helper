import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import type { AIModelId } from '../types/scan';

interface SettingsState {
  selectedModel: AIModelId;
  openaiApiKey: string | null;
  setSelectedModel: (model: AIModelId) => void;
  setOpenAIApiKey: (key: string | null) => void;
  loadSettings: () => Promise<void>;
}

const SETTINGS_KEY = 'app_settings';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  selectedModel: 'gemini-2.5-flash',
  openaiApiKey: null,

  setSelectedModel: async (model: AIModelId) => {
    set({ selectedModel: model });
    try {
      const raw = await SecureStore.getItemAsync(SETTINGS_KEY);
      const settings = raw ? JSON.parse(raw) : {};
      settings.selectedModel = model;
      await SecureStore.setItemAsync(SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
  },

  setOpenAIApiKey: (key: string | null) => {
    set({ openaiApiKey: key });
  },

  loadSettings: async () => {
    try {
      const raw = await SecureStore.getItemAsync(SETTINGS_KEY);
      if (raw) {
        const settings = JSON.parse(raw);
        set({
          selectedModel: settings.selectedModel || 'gemini-2.5-flash',
        });
      }
    } catch {}
  },
}));
