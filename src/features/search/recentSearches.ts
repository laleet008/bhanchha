import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { z } from 'zod';

export const MAX_RECENT = 8;

interface RecentSearchesState {
  items: string[];
  add: (query: string) => void;
  remove: (query: string) => void;
  clear: () => void;
}

const sameQuery = (a: string, b: string) =>
  a.localeCompare(b, undefined, { sensitivity: 'accent' }) === 0;

/** Recent searches, newest first, case-insensitively unique, kept locally. */
export const useRecentSearches = create<RecentSearchesState>()(
  persist(
    (set) => ({
      items: [],
      add: (query) => {
        const trimmed = query.trim().replace(/\s+/g, ' ');
        if (trimmed === '') return;
        set((state) => ({
          items: [
            trimmed,
            ...state.items.filter((item) => !sameQuery(item, trimmed)),
          ].slice(0, MAX_RECENT),
        }));
      },
      remove: (query) => {
        set((state) => ({
          items: state.items.filter((item) => item !== query),
        }));
      },
      clear: () => {
        set({ items: [] });
      },
    }),
    {
      name: 'bhanchha:recent-searches',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      merge: (persisted, current) => {
        const parsed = z
          .object({ items: z.array(z.string()).max(50) })
          .safeParse(persisted);
        return {
          ...current,
          items: parsed.success ? parsed.data.items.slice(0, MAX_RECENT) : [],
        };
      },
    },
  ),
);
