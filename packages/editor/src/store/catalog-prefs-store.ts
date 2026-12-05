import { create } from "zustand";
import { persist } from "zustand/middleware";

const RECENT_LIMIT = 12;

type CatalogPrefs = {
  favorites: string[];
  recent: string[];
  toggleFavorite: (catalogId: string) => void;
  markUsed: (catalogId: string) => void;
};

export const useCatalogPrefs = create<CatalogPrefs>()(
  persist(
    (set) => ({
      favorites: [],
      recent: [],
      toggleFavorite: (catalogId) =>
        set(({ favorites }) => ({
          favorites: favorites.includes(catalogId)
            ? favorites.filter((id) => id !== catalogId)
            : [...favorites, catalogId],
        })),
      markUsed: (catalogId) =>
        set(({ recent }) => ({
          recent: [catalogId, ...recent.filter((id) => id !== catalogId)].slice(
            0,
            RECENT_LIMIT,
          ),
        })),
    }),
    { name: "kvadratura.catalog" },
  ),
);
