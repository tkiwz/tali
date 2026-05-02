import { create } from 'zustand';
import type { Locale } from './i18n';

export type ViewId = 'dashboard' | 'ai-chat' | 'schedule' | 'analytics';

interface AppState {
  locale: Locale;
  activeView: ViewId;
  sidebarOpen: boolean;
  privacyConsented: boolean;
  setLocale: (locale: Locale) => void;
  setActiveView: (view: ViewId) => void;
  setSidebarOpen: (open: boolean) => void;
  setPrivacyConsented: (consented: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  locale: 'en',
  activeView: 'dashboard',
  sidebarOpen: false,
  privacyConsented: true,
  setLocale: (locale) => set({ locale }),
  setActiveView: (activeView) => set({ activeView }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setPrivacyConsented: (privacyConsented) => set({ privacyConsented }),
}));
