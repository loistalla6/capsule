import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Matiere, Scores, Serie } from '../data/types';
import type { Answers } from '../lib/riasec';

export type Classe = 'Seconde' | 'Première' | 'Terminale' | 'Après le bac' | '';

export interface Profile {
  prenom: string;
  classe: Classe;
  serie: Serie | '';
  ville: string;
  matieres: Matiere[];
}

export interface TestResult {
  id: string;
  date: string;
  scores: Scores;
  code: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type Consent = 'unknown' | 'granted' | 'denied';

interface AppState {
  profile: Profile;
  answers: Answers;
  currentQuestion: number;
  results: TestResult[];
  favorites: string[];
  themeMode: ThemeMode;
  analyticsConsent: Consent;

  updateProfile: (patch: Partial<Profile>) => void;
  answer: (questionId: string, value: number) => void;
  goToQuestion: (index: number) => void;
  saveResult: (result: Omit<TestResult, 'id' | 'date'>) => TestResult;
  resetTest: () => void;
  deleteResult: (id: string) => void;
  toggleFavorite: (filiereId: string) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setAnalyticsConsent: (c: Consent) => void;
  resetAll: () => void;
}

const emptyProfile: Profile = { prenom: '', classe: '', serie: '', ville: '', matieres: [] };

const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now() + Math.random()));

const initial = {
  profile: emptyProfile,
  answers: {} as Answers,
  currentQuestion: 0,
  results: [] as TestResult[],
  favorites: [] as string[],
  themeMode: 'system' as ThemeMode,
  analyticsConsent: 'unknown' as Consent,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initial,
      updateProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      answer: (questionId, value) => set((s) => ({ answers: { ...s.answers, [questionId]: value } })),
      goToQuestion: (index) => set({ currentQuestion: Math.max(0, index) }),
      saveResult: (result) => {
        const full: TestResult = { ...result, id: uid(), date: new Date().toISOString() };
        set((s) => ({ results: [full, ...s.results].slice(0, 20), answers: {}, currentQuestion: 0 }));
        return full;
      },
      resetTest: () => set({ answers: {}, currentQuestion: 0 }),
      deleteResult: (id) => set((s) => ({ results: s.results.filter((r) => r.id !== id) })),
      toggleFavorite: (id) =>
        set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
      setThemeMode: (themeMode) => set({ themeMode }),
      setAnalyticsConsent: (analyticsConsent) => set({ analyticsConsent }),
      resetAll: () => set((s) => ({ ...initial, analyticsConsent: s.analyticsConsent })),
    }),
    {
      name: 'capsule-store',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      // v1 → v2 : suppression des demandes de mentorat locales (remplacées par la messagerie en ligne).
      migrate: (persisted) => {
        const { mentorRequests: _removed, ...rest } = (persisted ?? {}) as Record<string, unknown>;
        void _removed;
        return { ...initial, ...rest } as unknown as AppState;
      },
    },
  ),
);

export const profileIsComplete = (p: Profile) => Boolean(p.prenom.trim() && p.classe && p.serie);
