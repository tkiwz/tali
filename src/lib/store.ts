import { create } from 'zustand';

export type Locale = 'en' | 'ar';

export type PageId =
  | 'landing'
  | 'login'
  // Core
  | 'dashboard'
  | 'ai-chat'
  | 'schedule'
  | 'analytics'
  // Academic
  | 'courses-plan'
  | 'grades'
  | 'assignments'
  | 'exams'
  // Campus
  | 'lectures'
  | 'library'
  | 'interaction'
  // System
  | 'integration'
  | 'notifications'
  | 'reports'
  // Personal
  | 'motivation'
  | 'payments'
  | 'settings'
  // Info pages
  | 'about'
  | 'contact'
  | 'support'
  | 'privacy'
  | 'terms';

interface AppState {
  locale: Locale;
  currentPage: PageId;
  sidebarOpen: boolean;
  privacyConsented: boolean;
  isLoggedIn: boolean;
  user: {
    id: string;
    name: string;
    nameAr: string;
    email: string;
    studentId: string;
    university: string;
    major: string;
    avatarUrl?: string;
  } | null;

  setLocale: (locale: Locale) => void;
  setCurrentPage: (page: PageId) => void;
  setSidebarOpen: (open: boolean) => void;
  setPrivacyConsented: (consented: boolean) => void;
  setLoggedIn: (logged: boolean) => void;
  login: () => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  locale: 'en',
  currentPage: 'landing',
  sidebarOpen: false,
  privacyConsented: true,
  isLoggedIn: false,
  user: {
    id: '1',
    name: 'Turki albalushi',
    nameAr: 'تركي البلوشي',
    email: 'turki@university.edu.om',
    studentId: 'STU-2024-0847',
    university: 'University of Technology and Applied Sciences',
    major: 'Computer Science',
  },
  setLocale: (locale) => set({ locale }),
  setCurrentPage: (currentPage) => set({ currentPage }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setPrivacyConsented: (privacyConsented) => set({ privacyConsented }),
  setLoggedIn: (isLoggedIn) => set({ isLoggedIn }),
  login: () => set({ isLoggedIn: true, currentPage: 'dashboard' }),
  logout: () => set({ isLoggedIn: false, currentPage: 'landing' }),
}));
