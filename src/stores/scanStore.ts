import { create } from 'zustand';
import type { PageTranslation } from '../types/scan';

interface ScanState {
  imageUri: string | null;
  isTranslating: boolean;
  translation: PageTranslation | null;
  scanHistoryId: number | null;
  error: string | null;
  setImageUri: (uri: string) => void;
  setTranslation: (
    translation: PageTranslation,
    scanHistoryId: number
  ) => void;
  setTranslating: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useScanStore = create<ScanState>((set) => ({
  imageUri: null,
  isTranslating: false,
  translation: null,
  scanHistoryId: null,
  error: null,

  setImageUri: (imageUri) =>
    set({ imageUri, translation: null, error: null }),
  setTranslation: (translation, scanHistoryId) =>
    set({ translation, scanHistoryId, isTranslating: false }),
  setTranslating: (isTranslating) =>
    set({ isTranslating, error: null }),
  setError: (error) => set({ error, isTranslating: false }),
  reset: () =>
    set({
      imageUri: null,
      isTranslating: false,
      translation: null,
      scanHistoryId: null,
      error: null,
    }),
}));
