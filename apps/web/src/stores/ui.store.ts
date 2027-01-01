import { create } from 'zustand';
import type { Language } from '@rankhub/types';
import en from '@/messages/en.json';
import hi from '@/messages/hi.json';

export type Messages = typeof en;

interface UiState {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  language: 'EN',
  setLanguage: (language) => {
    if (typeof window !== 'undefined') {
      document.cookie = `rh_lang=${language}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = language.toLowerCase();
    }
    set({ language });
  },
  toggleLanguage: () =>
    set((state) => {
      const next: Language = state.language === 'EN' ? 'HI' : 'EN';
      if (typeof window !== 'undefined') {
        document.cookie = `rh_lang=${next}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = next.toLowerCase();
      }
      return { language: next };
    }),
}));

export function getMessages(language: Language): Messages {
  return language === 'HI' ? hi : en;
}

export function useMessages(): Messages {
  const language = useUiStore((s) => s.language);
  return language === 'HI' ? hi : en;
}
